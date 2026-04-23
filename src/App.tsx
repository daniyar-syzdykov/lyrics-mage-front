import { HashRouter, Routes, Route } from 'react-router-dom'
import Search from './pages/Search'
import Songs from './pages/Songs'
import Admin from './pages/Admin'

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<Search />} />
          <Route path="/songs" element={<Songs />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>
    </HashRouter>
  )
}
