import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function GET(request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  const { data: locationData, error: locError } = await supabase
    .from('locations')
    .select('name, currency')
    .eq('is_active', true)
    .single()

  if (locError) {
    return NextResponse.json({ error: locError.message }, { status: 500 })
  }

  // Pakai 'name' bukan 'currency' — konsisten dengan admin
  const countryCode = locationData.name === 'Malaysia' ? 'MY' : 'ID'

  let query = supabase
    .from('menus')
    .select('*')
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