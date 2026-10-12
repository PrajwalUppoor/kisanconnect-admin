'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

const NAV = [
  { href: '/dashboard', label: 'Dashboard',  icon: '📊' },
  { href: '/orders',    label: 'Orders',      icon: '📦' },
  { href: '/inventory', label: 'Inventory',   icon: '🏭' },
  { href: '/delivery',  label: 'Delivery',    icon: '🚚' },
  { href: '/farmers',   label: 'Farmers',     icon: '👨‍🌾' },
  { href: '/reports',   label: 'Reports',     icon: '📈' },
  { href: '/settings',  label: 'Settings',    icon: '⚙️' },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/login') {
    return <>{children}</>
  }
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1a3a08] flex flex-col flex-shrink-0 shadow-xl">
        <div className="p-6 border-b border-[#27500A] flex items-center gap-3">
          <div className="bg-white p-1.5 rounded-xl shadow-sm">
            <Image 
              src="/logo.png" 
              alt="KisanConnect Logo" 
              width={32} 
              height={32} 
              className="object-contain"
            />
          </div>
          <div>
            <div className="text-white font-bold text-lg tracking-tight">KisanConnect</div>
            <div className="text-[#9FE1CB] text-[10px] uppercase font-bold tracking-widest opacity-80">Admin Console</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({ href, label, icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                pathname.startsWith(href)
                  ? 'bg-[#3B6D11] text-white font-medium'
                  : 'text-[#9FE1CB] hover:bg-[#27500A]'
              }`}
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-[#27500A]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#3B6D11] flex items-center justify-center text-white text-xs font-bold">AD</div>
            <div>
              <div className="text-white text-xs font-medium">Admin User</div>
              <div className="text-[#9FE1CB] text-[10px]">Mudigere Branch</div>
            </div>
          </div>
        </div>
      </aside>
      {/* Main content */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
