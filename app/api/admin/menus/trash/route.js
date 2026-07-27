import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKitchenId } from '@/lib/supabase/getKitchenId'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

// GET — ambil semua menu yang ada di trash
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
  const { data, error } = await admin
    .from('menus')
    .select('*')
    .eq('kitchen_id', kitchenId)
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ menus: data })
}

// PATCH — restore menu dari trash
export async function PATCH(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const { id } = await request.json()
  const admin = createAdminClient()
  const { error } = await admin
    .from('menus')
    .update({ deleted_at: null })
    .eq('id', id)
    .eq('kitchen_id', kitchenId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

// DELETE — hapus permanen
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

  const { id } = await request.json()
  const admin = createAdminClient()
  const { error } = await admin
    .from('menus')
    .delete()
    .eq('id', id)
    .eq('kitchen_id', kitchenId)
    .not('deleted_at', 'is', null) // safety: hanya hapus yang memang di trash
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}