import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKitchenId } from '@/lib/supabase/getKitchenId'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const admin = createAdminClient()
  const { data, error } = await admin.from('orders')
    .select('*, order_items(*)')
    .eq('kitchen_id', kitchenId)
    .order('created_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ orders: data })
}

export async function PUT(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const { id, status } = await request.json()
  const validStatus = ['pending', 'verified', 'processing', 'ready', 'completed', 'cancelled']
  if (!validStatus.includes(status)) return NextResponse.json({ error: 'Status tidak valid' }, { status: 400 })
  const admin = createAdminClient()
  const { data, error } = await admin.from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('kitchen_id', kitchenId)
    .select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ order: data })
}

export async function DELETE(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 })

  const admin = createAdminClient()

  // Pastikan order ini memang milik kitchen yang sedang login sebelum dihapus
  const { data: orderCheck } = await admin
    .from('orders')
    .select('id')
    .eq('id', id)
    .eq('kitchen_id', kitchenId)
    .single()

  if (!orderCheck) {
    return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 })
  }

  await admin.from('order_items').delete().eq('order_id', id)

  const { error } = await admin.from('orders').delete().eq('id', id).eq('kitchen_id', kitchenId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}