import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LocationToggle from './LocationToggle'

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const [
    { count: menuCount },
    { count: orderTotal },
    { count: orderPending },
    { count: orderVerified },
  ] = await Promise.all([
    supabase.from('menus').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'verified'),
  ])

  const stats = [
    { label: 'Total Menu', value: menuCount ?? 0, icon: '🍽️', color: '#F97316', bg: '#FFF7ED' },
    { label: 'Total Pesanan', value: orderTotal ?? 0, icon: '📋', color: '#3B82F6', bg: '#EFF6FF' },
    { label: 'Menunggu Verifikasi', value: orderPending ?? 0, icon: '⏳', color: '#EAB308', bg: '#FEFCE8' },
    { label: 'Sudah Diverifikasi', value: orderVerified ?? 0, icon: '✅', color: '#10B981', bg: '#ECFDF5' },
  ]

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#1A1A1A' }}>Dashboard</h1>
        <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '4px' }}>Selamat datang, {user.email}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '28px' }}>
        {stats.map((s) => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: '16px', padding: '20px',
            boxShadow: '0 1px 8px rgba(0,0,0,0.05)',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '10px',
              background: s.bg, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '20px', marginBottom: '12px',
            }}>{s.icon}</div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <LocationToggle />
    </div>
  )
}
