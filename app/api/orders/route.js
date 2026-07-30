import { createClient } from '@/lib/supabase/server'
import { createClient as createAdmin } from '@supabase/supabase-js'
import { getActiveKitchenAndLocation } from '@/lib/getActiveKitchen'
import { NextResponse } from 'next/server'

// Semua response order: no-store agar tidak di-cache CDN/shared proxy
const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function POST(request) {
  try {
    const supabase = await createClient()

    // Admin client pakai service role — bypass RLS untuk verifikasi menu & lokasi
    const supabaseAdmin = createAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    )

    const body = await request.json()
    const {
      customer_name, customer_whatsapp,
      customer_country, notes, pickup_date, address,
      location_id, items, bukti_url
    } = body

    // ── Validasi input dasar ──────────────────────────────────────
    if (!customer_name?.trim())      return NextResponse.json({ error: 'Nama diperlukan' },      { status: 400, headers: NO_STORE })
    if (!customer_whatsapp?.trim())  return NextResponse.json({ error: 'WhatsApp diperlukan' },  { status: 400, headers: NO_STORE })
    if (!customer_country)           return NextResponse.json({ error: 'Negara diperlukan' },    { status: 400, headers: NO_STORE })
    if (!pickup_date)                return NextResponse.json({ error: 'Tanggal diperlukan' },   { status: 400, headers: NO_STORE })
    if (!bukti_url)                  return NextResponse.json({ error: 'Bukti pembayaran diperlukan' }, { status: 400, headers: NO_STORE })
    if (!Array.isArray(items) || items.length === 0)
      return NextResponse.json({ error: 'Item pesanan kosong' }, { status: 400, headers: NO_STORE })

    // ── Ambil kitchen aktif ───────────────────────────────────────
    let kitchen
    try {
      ;({ kitchen } = await getActiveKitchenAndLocation())
    } catch {
      return NextResponse.json({ error: 'Tidak ada kitchen yang aktif' }, { status: 400, headers: NO_STORE })
    }

    // ── Verifikasi menu dari database (pakai admin client, bypass RLS) ──
    const menuIds = items.map(i => i.menu_id).filter(Boolean)
    if (menuIds.length !== items.length)
      return NextResponse.json({ error: 'Data item tidak valid' }, { status: 400, headers: NO_STORE })

    const { data: dbMenus, error: menuError } = await supabaseAdmin
      .from('menus')
      .select('id, price_id, price_my, is_available')
      .in('id', menuIds)

    if (menuError || !dbMenus) {
      console.error('[orders] menuError:', JSON.stringify(menuError))
      return NextResponse.json({ error: 'Gagal memverifikasi menu', detail: menuError?.message }, { status: 500, headers: NO_STORE })
    }

    // ── Verifikasi lokasi & tentukan currency dari DB ─────────────
    const { data: locData, error: locError } = await supabaseAdmin
      .from('locations')
      .select('id, currency')
      .eq('id', location_id)
      .eq('kitchen_id', kitchen.id)
      .single()

    if (locError || !locData)
      return NextResponse.json({ error: 'Lokasi tidak valid' }, { status: 400, headers: NO_STORE })

    const currency = locData.currency  // 'RM' atau 'Rp' dari database, bukan dari client

    // ── Hitung total_price di server ──────────────────────────────
    let serverTotal = 0
    const verifiedItems = []
    for (const item of items) {
      const dbMenu = dbMenus.find(m => m.id === item.menu_id)
      if (!dbMenu) return NextResponse.json({ error: `Menu tidak ditemukan: ${item.menu_id}` }, { status: 400, headers: NO_STORE })
      if (!dbMenu.is_available) return NextResponse.json({ error: 'Salah satu menu tidak tersedia' }, { status: 400, headers: NO_STORE })
      const qty = parseInt(item.qty)
      if (!qty || qty < 1) return NextResponse.json({ error: 'Qty tidak valid' }, { status: 400, headers: NO_STORE })
      const unitPrice = currency === 'RM' ? dbMenu.price_my : dbMenu.price_id
      serverTotal += (unitPrice || 0) * qty
      verifiedItems.push({
        menu_id: dbMenu.id,
        menu_name: item.menu_name || '',
        qty,
        price: unitPrice,
        note: item.note?.slice(0, 200) || null
      })
    }

    // ── Generate order_code di server ─────────────────────────────
    const { randomBytes } = await import('crypto')
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
    const suffix = randomBytes(3).toString('hex').toUpperCase()
    let order_code = `BLK-${dateStr}-${suffix}`

    // Pastikan unik (retry max 3x)
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: existing } = await supabaseAdmin.from('orders').select('id').eq('order_code', order_code).single()
      if (!existing) break
      const newSuffix = randomBytes(3).toString('hex').toUpperCase()
      order_code = `BLK-${dateStr}-${newSuffix}`
    }

    // ── Insert order ──────────────────────────────────────────────
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        order_code,
        customer_name:      customer_name.trim().slice(0, 100),
        customer_whatsapp:  customer_whatsapp.replace(/[^0-9+]/g, '').slice(0, 20),
        customer_country,
        notes:              notes?.slice(0, 500) || null,
        pickup_date:        pickup_date || null,
        address:            address?.trim().slice(0, 300) || null,
        total_price:        serverTotal,
        currency,
        location_id,
        status:             'pending',
        bukti_url,
        kitchen_id:         kitchen.id
      })
      .select('id, order_code, status, total_price, currency')
      .single()

    if (orderError) return NextResponse.json({ error: 'Gagal membuat pesanan' }, { status: 500, headers: NO_STORE })

    // ── Insert items ──────────────────────────────────────────────
    const orderItems = verifiedItems.map(item => ({ ...item, order_id: order.id }))
    const { error: itemsError } = await supabaseAdmin.from('order_items').insert(orderItems)
    if (itemsError) return NextResponse.json({ error: 'Gagal menyimpan item' }, { status: 500, headers: NO_STORE })

    return NextResponse.json(
      { success: true, order: { order_code: order.order_code, status: order.status } },
      { headers: NO_STORE }
    )
  } catch (err) {
    console.error('[POST /api/orders]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500, headers: NO_STORE })
  }
}

