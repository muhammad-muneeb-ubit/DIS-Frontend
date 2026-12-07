import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Files,
  FileUp,
  LayoutDashboard,
  Menu,
  Settings,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'All documents', to: '/documents', icon: Files },
  { label: 'Upload document', to: '/upload', icon: FileUp },
  { label: 'Settings', to: '/settings', icon: Settings },
]

const routeTitles = {
  '/': 'Dashboard',
  '/documents': 'All documents',
  '/upload': 'Upload document',
  '/settings': 'Settings',
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const pageTitle =
    location.pathname.startsWith('/documents/') &&
    location.pathname !== '/documents'
      ? 'Document details'
      : routeTitles[location.pathname] || 'Document Intelligence'

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-line bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-line px-5">
          <Link
            to="/"
            className="flex items-center gap-3"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-sm font-bold tracking-tight text-white">
              D
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-tight text-ink">
                DIS
              </span>
              <span className="block text-[11px] text-muted">Document Intelligence</span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-muted hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6" aria-label="Main navigation">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Workspace
          </p>
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-ink'
                }`
              }
            >
              <Icon size={17} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line p-4">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
              MM
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">Workspace user</p>
              <p className="text-xs text-muted">Personal workspace</p>
            </div>
            <span className="h-2 w-2 rounded-full bg-emerald-500" title="Local workspace" />
          </div>
          <p className="px-2 pt-3 text-[10px] text-slate-400">Profile preview</p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div className="hidden text-xs text-muted sm:block">Workspace</div>
            <span className="hidden text-slate-300 sm:block">/</span>
            <p className="truncate text-sm font-medium text-ink">{pageTitle}</p>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:px-4 sm:text-sm"
          >
            <FileUp size={16} />
            <span className="hidden sm:inline">Upload document</span>
            <span className="sm:hidden">Upload</span>
          </Link>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
