import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' }

// Mask WhatsApp: +60123456789 → +601****6789
function maskWhatsapp(num) {
  if (!num) return ''
  const s = String(num)
  if (s.length <= 6) return '****'
  return s.slice(0, 4) + '****' + s.slice(-3)
}

// Mask nama: "Nur Aini Binti Siti" → "Nur A****"
function maskName(name) {
  if (!name) return ''
  const parts = name.trim().split(' ')
  return parts[0] + (parts.length > 1 ? ' ' + parts[1][0] + '****' : '')
}

// Mask alamat: tampilkan hanya kota/area (kata terakhir) atau samarkan
function maskAddress(addr) {
  if (!addr) return ''
  const parts = addr.trim().split(',')
  return parts[parts.length - 1].trim()  // hanya tampilkan bagian terakhir (misal: kota)
}

export async function GET(request) {
  const NO_STORE_HEADERS = { headers: NO_STORE }
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code || !code.trim())
      return NextResponse.json({ error: 'Kode diperlukan' }, { status: 400, ...NO_STORE_HEADERS })

    // Validasi format kode (BLK-YYYYMMDD-XXXXXX)
    if (!/^BLK-\d{8}-[A-Z0-9]{4,8}$/i.test(code.trim()))
      return NextResponse.json({ error: 'Format kode tidak valid' }, { status: 400, ...NO_STORE_HEADERS })

    const { data, error } = await supabase
      .from('orders')
      .select('order_code, status, currency, total_price, pickup_date, customer_name, customer_whatsapp, address, created_at, order_items(menu_name, qty, price)')
      .eq('order_code', code.trim().toUpperCase())
      .single()

    if (error || !data)
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404, ...NO_STORE_HEADERS })

    // Kembalikan data dengan PII yang sudah di-mask
    const safeOrder = {
      order_code:        data.order_code,
      status:            data.status,
      currency:          data.currency,
      total_price:       data.total_price,
      pickup_date:       data.pickup_date,
      created_at:        data.created_at,
      customer_name:     maskName(data.customer_name),
      customer_whatsapp: maskWhatsapp(data.customer_whatsapp),
      address:           maskAddress(data.address),
      order_items:       data.order_items || []
    }

    return NextResponse.json({ order: safeOrder }, NO_STORE_HEADERS)
  } catch (err) {
    console.error('[GET /api/orders/cek]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500, ...NO_STORE_HEADERS })
  }
}
