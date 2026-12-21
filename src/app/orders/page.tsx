'use client'
import { useEffect, useState } from 'react'
import { ops } from '@/lib/ops'

const STATUS_FILTERS = ['all', 'pending', 'confirmed', 'packed', 'in_transit', 'delivered', 'cancelled']

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<any | null>(null)
  const [partners, setPartners] = useState<any[]>([])

  useEffect(() => { fetchOrders(); fetchPartners() }, [statusFilter])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const { data } = await ops<{ data: any[] }>('orders', { status: statusFilter })
      setOrders(data ?? [])
    } finally {
      setLoading(false)
    }
  }

  const fetchPartners = async () => {
    const { data } = await ops<{ data: any[] }>('partners')
    setPartners((data ?? []).filter((p: any) => p.is_active !== false))
  }

  const updateStatus = async (orderId: string, status: string) => {
    await ops('updateStatus', { orderId, status })
    fetchOrders()
    setSelected((prev: any) => prev ? { ...prev, status } : null)
  }

  const assignPartner = async (orderId: string, partnerId: string) => {
    await ops('assignPartner', { orderId, partnerId })
    fetchOrders()
  }

  const filtered = orders.filter(o =>
    o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
    o.farmer_name?.toLowerCase().includes(search.toLowerCase()) ||
    o.ffs_booking_ref?.toLowerCase().includes(search.toLowerCase())
  )

  const STATUS_COLOR: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-600',
    confirmed: 'bg-blue-100 text-blue-700',
    packed: 'bg-indigo-100 text-indigo-700',
    in_transit: 'bg-amber-100 text-amber-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-600',
  }

  return (
    <div className="flex h-full bg-white">
      {/* Left: Orders list */}
      <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-100">
        <div className="p-6 border-b border-gray-100 bg-gray-50/20">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900">Order Management</h1>
            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">{filtered.length} ORDERS</span>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Search by Order ID or Farmer name…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all font-medium"
              />
            </div>
            <button onClick={fetchOrders} className="aspect-square border border-gray-200 rounded-xl px-3 hover:bg-white hover:shadow-sm transition-all text-gray-400">↻</button>
          </div>
          <div className="flex gap-2 mt-4 overflow-x-auto pb-1 no-scrollbar">
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`text-[10px] px-4 py-2 rounded-full border transition-all font-black uppercase tracking-wider ${
                  statusFilter === s
                    ? 'bg-[#3B6D11] text-white border-[#3B6D11] shadow-md shadow-green-900/10'
                    : 'border-gray-200 text-gray-400 bg-white hover:border-gray-300'
                }`}
              >
                {s === 'all' ? 'All Orders' : s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {loading && <div className="p-12 text-center text-sm text-gray-400 font-medium animate-pulse">Fetching orders...</div>}
          {!loading && filtered.length === 0 && <div className="p-12 text-center text-sm text-gray-400">No orders found matching your criteria.</div>}
          {filtered.map((o) => (
            <div
              key={o.id}
              onClick={() => setSelected(o)}
              className={`flex items-center gap-4 px-6 py-5 cursor-pointer hover:bg-gray-50/80 transition-all border-l-4 ${selected?.id === o.id ? 'bg-green-50/50 border-l-[#3B6D11]' : 'border-l-transparent'}`}
            >
              <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-xl shadow-sm border border-white">📦</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-gray-900 uppercase tracking-tight">{o.order_number}</span>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border border-black/5 ${STATUS_COLOR[o.status] ?? 'bg-gray-100 text-gray-500'}`}>
                    {o.status?.replace('_', ' ').toUpperCase()}
                  </span>
                  {o.ffs_booking_ref ? (
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">FFS</span>
                  ) : o.has_subsidy_items ? (
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">NO FFS</span>
                  ) : null}
                </div>
                <div className="text-xs text-gray-500 font-medium truncate">
                  {o.farmer_name} • {o.farmer_village}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-black text-green-700">₹{Number(o.total_amount).toLocaleString('en-IN')}</div>
                <div className="text-[10px] text-gray-400 mt-1 font-bold">
                  {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).toUpperCase()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Order detail panel */}
      {selected ? (
        <div className="w-[450px] flex flex-col overflow-y-auto bg-white shadow-2xl z-10">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/30 sticky top-0">
            <div>
              <h2 className="text-lg font-black text-gray-900 tracking-tight">{selected.order_number}</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">
                PLACED {new Date(selected.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).toUpperCase()}
              </p>
            </div>
            <button onClick={() => setSelected(null)} className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-300 hover:text-gray-500 transition-colors">✕</button>
          </div>

          <div className="p-6 space-y-8 flex-1">
            {/* Farmer info */}
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Farmer Details</p>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#3B6D11] flex items-center justify-center text-white font-black">
                  {selected.farmer_name?.[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-base font-bold text-gray-900">{selected.farmer_name}</p>
                  <p className="text-sm text-green-700 font-bold">{selected.farmer_phone}</p>
                </div>
              </div>
              <div className="space-y-2 pt-4 border-t border-gray-200/50">
                <div className="flex justify-between">
                    <span className="text-xs text-gray-400 font-medium">Village/District</span>
                    <span className="text-xs text-gray-800 font-bold">{selected.farmer_village}, {selected.farmer_district}</span>
                </div>
                {selected.aadhaar_last4 && (
                    <div className="flex justify-between">
                        <span className="text-xs text-gray-400 font-medium">Aadhaar (Partial)</span>
                        <span className="text-xs text-gray-800 font-bold">XXXX XXXX {selected.aadhaar_last4}</span>
                    </div>
                )}
              </div>
            </div>

            {/* Workflow steps */}
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Change Status</p>
              <div className="flex flex-wrap gap-2">
                {['confirmed', 'packed', 'in_transit', 'delivered', 'cancelled'].map(s => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selected.id, s)}
                    disabled={selected.status === s}
                    className={`text-[10px] px-4 py-2 rounded-xl border font-black uppercase tracking-wider transition-all ${
                      selected.status === s
                        ? 'bg-[#3B6D11] text-white border-[#3B6D11] shadow-lg shadow-green-900/20 scale-105'
                        : 'border-gray-200 text-gray-500 bg-white hover:border-green-500 hover:text-green-700 hover:shadow-sm'
                    }`}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery assignment */}
            {['pending', 'confirmed', 'packed'].includes(selected.status) && (
              <div className="bg-green-50/50 border border-green-100 rounded-2xl p-6">
                <p className="text-[10px] font-black text-green-700 uppercase tracking-widest mb-4">Assign Delivery Partner</p>
                <select
                  className="w-full text-sm border border-green-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-green-500/20 font-bold text-gray-700"
                  onChange={(e) => e.target.value && assignPartner(selected.id, e.target.value)}
                  defaultValue=""
                >
                  <option value="">Choose partner…</option>
                  {partners.filter(p => p.status !== 'on_delivery').map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name.toUpperCase()} — {p.vehicle_number}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-green-600/60 mt-2 italic font-medium">Only showing active partners not currently on a delivery.</p>
              </div>
            )}

            {/* Slot details */}
            {selected.slot_date && (
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6">
                <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-3">Scheduled Pickup/Delivery</p>
                <div className="flex items-center gap-3">
                    <span className="text-2xl">📅</span>
                    <div>
                        <p className="text-sm text-amber-900 font-black">
                            {new Date(selected.slot_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}
                        </p>
                        <p className="text-xs text-amber-700 font-bold mt-1 tracking-tight">{selected.slot_time}</p>
                    </div>
                </div>
              </div>
            )}

            {/* Financials */}
            <div className="bg-gray-900 text-white rounded-2xl p-6 shadow-xl">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-800 pb-2">Order Bill Summary</p>
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-400 font-medium">Products Subtotal</span>
                    <span className="font-bold">₹{Number(selected.subtotal ?? selected.total_amount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-gray-400 font-medium">Delivery & Logistics</span>
                    <span className="font-bold text-green-400">₹{Number(selected.delivery_charge ?? 100).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xl font-black pt-4 border-t border-gray-800 mt-4">
                    <span className="tracking-tight">Grand Total</span>
                    <span className="text-green-400">₹{Number(selected.total_amount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                    <div className={`w-2 h-2 rounded-full ${selected.payment_status === 'paid' ? 'bg-green-500' : 'bg-amber-400 animate-pulse'}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                        {selected.payment_method.toUpperCase()} • {selected.payment_status.toUpperCase()}
                    </span>
                </div>
              </div>
            </div>

             {/* FFS booking (govt Framework for Fertilizer Sale) — scan on the iFMS PoS */}
             <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">FFS Booking</p>
              {selected.ffs_booking_ref ? (
                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <p className="text-sm font-black text-blue-900 font-mono break-all">{selected.ffs_booking_ref}</p>
                  {selected.farmer_fid && <p className="text-xs text-blue-700 mt-1">Farmer FID: {selected.farmer_fid}</p>}
                  {selected.ffs_qr_payload && (
                    <details className="mt-2">
                      <summary className="text-[10px] font-bold text-blue-700 uppercase tracking-widest cursor-pointer">Scanned QR text</summary>
                      <p className="text-xs text-blue-900 font-mono break-all mt-1">{selected.ffs_qr_payload}</p>
                    </details>
                  )}
                  <p className="text-[11px] text-blue-800 mt-2">Scan the farmer&apos;s FFS QR on the PoS device, take the fingerprint, then record the PoS bill below.</p>
                </div>
              ) : selected.has_subsidy_items ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 font-semibold">
                  Subsidised fertiliser with no FFS booking. Ask the farmer to book in the FFS app before billing on the PoS.
                </div>
              ) : (
                <p className="text-xs text-gray-400">Not needed: no subsidised items.</p>
              )}
            </div>

             {/* POS record */}
             <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Official POS Bill Number</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. PN-2024-883"
                  defaultValue={selected.pos_bill_number ?? ''}
                  className="flex-1 text-sm border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50/50 outline-none focus:ring-2 focus:ring-green-500/20 font-bold"
                  id={`bill-${selected.id}`}
                />
                <button
                  onClick={async () => {
                    const val = (document.getElementById(`bill-${selected.id}`) as HTMLInputElement)?.value
                    if (val) await ops('saveBill', { orderId: selected.id, bill: val })
                  }}
                  className="bg-black text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-800 transition-colors"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 lg:flex flex-col items-center justify-center text-center p-12 bg-gray-50/10">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-4xl mb-6 shadow-inner border border-white">📦</div>
            <h3 className="text-lg font-bold text-gray-400">Select an order record</h3>
            <p className="text-sm text-gray-300 max-w-xs mt-2 font-medium">Choose an order from the left panel to manage status, delivery, and payments.</p>
        </div>
      )}
    </div>
  )
}
