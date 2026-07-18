import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function POST(request) {
  try {
    const supabase = createAdminClient()
    const formData = await request.formData()
    const file = formData.get('file')
    const orderCode = formData.get('orderCode')
    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const ext = file.name.split('.').pop()
    const filename = orderCode + '-bukti.' + ext
    const { error } = await supabase.storage
      .from('bukti-pembayaran')
      .upload(filename, buffer, { contentType: file.type, upsert: true })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    const { data: urlData } = supabase.storage
      .from('bukti-pembayaran')
      .getPublicUrl(filename)
    return NextResponse.json({ url: urlData.publicUrl })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
