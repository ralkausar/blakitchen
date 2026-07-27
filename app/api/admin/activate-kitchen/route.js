import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKitchenId } from '@/lib/supabase/getKitchenId'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function POST() {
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

  // Nonaktifkan semua kitchen lain
  const { error: deactivateError } = await admin
    .from('kitchens')
    .update({ is_active: false })
    .neq('id', kitchenId)

  if (deactivateError) {
    return NextResponse.json({ error: deactivateError.message }, { status: 500 })
  }

  // Aktifkan kitchen milik admin yang baru login
  const { data, error: activateError } = await admin
    .from('kitchens')
    .update({ is_active: true })
    .eq('id', kitchenId)
    .select()
    .single()

  if (activateError) {
    return NextResponse.json({ error: activateError.message }, { status: 500 })
  }

  return NextResponse.json({ kitchen: data })
}