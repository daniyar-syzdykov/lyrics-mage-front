import { HashRouter, Routes, Route, NavLink } from 'react-router-dom'
import Search from './pages/Search'
import Songs from './pages/Songs'
import Admin from './pages/Admin'

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <nav className="bg-zinc-900 border-b border-zinc-800 px-6 py-3 flex items-center gap-6 text-sm">
          <span className="text-violet-400 font-semibold mr-2">♪ lyrics mage</span>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300 transition-colors'
            }
          >
            Search
          </NavLink>
          <NavLink
            to="/songs"
            className={({ isActive }) =>
              isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300 transition-colors'
            }
          >
            Songs
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300 transition-colors'
            }
          >
            Admin
          </NavLink>
        </nav>
        <main className="max-w-3xl mx-auto px-6 py-8">
          <Routes>
            <Route path="/" element={<Search />} />
            <Route path="/songs" element={<Songs />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}
