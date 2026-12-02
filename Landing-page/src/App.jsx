import React, { useState, useEffect, useRef } from 'react';
import './index.css';
import logoDarkHero from '../Things-to-be-added/logo-360.png';
import logoLightHero from '../Things-to-be-added/Logo_white.png';
import logoDarkNav from '../Things-to-be-added/logoblack.png';
import logoLightNav from '../Things-to-be-added/logowhite.png';
import manavendraPhoto from './assets/contributors/manavendra-pratap-singh.png';
import anshPhoto from './assets/contributors/ansh-chourasiya.png';
import manavPhoto from './assets/contributors/manav-mulchandani.png';
import ashishPhoto from './assets/contributors/ashish-gupta.png';

const contributors = [
  {
    name: 'Manavendra Pratap Singh',
    photo: manavendraPhoto,
    contribution: 'Built the Student 360 web extension.',
    linkedin: 'https://www.linkedin.com/in/manavendrapratapsingh2006/',
    email: 'pratapsinghmanav2006@gmail.com',
  },
  {
    name: 'Ansh Chourasiya',
    photo: anshPhoto,
    contribution: 'Built the machine-learning model and created its dataset.',
    linkedin: 'https://www.linkedin.com/in/anshchourasiya/',
    email: 'iamanshchourasiya@gmail.com',
  },
  {
    name: 'Manav Mulchandani',
    photo: manavPhoto,
    contribution: 'Built the Student 360 website.',
    linkedin: 'https://www.linkedin.com/in/manav-mulchandani-28b86b276/',
    email: 'mulchandanimanav01@gmail.com',
  },
  {
    name: 'Ashish Gupta',
    photo: ashishPhoto,
    contribution: 'Prepared the project documentation, including the research paper.',
    linkedin: 'https://linkedin.com/in/ashish-gupta-468762341',
    email: 'ashishguptaknw96@gmail.com',
  },
];

