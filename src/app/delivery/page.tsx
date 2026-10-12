'use client'
import { useEffect, useState } from 'react'
import { ops } from '@/lib/ops'

export default function DeliveryPage() {
  const [partners, setPartners] = useState<any[]>([])
  const [slots, setSlots] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newPartner, setNewPartner] = useState({
    name: '',
    phone: '',
    vehicle_type: 'mini_truck',
    vehicle_number: '',
  })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const [pRes, sRes] = await Promise.all([
      ops<{ data: any[] }>('partners'),
      ops<{ data: any[] }>('slots'),
    ])
    setPartners(pRes.data ?? [])
    setSlots(sRes.data ?? [])
    setLoading(false)
  }

  const togglePartnerStatus = async (id: string, current: string) => {
    const next = current === 'available' ? 'offline' : 'available'
    await ops('togglePartner', { id, status: next })
    fetchData()
  }

  const addPartner = async () => {
    if (!newPartner.name || !newPartner.phone) return
    setSaving(true)
    try {
      await ops('addPartner', newPartner)
      setShowAdd(false)
      setNewPartner({ name: '', phone: '', vehicle_type: 'mini_truck', vehicle_number: '' })
      await fetchData()
    } finally {
      setSaving(false)
    }
  }

  const generateSlots = async () => {
    setSaving(true)
    try {
      await ops('generateSlots')
      await fetchData()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Logistics & Delivery</h1>
          <p className="text-sm text-gray-400 mt-1 font-bold uppercase tracking-widest">Onboard partners and keep slots open</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-black text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-black/5"
        >
          + Add Partner
        </button>
      </div>

      {showAdd && (
        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-8">
          <h2 className="text-sm font-bold text-gray-800 mb-4">New delivery partner</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input className="border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Full name" value={newPartner.name} onChange={e => setNewPartner({ ...newPartner, name: e.target.value })} />
            <input className="border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Phone +91…" value={newPartner.phone} onChange={e => setNewPartner({ ...newPartner, phone: e.target.value })} />
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={newPartner.vehicle_type} onChange={e => setNewPartner({ ...newPartner, vehicle_type: e.target.value })}>
              <option value="mini_truck">Mini Truck</option>
              <option value="tractor">Tractor</option>
              <option value="auto">Auto</option>
              <option value="tempo">Tempo</option>
            </select>
            <input className="border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Vehicle no." value={newPartner.vehicle_number} onChange={e => setNewPartner({ ...newPartner, vehicle_number: e.target.value })} />
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={addPartner} disabled={saving} className="text-sm bg-green-700 text-white px-4 py-2 rounded-lg">
              {saving ? 'Saving…' : 'Save partner'}
            </button>
            <button onClick={() => setShowAdd(false)} className="text-sm border border-gray-200 px-4 py-2 rounded-lg">Cancel</button>
          </div>
        </div>
      )}

      {loading && <div className="text-sm text-gray-400">Loading fleet…</div>}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2">
          <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Fleet Status ({partners.length})</h2>
          <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Partner</th>
                  <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Vehicle</th>
                  <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {partners.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="font-bold text-gray-900">{p.name}</div>
                      <div className="text-[10px] text-green-700 font-bold">{p.phone}</div>
                    </td>
                    <td className="px-4 py-5 text-center">
                      <div className="text-xs font-bold text-gray-500 uppercase">{p.vehicle_type}</div>
                      <div className="text-[10px] text-gray-400 font-medium">{p.vehicle_number}</div>
                    </td>
                    <td className="px-4 py-5 text-center">
                      <span className={`text-[9px] font-black px-2 py-1 rounded-full border ${
                        p.status === 'available' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {String(p.status || 'offline').replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      {p.status !== 'on_delivery' && (
                        <button
                          onClick={() => togglePartnerStatus(p.id, p.status)}
                          className="text-[10px] font-black text-gray-400 hover:text-black uppercase tracking-widest"
                        >
                          {p.status === 'available' ? 'Set offline' : 'Set available'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Active Slots</h2>
          <div className="space-y-3">
            {slots.map(s => (
              <div key={s.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-gray-900">
                    {new Date(s.slot_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).toUpperCase()}
                  </div>
                  <div className="text-[10px] text-gray-400 font-bold mt-1 tracking-tight">{s.time_label}</div>
                </div>
                <div className="text-right">
                    <div className="text-sm font-black text-green-700">{s.current_orders}/{s.max_orders}</div>
                    <div className="text-[9px] text-gray-400 font-bold uppercase">Orders</div>
                </div>
              </div>
            ))}
            <button
              onClick={generateSlots}
              disabled={saving}
              className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-[10px] font-black text-gray-400 uppercase tracking-widest hover:border-green-300 hover:text-green-700 transition-all"
            >
              {saving ? 'Generating…' : '+ Generate next week slots'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
