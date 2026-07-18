'use client'
import { useState, useEffect } from 'react'

export default function CaraOrderPage() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const [location, setLocation] = useState(null)

  useEffect(() => {
    fetch('/api/locations').then(r => r.json()).then(data => {
      if (data.location) setLocation(data.location)
    }).catch(() => {})
  }, [])

  const country = location?.name || 'Indonesia'

  const steps = [
    { number: 1, icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, title: 'Pilih Menu', desc: 'Jelajahi katalog menu kami dan tambahkan item yang kamu inginkan ke keranjang. Harga otomatis sesuai lokasimu (RM untuk Malaysia, Rp untuk Indonesia).', isLast: false },
    { number: 2, icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 3v4M16 3v4M3 9h18M8 13h4M8 17h2"/></svg>, title: 'Isi Formulir Pemesanan', desc: 'Isi nama lengkap, nomor WhatsApp, pilih tanggal dan estimasi waktu pengambilan, serta metode pickup (ambil sendiri atau lewat runner/jasa titip).', isLast: false },
    { number: 3, icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h.01M17 14h.01M20 14h.01M14 17h.01M17 17h.01M20 17h.01M14 20h.01M17 20h.01M20 20h.01"/></svg>, title: 'Dapatkan Kode Pesanan', desc: 'Setelah submit, kamu akan mendapat kode pesanan unik format BLK-YYYYMMDD-XXXX. Simpan kode ini untuk melacak status pesananmu.', isLast: false },
    { number: 4, icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>, title: 'Lakukan Pembayaran', desc: 'Selsaikan pembayaransesuai total pesanan ke rekening bank yang tertera. Info rekening otomatis sesuai lokasi aktif (Maybank untuk MY / BCA untuk ID).', isLast: false },
    { number: 5, icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>, title: 'Upload Bukti pembayaran', desc: 'Upload foto atau screenshot bukti pembayaran di halaman konfirmasi pesanan, atau kirim via WhatsApp admin. Sertakan kode pesananmu.', isLast: false },
    { number: 6, icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>, title: 'Pesanan Siap Diambil!', desc: 'Admin akan verifikasi pembayaranmu dan memproses pesanan. Kamu akan mendapat konfirmasi via WhatsApp ketika pesanan siap diambil.', isLast: true },
  ]

  const Card = ({ step, showArrow }) => (
    <div style={{ position: 'relative', backgroundColor: '#fff', borderRadius: '16px', padding: '28px 24px', border: '1px solid #f3f4f6', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
      {showArrow && (
        <div style={{ display: isMobile ? 'none' : 'flex', position: 'absolute', right: '-16px', top: '28px', width: '32px', height: '32px', background: '#F97316', borderRadius: '50%', alignItems: 'center', justifyContent: 'center', zIndex: 2, boxShadow: '0 2px 8px rgba(249,115,22,0.4)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </div>
      )}
      <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: step.isLast ? '#dcfce7' : '#fff7ed', border: `2px solid ${step.isLast ? '#22C55E' : '#fed7aa'}`, color: step.isLast ? '#22C55E' : '#F97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '15px', marginBottom: '20px' }}>
        {step.number}
      </div>
      <div style={{ marginBottom: '16px' }}>{step.icon}</div>
      <div style={{ fontWeight: '700', fontSize: '17px', color: step.isLast ? '#22C55E' : '#1a1a1a', marginBottom: '10px', lineHeight: '1.3' }}>{step.title}</div>
      <div style={{ fontSize: '13px', color: '#9ca3af', lineHeight: '1.7' }}>{step.desc}</div>
    </div>
  )

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh' }}>

      {/* HERO - foto terang, teks hitam, rounded, margin */}
      <div style={{ padding: '0 48px', marginTop: '8px' }}>
        <div style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden', minHeight: '380px', display: 'flex', alignItems: 'center' }}>
          <img src="/hero-cara-order.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.15)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.4)' }} />
          <div style={{ position: 'relative', zIndex: 1, padding: '48px', maxWidth: '560px' }}>
            <p style={{ fontSize: '15px', color: '#374151', margin: '0 0 8px 0' }}>Halo , warga {country}</p>
            <h1 style={{ fontSize: '42px', fontWeight: '800', color: '#1a1a1a', margin: '0 0 14px 0', lineHeight: '1.15' }}>Cara Memesan di Blakitchen</h1>
            <p style={{ fontSize: '15px', color: '#374151', margin: 0, lineHeight: '1.6' }}>Pesan makanan favoritmu dalam 6 langkah mudah. Tidak perlu buat akun — cukup isi Formulir Pesanan dan Lakukan Pembayaran!</p>
          </div>
        </div>
      </div>

      {/* STEPS */}
      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '64px 48px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: '52px' }}>
          <p style={{ fontSize: '12px', letterSpacing: '0.2em', color: '#9ca3af', textTransform: 'uppercase', margin: '0 0 12px 0', fontWeight: '600' }}>LANGKAH-LANGKAH</p>
          <h2 style={{ fontSize: '36px', fontWeight: '800', color: '#1a1a1a', margin: '0 0 12px 0' }}>Semudah 1-2-3</h2>
          <p style={{ fontSize: '15px', color: '#6b7280', margin: 0 }}>Ikuti langkah berikut untuk menyelesaikan pesanan kamu</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '16px' : '28px', marginBottom: isMobile ? '16px' : '28px' }}>
          {steps.slice(0, 3).map((step, i) => <Card key={step.number} step={step} showArrow={i < 2} />)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '16px' : '28px' }}>
          {steps.slice(3, 6).map((step, i) => <Card key={step.number} step={step} showArrow={i < 2} />)}
        </div>
      </div>
    </div>
  )
}