function App() {
  const [theme, setTheme] = useState('dark');
  const [showFloatingBtn, setShowFloatingBtn] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const mainDownloadBtnRef = useRef(null);
  const footerRef = useRef(null);
  const faderRefs = useRef([]);

  useEffect(() => {
    // Theme setup
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  // Reset faderRefs on each render to prevent duplicates in strict mode
  faderRefs.current = [];

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    // Floating download button observer
    const observerOptions = {
      root: null,
      threshold: 0,
      rootMargin: "-100px 0px 0px 0px"
    };

    const btnObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        setShowFloatingBtn(!entry.isIntersecting);
      });
    }, observerOptions);

    if (mainDownloadBtnRef.current) {
      btnObserver.observe(mainDownloadBtnRef.current);
    }

    return () => {
      if (mainDownloadBtnRef.current) {
        btnObserver.unobserve(mainDownloadBtnRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const footerObserver = new IntersectionObserver(([entry]) => {
      setIsFooterVisible(entry.isIntersecting);
    }, { threshold: 0 });

    if (footerRef.current) {
      footerObserver.observe(footerRef.current);
    }

    return () => footerObserver.disconnect();
  }, []);

  useEffect(() => {
    // Scroll animations observer
    const appearOptions = {
      threshold: 0.15,
      rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('appear');
          observer.unobserve(entry.target);
        }
      });
    }, appearOptions);

    faderRefs.current.forEach(fader => {
      if (fader) {
        appearOnScroll.observe(fader);
      }
    });

    return () => {
      faderRefs.current.forEach(fader => {
        if (fader) {
          appearOnScroll.unobserve(fader);
        }
      });
    };
  }, []);

  const addToRefs = (el) => {
    if (el && !faderRefs.current.includes(el)) {
      faderRefs.current.push(el);
    }
  };

  const toggleFaq = (index) => {
    setActiveFaq((current) => (current === index ? null : index));
  };

  return (
    <>
      {/* Floating Download Button */}
      <div className={`floating-download-btn glass-effect ${showFloatingBtn && !isFooterVisible ? 'visible' : ''}`} id="floatingDownload">
        <a href="/student-360-extension.zip" download className="btn btn-glass">
          <i className='bx bx-download'></i> Download Now
        </a>
      </div>

      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo">
            <a href="#hero" onClick={() => setIsMobileMenuOpen(false)}>
              <img 
                src={theme === 'dark' ? logoLightNav : logoDarkNav} 
                alt="Student 360 Logo" 
                onError={(e) => e.target.src='https://via.placeholder.com/150x50?text=Student+360'} 
              />
            </a>
          </div>

          <div className={`nav-links ${isMobileMenuOpen ? 'is-open' : ''}`} id="primary-navigation">
            <a href="#hero" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)}>Features</a>
            <a href="#pdf-guide" onClick={() => setIsMobileMenuOpen(false)}>PDF Guide</a>
            <a href="#comparison" onClick={() => setIsMobileMenuOpen(false)}>Comparison</a>
            <a href="#faqs" onClick={() => setIsMobileMenuOpen(false)}>FAQs</a>
            <a href="#contributors" onClick={() => setIsMobileMenuOpen(false)}>Contributors</a>
            <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>
          </div>

          <div className="nav-actions">
            <button onClick={toggleTheme} className="theme-btn" aria-label="Toggle color theme">
              <i className={theme === 'dark' ? 'bx bx-sun' : 'bx bx-moon'}></i>
            </button>
            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="primary-navigation"
              onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            >
              <i className={`bx ${isMobileMenuOpen ? 'bx-x' : 'bx-menu'}`} aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero" id="hero">
        <div className="hero-content">
          <h1 className="hero-title">‘Kal Se’ to <span className="highlight">‘Aaj Se’</span></h1>
          <p className="hero-subtitle">Because “I’ll start tomorrow” is getting old.</p>
          <div className="hero-cta">
            <a href="/student-360-extension.zip" download className="btn btn-primary btn-large" ref={mainDownloadBtnRef}>
              Download Extension
            </a>
          </div>
        </div>
        
        {/* Abstract decorative shapes */}
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
      </header>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-container">
          <h2 className="section-title">Why Student 360?</h2>
          <div className="grid-container">
            
            <div className="feature-box glass-effect fade-in-up" ref={addToRefs}>
              <div className="box-front">
                <h3>Feature #1</h3>
              </div>
              <div className="box-back">
                <p>Advance short format blocking system</p>
              </div>
            </div>

            <div className="feature-box glass-effect fade-in-up delay-1" ref={addToRefs}>
              <div className="box-front">
                <h3>Feature #2</h3>
              </div>
              <div className="box-back">
                <p>Realtime tracking system</p>
              </div>
            </div>

            <div className="feature-box glass-effect fade-in-up delay-2" ref={addToRefs}>
              <div className="box-front">
                <h3>Feature #3</h3>
              </div>
              <div className="box-back">
                <p>Analytics</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Tutorial Section */}
      <section id="pdf-guide" className="tutorial-section bg-alt">
        <div className="section-container">
          <h2 className="section-title">How to Install</h2>
          <div className="tutorial-actions">
            <a
              href="../Things-to-be-added/pdf-Recovered_01.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary tutorial-open-btn"
            >
              Open PDF
            </a>
          </div>
        </div>
      </section>

      {/* Compare Section */}
      <section id="comparison" className="compare-section">
        <div className="section-container">
          <h2 className="section-title">How We Stack Up</h2>
          <div className="grid-container">
            
            <div className="feature-box compare-box glass-effect fade-in-up" ref={addToRefs}>
              <div className="box-front">
                <h3>Compare #1</h3>
              </div>
              <div className="box-back">
                <p><span className="competitor">MINDOX</span> - It's complicated and does not have realtime tracking</p>
              </div>
            </div>

            <div className="feature-box compare-box glass-effect fade-in-up delay-1" ref={addToRefs}>
              <div className="box-front">
                <h3>Compare #2</h3>
              </div>
              <div className="box-back">
                <p><span className="competitor">STUDYFOC.US</span> - Very complex and design is outdated</p>
              </div>
            </div>

            <div className="feature-box compare-box glass-effect fade-in-up delay-2" ref={addToRefs}>
              <div className="box-front">
                <h3>Compare #3</h3>
              </div>
              <div className="box-back">
                <p><span className="competitor">PROMOFOCUS</span> - It has no advance features</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faqs" className="faq-section bg-alt">
        <div className="section-container">
          <h2 className="section-title">Frequently Asked Questions</h2>
          
          <div className="faq-container">
            <div className={`faq-item ${activeFaq === 0 ? 'active' : ''}`} ref={addToRefs}>
              <button type="button" className="faq-question" onClick={() => toggleFaq(0)} aria-expanded={activeFaq === 0}>
                Is the extension safe?
                <i className={`bx ${activeFaq === 0 ? 'bx-x' : 'bx-plus'}`}></i>
              </button>
              <div className={`faq-answer ${activeFaq === 0 ? 'open' : ''}`}>
                <p>Yes, as it runs locally when you download it. It is 100% safe.</p>
              </div>
            </div>

            <div className={`faq-item ${activeFaq === 1 ? 'active' : ''}`} ref={addToRefs}>
              <button type="button" className="faq-question" onClick={() => toggleFaq(1)} aria-expanded={activeFaq === 1}>
                Is the extension free?
                <i className={`bx ${activeFaq === 1 ? 'bx-x' : 'bx-plus'}`}></i>
              </button>
              <div className={`faq-answer ${activeFaq === 1 ? 'open' : ''}`}>
                <p>Yes, Student 360 is completely free to download and use.</p>
              </div>
            </div>

            <div className={`faq-item ${activeFaq === 2 ? 'active' : ''}`} ref={addToRefs}>
              <button type="button" className="faq-question" onClick={() => toggleFaq(2)} aria-expanded={activeFaq === 2}>
                Is the extension easy to use?
                <i className={`bx ${activeFaq === 2 ? 'bx-x' : 'bx-plus'}`}></i>
              </button>
              <div className={`faq-answer ${activeFaq === 2 ? 'open' : ''}`}>
                <p>Yes, it is easy to use, easy to parse.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contributors Section */}
      <section id="contributors" className="contributors-section">
        <div className="section-container">
          <h2 className="section-title">The People Behind Student 360</h2>
          <p className="contributors-intro">
            A big thank-you to the people who helped make this project possible.
          </p>
          <ul className="contributors-grid">
            {contributors.map((contributor) => (
              <li className="contributor-card fade-in-up" key={contributor.name} ref={addToRefs}>
                <img
                  className="contributor-avatar"
                  src={contributor.photo}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <h3>{contributor.name}</h3>
                <p className="contributor-description">{contributor.contribution}</p>
                <div className="contributor-links">
                  <a href={contributor.linkedin} target="_blank" rel="noopener noreferrer">
                    <i className="bx bxl-linkedin-square" aria-hidden="true"></i>
                    LinkedIn
                  </a>
                  <a href={`mailto:${contributor.email}`}>
                    <i className="bx bx-envelope" aria-hidden="true"></i>
                    {contributor.email}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section">
        <div className="section-container">
          <div className="contact-card glass-effect fade-in-up" ref={addToRefs}>
            <div className="contact-copy">
              <span className="contact-eyebrow">Connect with the developer</span>
              <h2>Feel Free to Reach Out</h2>
              <p>Have feedback, a feature idea, or found a problem? We'd love to hear from you.</p>
            </div>

            <div className="contact-actions">
              <a
                href="mailto:mps.dbrg@gmail.com"
                className="btn btn-primary contact-btn"
              >
                <i className="bx bx-envelope"></i>
                Send an Email
              </a>
              <a
                href="https://www.linkedin.com/in/manavendrapratapsingh2006"
                target="_blank"
                rel="noopener noreferrer"
                className="btn contact-btn contact-btn-secondary"
              >
                <i className="bx bxl-linkedin-square"></i>
                Connect on LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Coming Soon Section */}
      <section id="coming-soon" className="coming-soon-section">
        <div className="section-container">
          <div className="coming-soon-card glass-effect fade-in-up" ref={addToRefs}>
            <span className="coming-soon-label">Coming Soon</span>
            <h2>A Student 360 App Is on the Way</h2>
            <p>
              We’re working on an app with even more ways to support your studies.
              Look forward to a career roadmap, free learning resources, and more.
            </p>
            <ul className="coming-soon-features" aria-label="Planned app features">
              <li><i className="bx bx-map"></i> Career roadmap</li>
              <li><i className="bx bx-book-open"></i> Free learning resources</li>
              <li><i className="bx bx-plus-circle"></i> More helpful features</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" ref={footerRef}>
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="footer-logo">
                <img 
                  src={theme === 'dark' ? logoLightHero : logoDarkHero} 
                  alt="Student 360 Logo" 
                  onError={(e) => e.target.src='https://via.placeholder.com/150x50?text=Student+360'} 
                />
              </div>
              <p>Student 360 helps learners stay focused, manage distractions, and build better study habits with a smart and simple extension.</p>
            </div>

            <div className="footer-links">
              <div>
                <h4>Quick Links</h4>
                <a href="#hero">Home</a>
                <a href="/student-360-extension.zip" download>Download</a>
                <a href="#faqs">FAQ</a>
                <a href="#contributors">Contributors</a>
                <a href="#coming-soon">Coming Soon</a>
                <a href="mailto:mps.dbrg@gmail.com">Email</a>
              </div>
              <div>
                <h4>Why it helps</h4>
                <a href="#features">Focus tracking</a>
                <a href="#features">Distraction control</a>
                <a href="#features">Better study flow</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2026 Student 360. Built for students who want to study with intention.</p>
            <p>Need help or have feedback? <a className="footer-contact-link" href="mailto:mps.dbrg@gmail.com">Email the developer</a>.</p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
