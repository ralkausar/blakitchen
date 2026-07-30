import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

const MAX_SIZE_BYTES = 5 * 1024 * 1024  // 5 MB
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const ALLOWED_EXT  = ['jpg', 'jpeg', 'png', 'webp', 'gif']

// Magic bytes untuk validasi tipe file yang sesungguhnya
const MAGIC = {
  'image/jpeg': [[0xFF, 0xD8, 0xFF]],
  'image/png':  [[0x89, 0x50, 0x4E, 0x47]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]],  // RIFF....WEBP
  'image/gif':  [[0x47, 0x49, 0x46, 0x38]],
}

function checkMagic(buffer, mime) {
  const patterns = MAGIC[mime]
  if (!patterns) return false
  return patterns.some(pattern =>
    pattern.every((byte, i) => buffer[i] === byte)
  )
}

export async function POST(request) {
  const NO_STORE = { 'Cache-Control': 'private, no-store, max-age=0' }
  try {
    const supabase = createAdminClient()
    const formData = await request.formData()
    const file      = formData.get('file')
    const orderCode = formData.get('orderCode')

    if (!file)      return NextResponse.json({ error: 'File tidak ditemukan' },         { status: 400, headers: NO_STORE })
    if (!orderCode) return NextResponse.json({ error: 'Order code diperlukan' },        { status: 400, headers: NO_STORE })

    // Validasi order code format (cegah path traversal)
    if (!/^BLK-\d{8}-[A-Z0-9]{4,8}$/i.test(orderCode))
      return NextResponse.json({ error: 'Order code tidak valid' },                     { status: 400, headers: NO_STORE })

    // Validasi MIME type dari deklarasi file
    const declaredMime = file.type?.toLowerCase()
    if (!ALLOWED_MIME.includes(declaredMime))
      return NextResponse.json({ error: 'Tipe file tidak diizinkan. Gunakan JPG/PNG/WebP.' }, { status: 400, headers: NO_STORE })

    // Validasi ekstensi
    const ext = file.name?.split('.').pop()?.toLowerCase()
    if (!ext || !ALLOWED_EXT.includes(ext))
      return NextResponse.json({ error: 'Ekstensi file tidak diizinkan' },              { status: 400, headers: NO_STORE })

    // Baca bytes
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Validasi ukuran
    if (buffer.length > MAX_SIZE_BYTES)
      return NextResponse.json({ error: 'Ukuran file melebihi 5 MB' },                 { status: 400, headers: NO_STORE })

    if (buffer.length < 8)
      return NextResponse.json({ error: 'File terlalu kecil atau korup' },              { status: 400, headers: NO_STORE })

    // Validasi magic bytes (mencegah file SVG/HTML/polyglot yang direname jadi .jpg)
    if (!checkMagic(buffer, declaredMime))
      return NextResponse.json({ error: 'Isi file tidak sesuai tipe yang dideklarasikan' }, { status: 400, headers: NO_STORE })

    // Nama file aman: hanya orderCode + ekstensi yang sudah divalidasi
    const safeExt = ext === 'jpg' ? 'jpeg' : ext
    const filename = `${orderCode.toUpperCase()}-bukti.${safeExt}`

    const { error: uploadError } = await supabase.storage
      .from('bukti-pembayaran')
      .upload(filename, buffer, {
        contentType: declaredMime,
        upsert: true,
        cacheControl: '0'
      })

    if (uploadError)
      return NextResponse.json({ error: 'Gagal mengunggah file' }, { status: 500, headers: NO_STORE })

    const { data: urlData } = supabase.storage
      .from('bukti-pembayaran')
      .getPublicUrl(filename)

    return NextResponse.json({ url: urlData.publicUrl }, { headers: NO_STORE })
  } catch (err) {
    console.error('[POST /api/upload-bukti]', err)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500, headers: NO_STORE })
  }
}
