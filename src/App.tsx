import { useState, useEffect } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Search from './pages/Search'
import Songs from './pages/Songs'
import Admin from './pages/Admin'
import { WebSocketProvider } from './context/WebSocketContext'

export default function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('lm-theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('lm-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <WebSocketProvider>
      <HashRouter>
        <div className="min-h-screen">
          {/* Theme toggle */}
          <button 
            className="theme-toggle" 
            onClick={() => setDarkMode(d => !d)} 
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
            }
          </button>

          <Routes>
            <Route path="/" element={<Search />} />
            <Route path="/songs" element={<Songs />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </div>
      </HashRouter>
    </WebSocketProvider>
  )
}
