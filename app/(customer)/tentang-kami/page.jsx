'use client'
import { useEffect, useState } from 'react'

export default function TentangKamiPage() {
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

  const stats = [
    { number: '2+', label: 'Tahun beroperasi' },
    { number: '2', label: 'Negara layanan' },
    { number: '100+', label: 'Pelanggan setia' },
    { number: '10+', label: 'Varian menu' },
  ]

  const values = [
    { icon: '❤️', title: 'Dimasak dengan Cinta', desc: 'Setiap menu dibuat dengan resep autentik dan bahan-bahan segar pilihan, layaknya masakan ibu di rumah.', color: '#fef2f2' },
    { icon: '🌿', title: 'Bahan Berkualitas', desc: 'Kami hanya menggunakan bahan-bahan segar dan berkualitas. Tidak ada MSG berlebih, tidak ada pengawet.', color: '#f0fdf4' },
    { icon: '⏰', title: 'Tepat Waktu', desc: 'Sistem pre-order kami memastikan makananmu selalu segar dan siap tepat sesuai jadwal yang disepakati.', color: '#eff6ff' },
    { icon: '🏛️', title: 'Dua Negara, Satu Rasa', desc: 'Hadir di Malaysia dan Indonesia untuk memastikan komunitas di mana pun bisa menikmati masakan kami.', color: '#fef2f2' },
    { icon: '👥', title: 'Komunitas Pertama', desc: 'Blakitchen bukan sekadar bisnis — kami adalah bagian dari komunitas diaspora Indonesia yang saling mendukung.', color: '#f0fdf4' },
    { icon: '💬', title: 'Layanan Personal', desc: 'Setiap pesanan ditangani langsung dan personal. Ada pertanyaan? Chat kami di WhatsApp kapan saja.', color: '#eff6ff' },
  ]

  const locations = [
    { flag: '🇲🇾', country: 'Malaysia', city: 'Kuala Lumpur & sekitarnya', currency: 'Ringgit Malaysia (RM)', bank: 'Maybank 1234-5678-9012 a.n. Blakitchen MY', pickup: 'Lokasi pickup dikonfirmasi via WhatsApp setelah pesanan masuk', runner: 'Tersedia jasa titip/runner untuk wilayah KL' },
    { flag: '🇮🇩', country: 'Indonesia', city: 'Jabodetabek', currency: 'Rupiah (Rp)', bank: 'BCA 1234567890 a.n. Blakitchen ID', pickup: 'Lokasi pickup dikonfirmasi via WhatsApp setelah pesanan masuk', runner: 'Tersedia jasa titip/runner untuk wilayah Jabodetabek' },
  ]

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh' }}>

      {/* HERO */}
      <div style={{ position: 'relative', padding: '80px 48px', overflow: 'hidden' }}>
        <img src="/hero-cara-order.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '1080px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '24px' : '48px', alignItems: 'center', marginBottom: isMobile ? '24px' : '48px' }}>
            <h1 style={{ fontSize: '42px', fontWeight: '700', color: '#fff', lineHeight: '1.2', fontStyle: 'italic' }}>Masakan rumah yang terasa seperti pulang</h1>
            <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.8' }}>Blakitchen adalah bisnis kuliner rumahan yang menghadirkan cita rasa masakan Indonesia autentik untuk komunitas diaspora di Malaysia dan warga Indonesia di Jabodetabek.</p>
          </div>
          <div style={{ display: 'flex', gap: '48px', justifyContent: 'center' }}>
            {stats.map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: '800', color: '#F97316', marginBottom: '4px' }}>{s.number}</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* STORY */}
      <div style={{ position: 'relative', padding: '80px 48px', overflow: 'hidden' }}>
        <img src="/hero-cara-order.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center bottom' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '1080px', margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '24px' : '48px', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '36px', fontWeight: '700', color: '#fff', lineHeight: '1.3', fontStyle: 'italic', marginBottom: '24px' }}>Dari dapur rumah, untuk hati yang rindu kampung halaman</h2>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)', lineHeight: '1.8', marginBottom: '20px' }}>Blakitchen lahir dari rasa rindu dan kecintaan pada masakan rumahan Indonesia. Berawal dari dapur kecil di Kuala Lumpur, kami mulai melayani komunitas Indonesia yang merindukan cita rasa autentik dari tanah air.</p>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)', lineHeight: '1.8' }}>Dengan semangat berbagi, kami meracik berbagai masakan khas Indonesia — dari cireng crispy, ceker pedas, mie ayam spesial, hingga nasi kuning komplit — menggunakan bahan-bahan pilihan dan bumbu yang disiapkan dengan sepenuh hati.</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img src="/logo.png" alt="Blakitchen" style={{ width: '280px', filter: 'brightness(0) invert(1)', opacity: 0.9 }} />
          </div>
        </div>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '600px', margin: '48px auto 0', textAlign: 'center' }}>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.8', fontStyle: 'italic' }}>"Kami percaya bahwa makanan bukan sekadar mengisi perut, tapi juga mengobati rasa rindu dan menyatukan komunitas yang jauh dari rumah."</p>
        </div>
      </div>

      {/* VALUES */}
      <div style={{ padding: '80px 48px', backgroundColor: '#fff' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#111827', textAlign: 'center', marginBottom: '48px' }}>Yang Membuat Kami Berbeda</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? '14px' : '20px' }}>
            {values.map((v, i) => (
              <div key={i} style={{ backgroundColor: v.color, borderRadius: '16px', padding: '32px 24px', textAlign: 'center' }}>
                <div style={{ fontSize: '32px', marginBottom: '16px' }}>{v.icon}</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>{v.title}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: '1.7' }}>{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LOKASI */}
      <div style={{ padding: '0 48px 80px', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto', paddingTop: '64px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '16px' : '24px' }}>
            {locations.map((loc, i) => (
              <div key={i} style={{ backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #f3f4f6' }}>
                <div style={{ height: '4px', backgroundColor: '#F97316' }} />
                <div style={{ padding: '32px' }}>
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>{loc.flag}</div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#111827', marginBottom: '4px' }}>{loc.country}</div>
                  <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '24px' }}>{loc.city}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {[['Mata uang', loc.currency], ['Rekening', loc.bank], ['Pickup', loc.pickup], ['Runner', loc.runner]].map(([label, val], j) => (
                      <div key={j} style={{ display: 'flex', gap: '16px' }}>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151', minWidth: '90px' }}>{label}</span>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '24px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#22C55E' }}>Aktif sesuai jadwal</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}