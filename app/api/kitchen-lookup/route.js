import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('slug')?.trim().toLowerCase()

  if (!slug) {
    return NextResponse.json({ error: 'Kode akses wajib diisi' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .from('kitchens')
    .select('id, name, slug')
    .eq('slug', slug)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Kode akses tidak ditemukan' }, { status: 404 })
  }

  return NextResponse.json({ kitchen: data })
}