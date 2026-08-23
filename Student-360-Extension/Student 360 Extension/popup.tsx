import { useEffect, useRef, useState, useMemo } from "react"
import { useStorage } from "@plasmohq/storage/hook"
import { Storage } from "@plasmohq/storage"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { BarChart2, ChevronDown, ChevronUp } from "lucide-react"
import "./src/style.css"

const storage = new Storage()

function IndexPopup() {
  const [advancedFocusMode, setAdvancedFocusMode] = useStorage("advancedFocusMode", false)
  const [focusMode, setFocusMode] = useStorage("focusMode", false)
  
  const [analyticsExpanded, setAnalyticsExpanded] = useState(false)
  const [webActivityData, setWebActivityData] = useState<{name: string, value: number}[]>([])
  const [aiFocusData, setAiFocusData] = useState<{name: string, value: number}[]>([])

  // Mount guard: skip TOGGLE_ADV_FOCUS on initial popup open
  const isMountedRef = useRef(false)

  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true
      return
    }
    chrome.runtime.sendMessage({
      action: "TOGGLE_ADV_FOCUS",
      enabled: advancedFocusMode
    })
  }, [advancedFocusMode])

  useEffect(() => {
    // Fetch analytics data
    const fetchAnalytics = async () => {
      const d = new Date()
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const dateStr = `${year}-${month}-${day}`
      
      const data: Record<string, any> = await storage.get(`analytics_${dateStr}`) || {}
      
      const activityData = []
      let totalEducational = 0
      let totalDistracting = 0
      let totalUnclassified = 0

      // For AI categorization, we'll try to hit the backend for each URL if not already classified
      const urlKeys = Object.keys(data)
      
      for (const url of urlKeys) {
        const item = data[url]
        if (item.timeSpentSeconds > 0) {
          activityData.push({
            name: item.title && item.title !== "Unknown" ? item.title.substring(0, 15) + "..." : url.substring(0, 20),
            value: item.timeSpentSeconds
          })
          
          let classification = item.classification || "Pending"
          
          if (classification === "Pending") {
            try {
              const res = await fetch("http://localhost:8000/api/classify_url", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: item.url })
              })
              if (res.ok) {
                const j = await res.json()
                classification = j.classification
                // Save it back to storage to avoid re-evaluating
                item.classification = classification
                data[url] = item
              } else {
                classification = "Unclassified"
              }
            } catch (err) {
              classification = "Unclassified"
            }
          }
          
          if (classification === "Educational") totalEducational += item.timeSpentSeconds
          else if (classification === "Distracting") totalDistracting += item.timeSpentSeconds
          else totalUnclassified += item.timeSpentSeconds
        }
      }
      
      await storage.set(`analytics_${dateStr}`, data)
      
      activityData.sort((a, b) => b.value - a.value)
      setWebActivityData(activityData.slice(0, 6)) // Top 6

      const aiData = []
      if (totalEducational > 0) aiData.push({ name: "AI-Focused", value: totalEducational })
      if (totalDistracting > 0) aiData.push({ name: "AI-Distracted", value: totalDistracting })
      if (totalUnclassified > 0) aiData.push({ name: "Unclassified", value: totalUnclassified })
        
      setAiFocusData(aiData)
    }

    if (analyticsExpanded) {
      fetchAnalytics()
    }
  }, [analyticsExpanded])

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ffc658']
  const AI_COLORS: Record<string, string> = { 'AI-Focused': '#00C49F', 'AI-Distracted': '#FF8042', 'Unclassified': '#aaaaaa' }

  return (
    <div className="flex flex-col items-center w-[360px] p-5 glass-outer bg-slate-950 text-white min-h-[400px]">
      <h1 className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-teal-300 bg-clip-text text-transparent">Student 360: AI Study Buddy</h1>
      
      {/* Top Card: Distractions Today */}
      <div className="w-full glass-card p-4 rounded-xl mb-4 text-center">
        <h2 className="text-sm font-medium text-slate-300">Distractions Today</h2>
        <div className="text-3xl font-bold mt-1 text-orange-400">
          {aiFocusData.find(d => d.name === "AI-Distracted") ? 
            Math.round((aiFocusData.find(d => d.name === "AI-Distracted")?.value || 0) / 60) : 0} min
        </div>
      </div>

      {/* Switch 1: Focus Mode */}
      <div className="flex items-center justify-between w-full p-3 glass-card rounded-xl mb-3">
        <span className="text-sm font-semibold">Focus Mode</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer" 
            checked={focusMode}
            onChange={(e) => setFocusMode(e.target.checked)}
          />
          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
        </label>
      </div>

      {/* Expandable Analytics Row */}
      <div className="w-full glass-card rounded-xl mb-3 overflow-hidden transition-all duration-300 ease-in-out">
        <div 
          className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/5"
          onClick={() => setAnalyticsExpanded(!analyticsExpanded)}
        >
          <div className="flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-400" />
            <span className="text-sm font-semibold">Analytics</span>
          </div>
          {analyticsExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
        
        {/* Expanded Content */}
        {analyticsExpanded && (
          <div className="p-3 border-t border-white/10 flex flex-col gap-4">
            {webActivityData.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-4">No data yet. Keep browsing!</div>
            ) : (
              <div className="flex flex-row justify-between h-40">
                {/* Chart 1 */}
                <div className="w-1/2 flex flex-col items-center">
                  <span className="text-[10px] text-slate-300 mb-1">Web Activity (Time Spent)</span>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={webActivityData}
                        cx="50%"
                        cy="50%"
                        innerRadius={25}
                        outerRadius={40}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {webActivityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: any) => Math.round(Number(val)/60) + ' min'} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Chart 2 */}
                <div className="w-1/2 flex flex-col items-center">
                  <span className="text-[10px] text-slate-300 mb-1">Focus vs. Distraction (AI-fetched)</span>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={aiFocusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={25}
                        outerRadius={40}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {aiFocusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={AI_COLORS[entry.name]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: any) => Math.round(Number(val)/60) + ' min'} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Switch 2: Advanced Focus Mode */}
      <div className="flex items-center justify-between w-full p-3 glass-card rounded-xl mb-2">
        <span className="text-sm font-semibold">Advanced Focus Mode</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer" 
            checked={advancedFocusMode}
            onChange={(e) => setAdvancedFocusMode(e.target.checked)}
          />
          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]"></div>
        </label>
      </div>
      
      <p className="text-[10px] text-slate-400 mt-2 text-center h-4">
        {advancedFocusMode 
          ? "Camera is active. Monitoring focus..." 
          : ""}
      </p>
    </div>
  )
}

export default IndexPopup
