import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, Package, Tag, Truck, ArrowLeftRight, BarChart3, Menu, X, ShoppingCart
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Tag },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const close = () => setSidebarOpen(false)

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={close}
        />
      )}

      {/* Sidebar — always visible on lg+, slide-over on mobile */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col border-r bg-card transition-transform duration-300 w-64',
        'lg:relative lg:translate-x-0 lg:w-60 lg:shrink-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b h-14">
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-6 w-6 text-primary shrink-0" />
            <span className="font-bold text-lg">StockSmart</span>
          </div>
          {/* Close button — mobile only */}
          <button
            onClick={close}
            className="lg:hidden rounded-md p-1 hover:bg-accent text-muted-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={close}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center gap-3 border-b bg-card px-4 h-14 shrink-0">
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="rounded-md p-1.5 hover:bg-accent text-muted-foreground"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <ShoppingCart className="h-5 w-5 text-primary lg:hidden" />
          <span className="font-semibold text-sm lg:hidden">StockSmart</span>
          <span className="text-sm text-muted-foreground hidden lg:block">Inventory Management System</span>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
