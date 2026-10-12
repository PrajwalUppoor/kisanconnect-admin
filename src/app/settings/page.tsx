'use client'

export default function SettingsPage() {
  return (
    <div className="p-8 max-w-xl">
      <h1 className="text-2xl font-black text-gray-900 tracking-tight">Settings</h1>
      <p className="text-sm text-gray-400 mt-1 font-bold uppercase tracking-widest">Admin session</p>
      <div className="mt-8 bg-white border border-gray-100 rounded-2xl p-6">
        <p className="text-sm text-gray-600 mb-4">You are signed in to the Mudigere warehouse console.</p>
        <button
          onClick={async () => {
            await fetch('/api/logout', { method: 'POST' })
            window.location.href = '/login'
          }}
          className="bg-black text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
