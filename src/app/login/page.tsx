'use client'

import { FormEvent, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function LoginForm() {
  const searchParams = useSearchParams()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    setLoading(false)
    if (!res.ok) {
      setError('Wrong password. Try again.')
      return
    }
    window.location.href = searchParams.get('next') || '/dashboard'
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-xl shadow-green-900/5 border border-gray-100">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">🌾</div>
          <h1 className="text-xl font-black text-[#1a3a08]">KisanConnect Admin</h1>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">Warehouse login</p>
        </div>
        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-500 mb-4"
          placeholder="Admin password"
          autoFocus
        />
        {error && <p className="text-xs text-red-600 mb-3">{error}</p>}
        <button
          type="submit"
          disabled={loading || !password}
          className="w-full h-12 rounded-xl bg-[#3B6D11] text-white font-bold hover:bg-[#2d540d] disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Enter dashboard'}
        </button>
      </form>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F6F2]" />}>
      <LoginForm />
    </Suspense>
  )
}