// GET hanya untuk admin — wajib terautentikasi
export async function GET() {
  try {
    const supabase = await createClient()

    // ── Wajib login ───────────────────────────────────────────────
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
    }

    let kitchen
    try {
      ;({ kitchen } = await getActiveKitchenAndLocation())
    } catch {
      return NextResponse.json({ error: 'Tidak ada kitchen yang aktif' }, { status: 400, headers: NO_STORE })
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('kitchen_id', kitchen.id)
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: 'Gagal memuat pesanan' }, { status: 500, headers: NO_STORE })
    return NextResponse.json({ orders: data }, { headers: NO_STORE })
  } catch (err) {
    console.error('[GET /api/orders]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500, headers: NO_STORE })
  }
}
// PATCH — update bukti_url setelah upload
export async function PATCH(request) {
  const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' }
  try {
    const supabaseAdmin = createAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    )
    const { order_code, bukti_url } = await request.json()
    if (!order_code || !bukti_url)
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400, headers: NO_STORE })
    const { data: existing, error: findError } = await supabaseAdmin
      .from('orders').select('id, status').eq('order_code', order_code).single()
    if (findError || !existing)
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404, headers: NO_STORE })
    if (existing.status !== 'pending')
      return NextResponse.json({ error: 'Pesanan tidak dapat diubah' }, { status: 400, headers: NO_STORE })
    const { error: updateError } = await supabaseAdmin
      .from('orders').update({ bukti_url }).eq('order_code', order_code)
    if (updateError)
      return NextResponse.json({ error: 'Gagal update bukti' }, { status: 500, headers: NO_STORE })
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err) {
    console.error('[PATCH /api/orders]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500, headers: NO_STORE })
  }
}