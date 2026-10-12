'use client'
import { useEffect, useState } from 'react'
import { ops } from '@/lib/ops'

export default function FarmersPage() {
  const [farmers, setFarmers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { 
    const fetchFarmers = async () => {
      const { data } = await ops<{ data: any[] }>('farmers')
      setFarmers(data ?? [])
      setLoading(false)
    }
    fetchFarmers()
  }, [])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Registered Farmers</h1>
        <p className="text-sm text-gray-400 mt-1 font-bold uppercase tracking-widest">{farmers.length} ACCOUNTS VERIFIED</p>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Farmer Name</th>
              <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Contact</th>
              <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Village/District</th>
              <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Land (Acres)</th>
              <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Aadhaar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {farmers.map(f => (
              <tr key={f.id} className="hover:bg-gray-50/30 transition-colors">
                <td className="px-6 py-5">
                  <div className="font-bold text-gray-900">{f.name}</div>
                  <div className="text-[10px] text-gray-400 font-medium tracking-tight whitespace-nowrap overflow-hidden">UID: {f.id.slice(0,8)}...</div>
                </td>
                <td className="px-4 py-5 text-center">
                  <div className="text-sm font-bold text-green-700">{f.phone}</div>
                </td>
                <td className="px-4 py-5 text-center">
                  <div className="text-xs font-bold text-gray-900">{f.village}</div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase">{f.district}</div>
                </td>
                <td className="px-4 py-5 text-center">
                  <div className="text-base font-black text-gray-900">{f.land_acres}</div>
                  <div className="text-[9px] text-gray-400 font-bold uppercase">Acres</div>
                </td>
                <td className="px-6 py-5 text-right">
                  <span className="text-xs font-bold text-gray-400">XXXX XXXX </span>
                  <span className="text-xs font-black text-gray-900">{f.aadhaar_last4}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
