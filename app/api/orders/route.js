import { createClient } from '@/lib/supabase/server'
import { getActiveKitchenAndLocation } from '@/lib/getActiveKitchen'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const supabase = await createClient()
    const body = await request.json()
    const {
      order_code, customer_name, customer_whatsapp,
      customer_country, notes, pickup_date, address, total_price, currency,
      location_id, status, items, bukti_url
    } = body

    let kitchen
    try {
      ({ kitchen } = await getActiveKitchenAndLocation())
    } catch (err) {
      return NextResponse.json({ error: 'Tidak ada kitchen yang aktif saat ini' }, { status: 400 })
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_code, customer_name, customer_whatsapp,
        customer_country, notes, pickup_date: pickup_date || null, address: address || null, total_price, currency,
        location_id, status: status || 'pending', bukti_url,
        kitchen_id: kitchen.id
      })
      .select()
      .single()
    if (orderError) return NextResponse.json({ error: orderError.message }, { status: 500 })

    if (items && items.length > 0) {
      const orderItems = items.map(item => ({
        order_id: order.id,
        menu_id: item.menu_id,
        menu_name: item.menu_name,
        qty: item.qty,
        price: item.price,
        note: item.note || null
      }))
      const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
      if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 })
    }
    return NextResponse.json({ success: true, order })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function GET() {
  try {
    let kitchen
    try {
      ({ kitchen } = await getActiveKitchenAndLocation())
    } catch (err) {
      return NextResponse.json({ error: 'Tidak ada kitchen yang aktif saat ini' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('kitchen_id', kitchen.id)
      .order('created_at', { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ orders: data })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}