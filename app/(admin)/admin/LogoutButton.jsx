'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LogoutButton() {
  const router = useRouter()

  const handleLogout = async () => {
    // Nonaktifkan kitchen ini DULU, selagi masih login
    await fetch('/api/admin/deactivate-kitchen', { method: 'POST' })

    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      style={{ padding: '8px 16px', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: '8px', fontSize: '13px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}
    >
      Keluar
    </button>
  )
}