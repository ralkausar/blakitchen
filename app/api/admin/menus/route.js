import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

// Helper: ambil kode negara lokasi aktif ('ID' atau 'MY')
async function getActiveCountryCode(adminClient) {
  const { data } = await adminClient
    .from('locations')
    .select('name')
    .eq('is_active', true)
    .single()
  if (!data) return null
  // nama lokasi di DB: 'Indonesia' → 'ID', 'Malaysia' → 'MY'
  return data.name === 'Malaysia' ? 'MY' : 'ID'
}

export async function GET(request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  const admin = createAdminClient()

  let query = admin
    .from('menus')
    .select('*')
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

  const body = await request.json()
  const { name, description, price_my, price_id, category, image_url, image_urls, is_available, countries } = body

  const admin = createAdminClient()

  // Kalau frontend kirim countries, pakai itu. Kalau tidak, auto-tag ke lokasi aktif
  let finalCountries = countries
  if (!finalCountries || finalCountries.length === 0) {
    const countryCode = await getActiveCountryCode(admin)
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
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ menu: data })
}