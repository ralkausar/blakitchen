import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
export const dynamic = 'force-dynamic'

export async function POST(request) {
  const { name, slug, email, password } = await request.json()

  if (!name || !slug || !email || !password) {
    return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 })
  }

  if (password.length < 6) {
    return NextResponse.json({ error: 'Password minimal 6 karakter' }, { status: 400 })
  }

  // Validasi slug: huruf kecil, angka, strip saja
  const slugRegex = /^[a-z0-9-]+$/
  if (!slugRegex.test(slug)) {
    return NextResponse.json({ error: 'Kode akses hanya boleh huruf kecil, angka, dan strip (-)' }, { status: 400 })
  }

  const admin = createAdminClient()

  // Cek slug sudah dipakai atau belum
  const { data: existing } = await admin
    .from('kitchens')
    .select('id')
    .eq('slug', slug)
    .single()

  if (existing) {
    return NextResponse.json({ error: 'Kode akses sudah dipakai, pilih yang lain' }, { status: 400 })
  }

  // Buat akun Supabase Auth
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 500 })
  }

  // Insert kitchen baru
  const { error: kitchenError } = await admin
    .from('kitchens')
    .insert({ name, slug, is_active: false })

  if (kitchenError) {
    // Rollback: hapus user yang baru dibuat
    await admin.auth.admin.deleteUser(authData.user.id)
    return NextResponse.json({ error: kitchenError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}