'use client'
import React from 'react'

export default function ReportsPage() {
  const reports = [
    { title: 'Monthly Procurement Volume', desc: 'Total fertilizer bags distributed this month vs last month.', icon: '📊' },
    { title: 'Subsidy Disbursement Audit', desc: 'POS bill records and Aadhaar linked transaction logs.', icon: '🏦' },
    { title: 'Village-wise Demand Heatmap', desc: 'Identify regions with highest upcoming fertilizer requirements.', icon: '🗺️' },
    { title: 'Delivery Partner Efficiency', desc: 'Average turnaround time and completion rates per partner.', icon: '⚡' },
  ]

  return (
    <div className="p-10">
      <div className="mb-12">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Analytics & Reports</h1>
        <p className="text-sm text-gray-400 mt-2 font-bold uppercase tracking-widest">Data-driven agricultural management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map(r => (
          <div key={r.title} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/20 hover:scale-[1.02] transition-transform cursor-pointer group">
            <div className="text-4xl mb-6">{r.icon}</div>
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-green-700 transition-colors uppercase tracking-tight">{r.title}</h3>
            <p className="text-sm text-gray-500 mt-3 font-medium leading-relaxed">{r.desc}</p>
            <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Available Formats: PDF, CSV, XLSX</span>
                <span className="text-green-700 font-black text-xs group-hover:translate-x-1 transition-transform">GENERATE →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
