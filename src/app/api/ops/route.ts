import { NextResponse } from 'next/server'
import { getAdminClient } from '@/lib/supabase-admin'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action } = body as { action: string }
    const supabase = getAdminClient()

    switch (action) {
      case 'stats': {
        const today = new Date().toISOString().split('T')[0]
        const [ordersRes, revenueRes, deliveriesRes, lowStockRes, recentRes] = await Promise.all([
          supabase.from('orders').select('id', { count: 'exact' }).gte('created_at', today),
          supabase.from('orders').select('total_amount').gte('created_at', today).eq('payment_status', 'paid'),
          supabase.from('orders').select('id', { count: 'exact' }).in('status', ['confirmed', 'packed', 'in_transit']),
          supabase.from('v_stock_status').select('*').eq('stock_status', 'low_stock'),
          supabase.from('v_order_summary').select('*').order('created_at', { ascending: false }).limit(5),
        ])
        const revenue = revenueRes.data?.reduce((s, o) => s + (o.total_amount ?? 0), 0) ?? 0
        return NextResponse.json({
          ordersToday: ordersRes.count ?? 0,
          revenueToday: revenue,
          pendingDeliveries: deliveriesRes.count ?? 0,
          lowStockCount: lowStockRes.data?.length ?? 0,
          recentOrders: recentRes.data ?? [],
          lowStockProducts: lowStockRes.data ?? [],
        })
      }
      case 'orders': {
        let q = supabase.from('v_order_summary').select('*').order('created_at', { ascending: false })
        if (body.status && body.status !== 'all') q = q.eq('status', body.status)
        const { data, error } = await q
        if (error) throw error
        const rows = (data ?? []) as any[]
        // FFS QR screenshots live in the private 'ffs-qr' bucket: hand out
        // short-lived links so staff can show the QR to the PoS scanner.
        const paths = rows.map((r) => r.ffs_qr_image_path).filter(Boolean) as string[]
        if (paths.length) {
          const { data: signed, error: signErr } = await supabase.storage.from('ffs-qr').createSignedUrls(paths, 60 * 60)
          if (signErr) console.error('Signing FFS QR links failed:', signErr.message)
          const byPath = new Map((signed ?? []).filter((x) => x.signedUrl).map((x) => [x.path, x.signedUrl]))
          for (const r of rows) if (r.ffs_qr_image_path) r.ffs_qr_image_url = byPath.get(r.ffs_qr_image_path) ?? null
        }
        return NextResponse.json({ data: rows })
      }
      case 'partners': {
        const { data, error } = await supabase.from('delivery_partners').select('*').order('name')
        if (error) throw error
        return NextResponse.json({ data: data ?? [] })
      }
      case 'addPartner': {
        const { name, phone, vehicle_type, vehicle_number } = body
        if (!name || !phone) return NextResponse.json({ error: 'Name and phone required' }, { status: 400 })
        const { error } = await supabase.from('delivery_partners').insert({
          name,
          phone,
          vehicle_type: vehicle_type || 'mini_truck',
          vehicle_number: vehicle_number || null,
          status: 'available',
          is_active: true,
        })
        if (error) throw error
        return NextResponse.json({ ok: true })
      }
      case 'togglePartner': {
        const { error } = await supabase.from('delivery_partners').update({ status: body.status }).eq('id', body.id)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }
      case 'assignPartner': {
        const { error: dErr } = await supabase
          .from('deliveries')
          .upsert({ order_id: body.orderId, partner_id: body.partnerId }, { onConflict: 'order_id' })
        if (dErr) throw dErr
        await supabase.from('orders').update({ status: 'confirmed' }).eq('id', body.orderId).eq('status', 'pending')
        await supabase.from('delivery_partners').update({ status: 'on_delivery' }).eq('id', body.partnerId)
        return NextResponse.json({ ok: true })
      }
      case 'updateStatus': {
        const { error } = await supabase.from('orders').update({ status: body.status }).eq('id', body.orderId)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }
      case 'saveBill': {
        const { error } = await supabase.from('orders').update({ pos_bill_number: body.bill }).eq('id', body.orderId)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }
      case 'inventory': {
        const { data, error } = await supabase.from('v_stock_status').select('*').order('name')
        if (error) throw error
        return NextResponse.json({ data: data ?? [] })
      }
      case 'updateStock': {
        const { productId, delta, notes } = body
        const { data: product, error: pErr } = await supabase
          .from('products')
          .select('id, stock_quantity')
          .eq('id', productId)
          .single()
        if (pErr) throw pErr
        const newQty = Math.max(0, (product.stock_quantity || 0) + Number(delta))
        const { error: uErr } = await supabase.from('products').update({ stock_quantity: newQty }).eq('id', productId)
        if (uErr) throw uErr
        await supabase.from('stock_movements').insert({
          product_id: productId,
          movement_type: Number(delta) > 0 ? 'inward' : 'adjustment',
          quantity: Math.abs(Number(delta)),
          stock_before: product.stock_quantity,
          stock_after: newQty,
          notes: notes || 'Admin adjustment',
        })
        return NextResponse.json({ ok: true })
      }
      case 'updatePrice': {
        const { productId, price } = body
        const parsedPrice = Number(price)
        if (!productId || isNaN(parsedPrice) || parsedPrice < 0) {
          return NextResponse.json({ error: 'Valid product ID and price are required' }, { status: 400 })
        }
        const { error: pErr } = await supabase
          .from('products')
          .update({ price_per_bag: parsedPrice })
          .eq('id', productId)
        if (pErr) throw pErr
        return NextResponse.json({ ok: true })
      }
      case 'updateProductName': {
        const { productId, name } = body
        const trimmedName = String(name || '').trim()
        if (!productId || !trimmedName) {
          return NextResponse.json({ error: 'Valid product ID and name are required' }, { status: 400 })
        }
        const { error: pErr } = await supabase
          .from('products')
          .update({ name: trimmedName })
          .eq('id', productId)
        if (pErr) throw pErr
        return NextResponse.json({ ok: true })
      }
      case 'addBatchEntry': {
        const { productId, quantity, batchNumber, notes } = body
        const qty = Number(quantity)
        if (!productId || isNaN(qty) || qty <= 0) {
          return NextResponse.json({ error: 'Valid product and positive batch quantity are required' }, { status: 400 })
        }
        const { data: product, error: pErr } = await supabase
          .from('products')
          .select('id, name, stock_quantity')
          .eq('id', productId)
          .single()
        if (pErr) throw pErr

        const newQty = (product.stock_quantity || 0) + qty
        const { error: uErr } = await supabase
          .from('products')
          .update({ stock_quantity: newQty })
          .eq('id', productId)
        if (uErr) throw uErr

        const batchRef = batchNumber ? `Batch #${batchNumber}` : 'Inward Batch'
        await supabase.from('stock_movements').insert({
          product_id: productId,
          movement_type: 'inward',
          quantity: qty,
          stock_before: product.stock_quantity || 0,
          stock_after: newQty,
          reference_type: 'manual',
          notes: notes ? `${batchRef}: ${notes}` : `Consignment inward — ${batchRef}`,
        })
        return NextResponse.json({ ok: true, newStock: newQty })
      }
      case 'slots': {
        const today = new Date().toISOString().split('T')[0]
        const { data, error } = await supabase
          .from('delivery_slots')
          .select('*')
          .gte('slot_date', today)
          .order('slot_date')
          .order('time_window')
          .limit(40)
        if (error) throw error
        return NextResponse.json({ data: data ?? [] })
      }
      case 'generateSlots': {
        const windows = [
          { tw: '08:00-11:00', label: '8 AM – 11 AM' },
          { tw: '11:00-14:00', label: '11 AM – 2 PM' },
          { tw: '14:00-17:00', label: '2 PM – 5 PM' },
          { tw: '17:00-20:00', label: '5 PM – 8 PM' },
        ]
        const rows = []
        for (let d = 0; d < 7; d++) {
          const date = new Date()
          date.setDate(date.getDate() + d)
          const slot_date = date.toISOString().split('T')[0]
          for (const w of windows) {
            rows.push({
              slot_date,
              time_window: w.tw,
              time_label: w.label,
              max_orders: 10,
              current_orders: 0,
              is_available: true,
            })
          }
        }
        // Only add missing slots: existing ones keep their booking counts.
        const { error } = await supabase
          .from('delivery_slots')
          .upsert(rows, { onConflict: 'slot_date,time_window', ignoreDuplicates: true })
        if (error) throw error
        return NextResponse.json({ ok: true })
      }
      case 'farmers': {
        const { data, error } = await supabase.from('farmers').select('*').order('created_at', { ascending: false })
        if (error) throw error
        return NextResponse.json({ data: data ?? [] })
      }
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
