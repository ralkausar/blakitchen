import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKitchenId } from '@/lib/supabase/getKitchenId'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const adminClient = createAdminClient()
  const { data, error } = await adminClient
    .from('locations')
    .select('*')
    .eq('kitchen_id', kitchenId)
    .order('name', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ locations: data })
}

export async function POST(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const { id } = await request.json()

  if (!id) {
    return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 })
  }

  const adminClient = createAdminClient()

  // Hanya nonaktifkan lokasi milik kitchen yang sama — bukan lokasi kitchen lain
  const { error: deactivateError } = await adminClient
    .from('locations')
    .update({ is_active: false })
    .eq('kitchen_id', kitchenId)
    .neq('id', id)

  if (deactivateError) {
    return NextResponse.json({ error: deactivateError.message }, { status: 500 })
  }

  const { data, error: activateError } = await adminClient
    .from('locations')
    .update({ is_active: true })
    .eq('id', id)
    .eq('kitchen_id', kitchenId)
    .select()
    .single()

  if (activateError) {
    return NextResponse.json({ error: activateError.message }, { status: 500 })
  }

  return NextResponse.json({ location: data })
}