import os
import cv2
import numpy as np
import base64
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from ultralytics import YOLO
from dotenv import load_dotenv
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env')
load_dotenv(env_path, override=True)

# Langchain imports
from langchain_google_genai import ChatGoogleGenerativeAI
import requests
from bs4 import BeautifulSoup  # type: ignore

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
# Note: Ensure this path is correct for where the script is run
model_path = os.path.join(os.path.dirname(__file__), "my_model", "train", "weights", "best.pt")

if not os.path.exists(model_path):
    print(f"Warning: Model not found at {model_path}. Please update the path.")
    # Initialize a dummy model or handle gracefully in production
    model = None
else:
    model = YOLO(model_path, task='detect')
    labels = model.names

# --- LangChain Agent Setup ---
def fetch_webpage_content(url: str) -> str:
    """Fetches the text content of a webpage given its URL to evaluate its context."""
    try:
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(url, headers=headers, timeout=5)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        title = soup.title.string if soup.title else "No Title"
        text = soup.get_text(separator=' ', strip=True)[:1000]
        return f"Title: {title}\nContent snippet: {text}"
    except Exception as e:
        return f"Error fetching webpage: {str(e)}"

# Initialize LLM lazily or just set to None if missing API key
try:
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
        raise ValueError("GEMINI_API_KEY is not set")
    llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", temperature=0, google_api_key=gemini_api_key)
except Exception as e:
    print("Warning: Could not initialize Langchain ChatGoogleGenerativeAI (check API key in .env):", e)
    llm = None

class URLRequest(BaseModel):
    url: str

from typing import List

class URLBatchRequest(BaseModel):
    urls: List[str]

@app.post("/api/classify_url")
async def classify_url(request: URLRequest):
    if not llm:
        # Fallback if LLM failed to init (e.g. missing API key)
        return {"url": request.url, "classification": "Educational"}
        
    try:
        # Fetch the content deterministically
        content = fetch_webpage_content(request.url)
        
        prompt = f"""
        You are an AI study assistant. Your task is to evaluate the context of the following link.
        Determine if this webpage is primarily "Educational" / "Productive" OR "Distracting" / "Entertainment".
        
        URL: {request.url}
        Context from page:
        {content}
        
        Return ONLY one word: "Educational" or "Distracting".
        """
        
        # Call the LLM directly
        response = llm.invoke(prompt)
        result = response.content if hasattr(response, 'content') else str(response)
        
        classification = "Educational" if "educational" in result.lower() else "Distracting"
        return {"url": request.url, "classification": classification}
    except Exception as e:
        return {"url": request.url, "classification": "Educational", "error": str(e)}


@app.post("/api/classify_urls_batch")
async def classify_urls_batch(request: URLBatchRequest):
    if not llm:
        return {"classifications": {url: "Educational" for url in request.urls}}
    
    if not request.urls:
        return {"classifications": {}}

    try:
        # We fetch content for each URL
        contexts = []
        for url in request.urls:
            content = fetch_webpage_content(url)
            contexts.append(f"URL: {url}\nContext:\n{content}\n")
        
        contexts_str = "\n".join(contexts)

        prompt = f"""
        You are an AI study assistant. Your task is to evaluate the context of the following links.
        Determine if each webpage is primarily "Educational" / "Productive" OR "Distracting" / "Entertainment".
        
        {contexts_str}
        
        Return your answer ONLY as a valid JSON object mapping each URL to exactly "Educational" or "Distracting".
        Example:
        {{
            "https://example.com": "Educational",
            "https://youtube.com": "Distracting"
        }}
        """
        
        response = llm.invoke(prompt)
        result = response.content if hasattr(response, 'content') else str(response)
        
        # Parse the JSON response
        try:
            import json
            # Sometimes LLMs wrap JSON in markdown block ```json ... ```
            cleaned_result = result.strip()
            if cleaned_result.startswith("```json"):
                cleaned_result = cleaned_result[7:-3].strip()
            elif cleaned_result.startswith("```"):
                cleaned_result = cleaned_result[3:-3].strip()
                
            classifications = json.loads(cleaned_result)
        except Exception as json_e:
            # Fallback if LLM doesn't return proper JSON
            print(f"Failed to parse LLM response as JSON: {result}, Error: {json_e}")
            classifications = {url: "Educational" for url in request.urls}
            
        return {"classifications": classifications}
    except Exception as e:
        print(f"Error in batch classification: {e}")
        return {"classifications": {url: "Educational" for url in request.urls}, "error": str(e)}



@app.websocket("/ws/detect")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected to Advanced Focus Mode websocket.")
    try:
        while True:
            # Receive base64 image string from extension
            data = await websocket.receive_text()
            
            # The data usually starts with 'data:image/jpeg;base64,'
            if data.startswith("data:image"):
                base64_data = data.split(",")[1]
            else:
                base64_data = data

            # Decode base64 to OpenCV image
            img_data = base64.b64decode(base64_data)
            np_arr = np.frombuffer(img_data, np.uint8)
            frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

            if frame is None:
                continue

            status = "focused"
            best_class = None
            best_conf = 0.0

            if model:
                # Run inference
                results = model(frame, verbose=False)
                detections = results[0].boxes

                if len(detections) == 0:
                    status = "distracted"  # Not at desk / looking completely away
                else:
                    for i in range(len(detections)):
                        conf = detections[i].conf.item()
                        if conf > best_conf:
                            best_conf = conf
                            classidx = int(detections[i].cls.item())
                            best_class = labels[classidx]

                    # Distracted if YOLO says so with sufficient confidence
                    distraction_detected = (best_class is not None and best_class.lower() == "distracted" and best_conf > 0.4)

                    if distraction_detected:
                        status = "distracted"

            print(f"Prediction: {status} (Best Class: {best_class}, Confidence: {best_conf:.2f})")
            # Send back the result
            await websocket.send_text(status)

    except WebSocketDisconnect:
        print("Client disconnected.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    import uvicorn
    # Run the server on port 8000
    print("Starting FastAPI server on ws://localhost:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000)
