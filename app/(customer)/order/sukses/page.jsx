'use client'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'

function SuksesContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const code = searchParams.get('code') || '-'
  const [location, setLocation] = useState(null)

  useEffect(() => {
    fetch('/api/locations')
      .then(r => r.json())
      .then(data => setLocation(data.location || null))
      .catch(() => setLocation(null))
  }, [])

  const waNumber = location?.whatsapp_number?.replace(/[^0-9]/g, '') || ''
  const waLink = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent('Halo admin, saya butuh bantuan terkait pesanan dengan kode ' + code)}`
    : '#'

  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ background: '#fff', borderRadius: '20px', padding: '48px 40px', maxWidth: '480px', width: '100%', textAlign: 'center', boxShadow: '0 4px 32px rgba(0,0,0,0.08)' }}>
        <div style={{ width: '72px', height: '72px', background: '#F0FDF4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: '36px' }}>✅</div>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1A1A1A', marginBottom: '8px' }}>Pesanan Diterima! 🎉</h1>
        <p style={{ color: '#6B7280', fontSize: '15px', marginBottom: '24px', lineHeight: '1.6' }}>Terima kasih! Kami akan segera memproses pesananmu.</p>

        <div style={{ background: '#FFF7ED', border: '2px dashed #F97316', borderRadius: '12px', padding: '16px 24px', marginBottom: '24px' }}>
          <p style={{ color: '#9CA3AF', fontSize: '13px', marginBottom: '4px' }}>Kode Pesanan</p>
          <p style={{ fontFamily: 'monospace', fontSize: '22px', fontWeight: '800', color: '#F97316', letterSpacing: '2px' }}>{code}</p>
        </div>

        <div style={{ color: '#555555', fontSize: '14px', marginBottom: '32px', lineHeight: '1.6', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p>
            Silakan <strong style={{ color: '#1A1A1A' }}>Simpan kode pesanan</strong> untuk memantau status pesanan anda pada menu{' '}
            <strong
              style={{ color: '#F97316', cursor: 'pointer' }}
              onClick={() => router.push('/cek-pesanan')}
            >
              Cek Pesanan
            </strong>.
          </p>

          <div style={{ width: '100%', height: '1px', background: '#E5E7EB', margin: '4px 0' }} />

          <p style={{ fontSize: '13px', color: '#6B7280' }}>
            Butuh bantuan terkait pemesanan? Cari tahu solusinya lewat{' '}
            <span
              onClick={() => router.push('/?openChat=true')}
              style={{ color: '#2563EB', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Asisten Blakitchen
            </span>{' '}
            kami pada halaman utama atau hubungi admin langsung via{' '}
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#16A34A', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Chat WhatsApp
            </a>.
          </p>
        </div>

        <button
          onClick={() => router.push('/menu')}
          style={{ width: '100%', padding: '14px', background: '#F97316', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}
        >
          Kembali ke Menu
        </button>
      </div>
    </div>
  )
}

export default function SuksesPage() {
  return <Suspense><SuksesContent /></Suspense>
}