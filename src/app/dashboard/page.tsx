'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ops } from '@/lib/ops'

type Stats = {
  ordersToday: number
  revenueToday: number
  pendingDeliveries: number
  lowStockCount: number
  recentOrders: any[]
  lowStockProducts: any[]
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchStats() }, [])

  const fetchStats = async () => {
    try {
      const data = await ops<Stats>('stats')
      setStats(data)
    } catch {
      setStats(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-8 text-gray-400 font-medium">Loading dashboard stats…</div>
  if (!stats) return <div className="p-8 text-gray-400">Unable to load stats. Check connection.</div>

  const kpis = [
    { label: 'Orders today',      value: stats.ordersToday,   color: '#3B6D11', bg: '#EAF3DE' },
    { label: 'Revenue today',     value: `₹${(stats.revenueToday/100000).toFixed(1)}L`, color: '#0F6E56', bg: '#E1F5EE' },
    { label: 'Active deliveries', value: stats.pendingDeliveries, color: '#BA7517', bg: '#FAEEDA' },
    { label: 'Low stock alerts',  value: stats.lowStockCount,  color: '#A32D2D', bg: '#FCEBEB' },
  ]

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5 font-medium">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-green-200">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Live Updates
          </span>
          <button
            onClick={fetchStats}
            className="text-sm font-medium text-gray-600 border border-gray-200 px-4 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((k) => (
          <div key={k.label} style={{ background: k.bg }} className="rounded-xl p-5 border border-white/50 shadow-sm">
            <p className="text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">{k.label}</p>
            <p className="text-3xl font-black" style={{ color: k.color }}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 bg-gray-50/30">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Recent Orders</h2>
            <Link href="/orders" className="text-xs font-bold text-green-700 hover:text-green-800 transition-colors">VIEW ALL TRANSACTIONS →</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {stats.recentOrders.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No recent orders</div>}
            {stats.recentOrders.map((o) => (
              <div key={o.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg">📦</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    {o.order_number}
                    <StatusPill status={o.status} />
                  </div>
                  <div className="text-xs text-gray-500 mt-1 font-medium">{o.farmer_name} • {o.farmer_village}</div>
                </div>
                <div className="text-right">
                    <div className="text-sm font-bold text-green-700">₹{Number(o.total_amount).toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-gray-400 mt-1 font-bold">{new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 bg-gray-50/30">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Stock Critical Alerts</h2>
            <Link href="/inventory" className="text-xs font-bold text-red-700 hover:text-red-800 transition-colors">MANAGE INVENTORY →</Link>
          </div>
          <div className="divide-y divide-gray-50 p-6 space-y-6">
            {stats.lowStockProducts.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-400 font-medium">All products are well stocked ✓</div>
            )}
            {stats.lowStockProducts.map((p) => (
              <div key={p.id}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-gray-800">{p.name}</span>
                  <span className="text-xs font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">{p.stock_quantity} BAGS LEFT</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-400"
                    style={{ width: `${Math.min(100, p.stock_pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string, text: string, label: string }> = {
    pending:    { bg: 'bg-gray-100',   text: 'text-gray-600',  label: 'PENDING' },
    confirmed:  { bg: 'bg-blue-100',    text: 'text-blue-700',  label: 'CONFIRMED' },
    packed:     { bg: 'bg-indigo-100',    text: 'text-indigo-700',  label: 'PACKED' },
    in_transit: { bg: 'bg-amber-100',   text: 'text-amber-700', label: 'IN TRANSIT' },
    delivered:  { bg: 'bg-green-100',   text: 'text-green-700', label: 'DELIVERED' },
    cancelled:  { bg: 'bg-red-100',     text: 'text-red-700',   label: 'CANCELLED' },
  }
  const s = map[status] ?? map.pending
  return (
    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${s.bg} ${s.text} border border-black/5`}>
      {s.label}
    </span>
  )
}
