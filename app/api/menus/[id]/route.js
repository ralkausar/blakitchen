import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// UUID v4 pattern
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function GET(request, { params }) {
  const { id } = await params

  // ── Validasi format UUID sebelum query ke DB ──────────────────
  if (!id || !UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'Menu tidak ditemukan' }, { status: 404 })
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('menus')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Menu tidak ditemukan' }, { status: 404 })
  }

  return NextResponse.json({ menu: data })
}
