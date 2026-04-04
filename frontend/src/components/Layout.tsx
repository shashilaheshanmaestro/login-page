import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  GitBranch,
  Users,
  Bot,
  Zap,
  ChevronRight,
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pipelines', icon: GitBranch, label: 'Pipelines' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/agents', icon: Bot, label: 'Agents' },
]

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary grid-bg">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border bg-bg-secondary/80 backdrop-blur-xl flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-indigo to-accent-blue flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-text-primary tracking-tight">
              OpenCode
            </h1>
            <p className="text-[10px] text-text-muted uppercase tracking-widest">
              SDLC Platform
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all group ${
                  isActive
                    ? 'bg-accent-indigo/10 text-accent-indigo'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              <span className="flex-1">{item.label}</span>
              <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
            </NavLink>
          ))}
        </nav>

        {/* Version */}
        <div className="p-4 border-t border-border">
          <p className="text-[10px] text-text-muted">
            v2.0 — Go · React · MongoDB
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
