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
  const { data, error } = await admin.from('locations')
    .select('*')
    .eq('kitchen_id', kitchenId)
    .order('name')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ locations: data })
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

  const { id, payment_info, whatsapp_number, pickup_info } = await request.json()
  if (!id) return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 })
  const admin = createAdminClient()
  const { data, error } = await admin.from('locations')
    .update({ payment_info, whatsapp_number, pickup_info, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('kitchen_id', kitchenId)
    .select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ location: data })
}