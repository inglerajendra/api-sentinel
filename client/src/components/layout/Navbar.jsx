
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const pageTitles = {
  '/dashboard': {
    title: 'Dashboard',
    description: 'Monitor your APIs in real time',
  },
  '/monitors': {
    title: 'Monitors',
    description: 'Manage and monitor your API endpoints',
  },
  '/incidents': {
    title: 'Incidents',
    description: 'Track API failures and recovery events',
  },
  '/settings': {
    title: 'Settings',
    description: 'Manage your account preferences',
  },
}

const Navbar = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const currentPage = pageTitles[pathname] ?? {
    title: 'API Sentinel',
    description: 'API monitoring platform',
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-800 bg-[#111827] px-8">
      {/* Page Information */}
      <div>
        <h2 className="text-xl font-semibold text-white">
          {currentPage.title}
        </h2>

        <p className="text-sm text-slate-400">
          {currentPage.description}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2">
          <Search size={18} className="text-slate-400" aria-hidden="true" />

          <input
            type="search"
            placeholder="Search..."
            aria-label="Search"
            className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative text-slate-400 transition-colors hover:text-white"
        >
          <Bell size={21} aria-hidden="true" />

          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-blue-500"
          />
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-red-500 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={17} aria-hidden="true" />
          Logout
        </button>
      </div>
    </header>
  )
}

export default Navbar
