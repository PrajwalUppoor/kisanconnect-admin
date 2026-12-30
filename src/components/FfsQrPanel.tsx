'use client'
// FFS (govt Framework for Fertilizer Sale) booking for an order, ready to be
// scanned from this screen by the iFMS PoS device.
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

type Order = {
  ffs_booking_ref?: string | null
  ffs_qr_payload?: string | null
  ffs_qr_image_url?: string | null
  ffs_qr_image_path?: string | null
  farmer_fid?: string | null
  has_subsidy_items?: boolean
}

export function FfsQrPanel({ order }: { order: Order }) {
  // The FFS QR holds plain text (e.g. "29-12-2026-259786-365CFF1E"), so a QR
  // drawn from that text scans the same as the farmer's original.
  const qrText = order.ffs_qr_payload || order.ffs_booking_ref || ''
  const [generated, setGenerated] = useState<string | null>(null)
  const [fullscreen, setFullscreen] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    setGenerated(null)
    if (qrText) {
      QRCode.toDataURL(qrText, { width: 480, margin: 2, errorCorrectionLevel: 'M' })
        .then((url) => { if (alive) setGenerated(url) })
        .catch(() => {})
    }
    return () => { alive = false }
  }, [qrText])

  const hasAnything = order.ffs_qr_image_path || order.ffs_booking_ref

  if (!hasAnything) {
    return order.has_subsidy_items ? (
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 font-semibold">
        Subsidised fertiliser with no FFS booking. Ask the farmer to book in the FFS app and share the QR before billing on the PoS.
      </div>
    ) : (
      <p className="text-xs text-gray-400">Not needed: no subsidised items.</p>
    )
  }

  return (
    <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {order.ffs_qr_image_path && (
          <div>
            <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest mb-2">QR attached by farmer</p>
            {order.ffs_qr_image_url ? (
              <button type="button" onClick={() => setFullscreen(order.ffs_qr_image_url!)} className="block w-full bg-white rounded-lg border border-blue-100 p-2 hover:ring-2 hover:ring-blue-300">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={order.ffs_qr_image_url} alt="FFS QR attached by the farmer" className="w-full max-h-72 object-contain" />
              </button>
            ) : (
              <p className="text-xs text-red-700">Could not load the attached QR. Refresh the page.</p>
            )}
          </div>
        )}
        {generated && (
          <div>
            <p className="text-[10px] font-black text-blue-700 uppercase tracking-widest mb-2">QR from booking ID</p>
            <button type="button" onClick={() => setFullscreen(generated)} className="block w-full bg-white rounded-lg border border-blue-100 p-2 hover:ring-2 hover:ring-blue-300">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={generated} alt="QR code generated from the FFS booking ID" className="w-full max-h-72 object-contain" />
            </button>
          </div>
        )}
      </div>

      {order.ffs_booking_ref && (
        <p className="text-sm font-black text-blue-900 font-mono break-all">Booking ID: {order.ffs_booking_ref}</p>
      )}
      {order.farmer_fid && <p className="text-xs text-blue-700">Farmer FID: {order.farmer_fid}</p>}
      <p className="text-[11px] text-blue-800">
        Tap a QR to show it full screen, scan it with the PoS device, take the farmer&apos;s fingerprint, then record the PoS bill below.
      </p>

      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6" onClick={() => setFullscreen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={fullscreen} alt="FFS QR full screen" className="max-w-full max-h-[85vh] object-contain" />
          <p className="mt-4 text-sm font-bold text-gray-500">Scan with the PoS device · tap anywhere to close</p>
        </div>
      )}
    </div>
  )
}
