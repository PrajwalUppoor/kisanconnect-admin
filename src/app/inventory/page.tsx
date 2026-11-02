'use client'
import { useEffect, useState } from 'react'
import { ops } from '@/lib/ops'

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [stockInput, setStockInput] = useState<Record<string, number>>({})
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null)
  const [priceInput, setPriceInput] = useState<Record<string, number>>({})
  const [savingPrice, setSavingPrice] = useState(false)

  useEffect(() => { fetchProducts() }, [])

  const fetchProducts = async () => {
    try {
      const { data } = await ops<{ data: any[] }>('inventory')
      setProducts(data ?? [])
    } finally {
      setLoading(false)
    }
  }

  const updatePrice = async (productId: string, newPrice: number) => {
    if (isNaN(newPrice) || newPrice < 0) return
    try {
      setSavingPrice(true)
      await ops('updatePrice', { productId, price: newPrice })
      await fetchProducts()
      setEditingPriceId(null)
    } catch (err: any) {
      alert('Failed to update price: ' + (err.message || 'Unknown error'))
    } finally {
      setSavingPrice(false)
    }
  }

  const updateStock = async (productId: string, delta: number, notes: string) => {
    const product = products.find(p => p.id === productId)
    if (!product) return
    await ops('updateStock', { productId, delta, notes })
    fetchProducts()
    setEditing(null)
  }

  const STATUS_STYLES: Record<string, string> = {
    in_stock:     'bg-green-100 text-green-700 border-green-200',
    medium_stock: 'bg-amber-100 text-amber-700 border-amber-200',
    low_stock:    'bg-red-100 text-red-700 border-red-200',
    out_of_stock: 'bg-gray-100 text-gray-500 border-gray-200',
  }
  const STATUS_LABELS: Record<string, string> = {
    in_stock: 'IN STOCK', medium_stock: 'MARGINAL', low_stock: 'CRITICAL', out_of_stock: 'OUT OF STOCK',
  }

  return (
    <div className="p-8 bg-white min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Inventory Management</h1>
          <p className="text-sm text-gray-400 mt-1 font-bold uppercase tracking-widest">{products.length} PRODUCTS REGISTERED</p>
        </div>
        <button className="bg-black text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-black/5 flex items-center gap-2">
          <span>+</span> NEW BATCH ENTRY
        </button>
      </div>

      {loading && <div className="text-sm text-gray-400 font-bold animate-pulse">Syncing inventory levels...</div>}

      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-2xl shadow-gray-200/50">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 transition-colors">
              <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Product & Spec</th>
              <th className="px-4 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Price / Bag</th>
              <th className="px-4 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Current Stock</th>
              <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Stock Level</th>
              <th className="px-4 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Status</th>
              <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Inventory Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {products.map((p) => (
              <tr key={p.id} className="group hover:bg-gray-50/30 transition-all">
                <td className="px-6 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg border border-white shadow-sm">🌱</div>
                    <div>
                        <div className="font-extrabold text-gray-900 uppercase tracking-tight">{p.name}</div>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-black text-gray-400 uppercase bg-gray-100 px-1.5 py-0.5 rounded">{p.category?.replace('_', ' ')}</span>
                            {p.is_subsidy_item && (
                                <span className="text-[9px] font-black text-blue-600 uppercase bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">🏛 Subsidy Approved</span>
                            )}
                        </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-6 text-center">
                  {editingPriceId === p.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <span className="text-xs font-black text-gray-500">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        autoFocus
                        defaultValue={p.price_per_bag}
                        className="w-24 text-center border-2 border-emerald-500 rounded-xl px-2 py-1 text-sm font-black text-green-800 outline-none shadow-md shadow-emerald-500/10 bg-white"
                        onChange={(e) => setPriceInput({ ...priceInput, [p.id]: Number(e.target.value) })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const newP = priceInput[p.id] ?? Number(p.price_per_bag)
                            updatePrice(p.id, newP)
                          } else if (e.key === 'Escape') {
                            setEditingPriceId(null)
                          }
                        }}
                      />
                      <button
                        disabled={savingPrice}
                        onClick={() => {
                          const newP = priceInput[p.id] ?? Number(p.price_per_bag)
                          updatePrice(p.id, newP)
                        }}
                        className="text-[10px] font-black bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg uppercase tracking-wider shadow-sm transition-all disabled:opacity-50"
                        title="Save Price"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => setEditingPriceId(null)}
                        className="text-[10px] font-black border border-gray-200 text-gray-400 hover:text-gray-600 px-2 py-1.5 rounded-lg transition-all"
                        title="Cancel"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 group/price">
                      <span className="text-sm font-black text-green-700">₹{Number(p.price_per_bag).toLocaleString('en-IN')}</span>
                      <button
                        onClick={() => {
                          setPriceInput({ ...priceInput, [p.id]: Number(p.price_per_bag) })
                          setEditingPriceId(p.id)
                        }}
                        className="opacity-40 group-hover/price:opacity-100 hover:!opacity-100 p-1 text-xs text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-all cursor-pointer"
                        title="Edit Price"
                      >
                        ✏️
                      </button>
                    </div>
                  )}
                </td>
                <td className="px-4 py-6 text-center">
                  {editing === p.id ? (
                    <input
                      type="number"
                      autoFocus
                      defaultValue={p.stock_quantity}
                      className="w-24 text-center border-2 border-green-500 rounded-xl px-2 py-1.5 text-sm font-black outline-none shadow-lg shadow-green-500/10"
                      onChange={(e) => setStockInput({ ...stockInput, [p.id]: Number(e.target.value) })}
                    />
                  ) : (
                    <span className={`text-base font-black ${p.stock_status === 'low_stock' ? 'text-red-600 bg-red-50 px-3 py-1 rounded-xl' : 'text-gray-900'}`}>
                      {p.stock_quantity} <span className="text-[10px] text-gray-400 ml-0.5 uppercase">Bags</span>
                    </span>
                  )}
                </td>
                <td className="px-6 py-6 text-center">
                  <div className="w-32 mx-auto">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden shadow-inner border border-gray-50">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          p.stock_status === 'low_stock' ? 'bg-gradient-to-r from-red-600 to-red-400'
                          : p.stock_status === 'medium_stock' ? 'bg-gradient-to-r from-amber-500 to-amber-300'
                          : 'bg-gradient-to-r from-green-600 to-green-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, p.stock_pct))}%` }}
                      />
                    </div>
                    <div className="text-[9px] font-black text-gray-400 mt-2 uppercase tracking-widest">{p.stock_pct}% Capacity</div>
                  </div>
                </td>
                <td className="px-4 py-6 text-center">
                  <span className={`text-[9px] font-black px-3 py-1 rounded-full border shadow-sm ${STATUS_STYLES[p.stock_status]}`}>
                    {STATUS_LABELS[p.stock_status]}
                  </span>
                </td>
                <td className="px-6 py-6 text-right">
                  {editing === p.id ? (
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => {
                          const newQty = stockInput[p.id] ?? p.stock_quantity
                          const delta = newQty - p.stock_quantity
                          if (delta !== 0) updateStock(p.id, delta, 'Manual audit adjustment')
                          else setEditing(null)
                        }}
                        className="text-[10px] font-black bg-black text-white px-4 py-2 rounded-xl uppercase tracking-widest hover:bg-gray-800 transition-all shadow-lg shadow-black/10"
                      >Commit</button>
                      <button onClick={() => setEditing(null)} className="text-[10px] font-black border border-gray-200 px-4 py-2 rounded-xl text-gray-400 hover:bg-white hover:text-gray-600 transition-all uppercase tracking-widest">Abort</button>
                    </div>
                  ) : (
                    <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => setEditing(p.id)}
                        className="text-[10px] font-black border border-gray-200 px-4 py-2 rounded-xl text-gray-500 hover:border-green-500 hover:text-green-700 hover:bg-green-50/30 transition-all uppercase tracking-widest"
                      >Adjust</button>
                      <button
                        onClick={() => updateStock(p.id, 100, 'Consignment inward — Batch #' + Math.floor(Math.random()*1000))}
                        className="text-[10px] font-black bg-green-50 text-green-700 border border-green-200 px-4 py-2 rounded-xl hover:bg-green-100 transition-all uppercase tracking-widest shadow-sm"
                      >+100 Restock</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
