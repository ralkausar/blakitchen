'use client'

import { useState, useEffect } from 'react'
import useCartStore from '@/store/cartStore'

export default function HomePage() {
  const [location, setLocation] = useState(null)
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const addItem = useCartStore((state) => state.addItem)
  const items = useCartStore((state) => state.items)
  const [added, setAdded] = useState({})

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    try {
      const [locRes, menuRes] = await Promise.all([
        fetch('/api/locations'),
        fetch('/api/menus')
      ])
      const locData = await locRes.json()
      const menuData = await menuRes.json()
      if (locData.location) setLocation(locData.location)
      if (menuData.menus) setMenus(menuData.menus)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function formatPrice(menu) {
    if (!location) return ''
    if (location.currency === 'RM') return `RM ${parseFloat(menu.price_my).toFixed(2)}`
    return `Rp ${parseInt(menu.price_id).toLocaleString('id-ID')}`
  }

  function isHabis(menu) { return menu.is_available === false }

  function getQty(menuId) {
    const found = items.find((i) => i.id === menuId)
    return found ? found.qty : 0
  }

  function handleAdd(menu) {
    if (isHabis(menu)) return
    addItem({
      id: menu.id, name: menu.name,
      image_url: menu.image_url, description: menu.description,
      price_rm: menu.price_my, price_rp: menu.price_id,
    })
    setAdded((prev) => ({ ...prev, [menu.id]: true }))
    setTimeout(() => setAdded((prev) => ({ ...prev, [menu.id]: false })), 1000)
  }

  const previewMenus = menus.slice(0, 5)

  return (
    <div style={{ backgroundColor: '#FFFBF5', minHeight: '100vh' }}>

      {/* Location Banner */}
      {location && (
        <div style={{ backgroundColor: '#F97316', padding: '8px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.8)' }} />
          <span style={{ color: '#fff', fontSize: '12px', fontWeight: '600' }}>
            {location.name === 'Malaysia' ? '🇲🇾' : '🇮🇩'} {location.name} · Pre-order {location.pre_order_schedule || 'Aktif'}
          </span>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', marginLeft: 'auto' }}>{location.currency}</span>
        </div>
      )}

      {/* Hero Section */}
      <div style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #7C3AED 50%, #F97316 100%)', padding: isMobile ? '40px 24px' : '60px 48px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '500px' }}>
          <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '11px', fontWeight: '700', padding: '5px 14px', borderRadius: '20px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.2)', letterSpacing: '0.08em' }}>
            ✨ PRE-ORDER DIBUKA
          </div>
          <h1 style={{ fontSize: isMobile ? '28px' : '40px', fontWeight: '700', color: '#fff', lineHeight: '1.2', marginBottom: '12px' }}>
            Masakan rumah,<br />
            <span style={{ color: '#FCD34D' }}>rasa istimewa</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.7', marginBottom: '24px' }}>
            {location ? `Pre-order khusus warga ${location.name === 'Malaysia' ? 'Kuala Lumpur' : 'Jabodetabek'}` : 'Pre-order masakan rumahan khas Indonesia'}
          </p>
          <a href="/menu" style={{ backgroundColor: '#F97316', color: '#fff', padding: '12px 28px', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textDecoration: 'none', display: 'inline-block' }}>
            Lihat Menu →
          </a>
        </div>
        {!isMobile && (
          <div style={{ position: 'absolute', right: '48px', top: '50%', transform: 'translateY(-50%)', fontSize: '120px', opacity: '0.2' }}>🍱</div>
        )}
      </div>

      {/* Menu Preview Section */}
      <div style={{ padding: isMobile ? '32px 16px' : '40px 48px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1a1a1a' }}>Menu Tersedia</h2>
          <a href="/menu" style={{ fontSize: '13px', color: '#F97316', fontWeight: '600', textDecoration: 'none' }}>Lihat Semua →</a>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', fontSize: '14px' }}>Memuat menu...</div>
        ) : menus.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', fontSize: '14px' }}>Belum ada menu tersedia.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: isMobile ? '14px' : '20px' }}>
            {previewMenus.map(menu => {
              const qty = getQty(menu.id)
              const isAdded = added[menu.id]
              const habis = isHabis(menu)
              return (
                <div key={menu.id} style={{ display: 'flex', flexDirection: 'column', opacity: habis ? 0.6 : 1 }}>
                  <a href={'/menu/' + menu.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ width: '100%', aspectRatio: '1', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#f3f4f6', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                      {menu.image_url ? (
                        <img src={menu.image_url} alt={menu.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '32px' }}>🍱</span>
                      )}
                      {habis && (
                        <div style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '999px', fontSize: '11px', fontWeight: '700', padding: '3px 10px' }}>Habis</div>
                      )}
                      {!habis && qty > 0 && (
                        <div style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#F97316', color: '#fff', borderRadius: '999px', fontSize: '11px', fontWeight: '800', padding: '2px 8px' }}>{qty}</div>
                      )}
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: '600', color: '#1a1a1a', textAlign: 'center', margin: '0 0 4px', lineHeight: '1.4' }}>{menu.name}</p>
                  </a>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#F97316', textAlign: 'center', margin: '0 0 8px' }}>{formatPrice(menu)}</p>
                  <button onClick={() => handleAdd(menu)} disabled={habis} style={{ width: '100%', padding: '8px', backgroundColor: habis ? '#e5e7eb' : (isAdded ? '#22C55E' : '#F97316'), color: habis ? '#9ca3af' : '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '700', cursor: habis ? 'not-allowed' : 'pointer' }}>
                    {habis ? 'Habis' : (isAdded ? '✓ Ditambahkan!' : '+ Tambah')}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <a href="/menu" style={{ backgroundColor: '#F97316', color: '#fff', padding: '12px 32px', borderRadius: '12px', fontSize: '14px', fontWeight: '700', textDecoration: 'none', display: 'inline-block' }}>
            Lihat Semua Menu →
          </a>
        </div>
      </div>

      {/* Testimoni */}
      <div style={{ backgroundColor: '#f9fafb', padding: isMobile ? '32px 16px' : '48px', marginTop: '24px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1a1a1a', marginBottom: '24px', textAlign: 'center' }}>Testimoni</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: '16px', maxWidth: '1200px', margin: '0 auto' }}>
          {[
            { text: '"Cirengnya enak banget, crispy di luar lembut di dalam!"', name: 'Andi S.' },
            { text: '"Mie ayamnya mantap, porsi besar dan harga terjangkau."', name: 'Rina W.' },
            { text: '"Ceker merconnya juara! Pedasnya pas banget."', name: 'Budi P.' },
            { text: '"Nasi kuningnya enak, lengkap lauknya. Recommended!"', name: 'Sari N.' },
          ].map((t, i) => (
            <div key={i} style={{ backgroundColor: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <div style={{ color: '#F97316', fontSize: '16px', marginBottom: '8px' }}>⭐⭐⭐⭐⭐</div>
              <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.6', marginBottom: '12px' }}>{t.text}</p>
              <p style={{ fontSize: '12px', fontWeight: '700', color: '#F97316' }}>— {t.name}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
