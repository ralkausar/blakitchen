import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    if (!code) return NextResponse.json({ error: 'Kode diperlukan' }, { status: 400 })

    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('order_code', code)
      .single()

    if (error || !data) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 })
    return NextResponse.json({ order: data })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
