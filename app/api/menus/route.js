import { createClient } from '@/lib/supabase/server'
import { getActiveKitchenAndLocation } from '@/lib/getActiveKitchen'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function GET(request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  let kitchen, location
  try {
    ({ kitchen, location } = await getActiveKitchenAndLocation())
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }

  const countryCode = location.name === 'Malaysia' ? 'MY' : 'ID'

  let query = supabase
    .from('menus')
    .select('*')
    .eq('kitchen_id', kitchen.id)
    .contains('countries', [countryCode])
    .is('deleted_at', null)
    .order('created_at', { ascending: true })

  if (category && category !== 'semua') {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ menus: data })
}