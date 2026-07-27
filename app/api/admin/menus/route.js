import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getKitchenId } from '@/lib/supabase/getKitchenId'
import { NextResponse } from 'next/server'

// Helper: ambil kode negara lokasi aktif ('ID' atau 'MY')
async function getActiveCountryCode(adminClient, kitchenId) {
  const { data } = await adminClient
    .from('locations')
    .select('name')
    .eq('is_active', true)
    .eq('kitchen_id', kitchenId)
    .single()
  if (!data) return null
  return data.name === 'Malaysia' ? 'MY' : 'ID'
}

export async function GET(request) {
  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const admin = createAdminClient()
  let query = admin
    .from('menus')
    .select('*')
    .eq('kitchen_id', kitchenId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
  if (category && category !== 'semua') {
    query = query.eq('category', category)
  }
  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ menus: data })
}

export async function POST(request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let kitchenId
  try {
    kitchenId = await getKitchenId()
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 })
  }

  const body = await request.json()
  const { name, description, price_my, price_id, category, image_url, image_urls, is_available, countries } = body
  const admin = createAdminClient()

  let finalCountries = countries
  if (!finalCountries || finalCountries.length === 0) {
    const countryCode = await getActiveCountryCode(admin, kitchenId)
    finalCountries = countryCode ? [countryCode] : ['ID', 'MY']
  }

  const { data, error } = await admin.from('menus').insert({
    name, description,
    price_my: Number(price_my),
    price_id: Number(price_id),
    category,
    image_url: image_url || null,
    image_urls: image_urls || [],
    is_available: is_available ?? true,
    countries: finalCountries,
    kitchen_id: kitchenId,
  }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ menu: data })
}