import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function PUT(request, { params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await request.json()
  const { name, description, price_my, price_id, category, image_url, image_urls, is_available, countries } = body
  const admin = createAdminClient()
  const { data, error } = await admin.from('menus')
    .update({
      name, description,
      price_my: Number(price_my),
      price_id: Number(price_id),
      category,
      image_url: image_url || null,
      image_urls: image_urls || [],
      is_available,
      countries: countries || ['ID', 'MY'],
      updated_at: new Date().toISOString()
    })
    .eq('id', id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ menu: data })
}

export async function DELETE(request, { params }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const admin = createAdminClient()
  // SOFT DELETE — isi deleted_at, bukan hapus permanen
  const { error } = await admin.from('menus')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}