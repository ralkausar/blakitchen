'use client'

import { useState, useEffect } from 'react'

export default function HomePage() {
  const [location, setLocation] = useState(null)
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('semua')

  const categories = [
    { value: 'semua', label: 'Semua' },
    { value: 'makanan_ringan', label: 'Makanan Ringan' },
    { value: 'makanan_berat', label: 'Makanan Berat' },
    { value: 'minuman', label: 'Minuman' },
  ]

  useEffect(() => {
    fetchData()
  }, [])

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
    if (location.currency === 'RM') {
      return `RM ${parseFloat(menu.price_my).toFixed(2)}`
    }
    return `Rp ${parseInt(menu.price_id).toLocaleString('id-ID')}`
  }

  const filteredMenus = activeCategory === 'semua'
    ? menus
    : menus.filter(m => m.category === activeCategory)

  return (
    <div style={{ backgroundColor: '#FFFBF5', minHeight: '100vh' }}>

      {/* Location Banner */}
      {location && (
        <div style={{
          backgroundColor: '#F97316',
          padding: '8px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            width: '8px', height: '8px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.8)'
          }} />
          <span style={{ color: '#fff', fontSize: '12px', fontWeight: '600' }}>
            {location.name === 'Malaysia' ? '🇲🇾' : '🇮🇩'} {location.name} · Pre-order {location.pre_order_schedule || 'Aktif'}
          </span>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', marginLeft: 'auto' }}>
            {location.currency}
          </span>
        </div>
      )}

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #7C3AED 50%, #F97316 100%)',
        padding: '60px 48px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '500px' }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(255,255,255,0.15)',
            color: '#fff',
            fontSize: '11px',
            fontWeight: '700',
            padding: '5px 14px',
            borderRadius: '20px',
            marginBottom: '16px',
            border: '1px solid rgba(255,255,255,0.2)',
            letterSpacing: '0.08em'
          }}>
            ✨ PRE-ORDER DIBUKA
          </div>
          <h1 style={{
            fontFamily: 'var(--font-lora)',
            fontSize: '40px',
            fontWeight: '700',
            color: '#fff',
            lineHeight: '1.2',
            marginBottom: '12px'
          }}>
            Masakan rumah,<br />
            <span style={{ color: '#FCD34D' }}>rasa istimewa</span>
          </h1>
          <p style={{
            fontSize: '14px',
            color: 'rgba(255,255,255,0.8)',
            lineHeight: '1.7',
            marginBottom: '24px'
          }}>
            {location
              ? `Pre-order khusus warga ${location.name === 'Malaysia' ? 'Kuala Lumpur' : 'Jabodetabek'}`
              : 'Pre-order masakan rumahan khas Indonesia'}
          </p>
          <a href="/menu" style={{
            backgroundColor: '#F97316',
            color: '#fff',
            padding: '12px 28px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '700',
            textDecoration: 'none',
            display: 'inline-block'
          }}>
            Lihat Menu →
          </a>
        </div>
        <div style={{
          position: 'absolute',
          right: '48px',
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: '120px',
          opacity: '0.2'
        }}>
          🍱
        </div>
      </div>

      {/* Menu Section */}
      <div id="menu" style={{ padding: '40px 48px', maxWidth: '1200px', margin: '0 auto' }}>

        {/* Section header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1a1a1a' }}>
            Menu Tersedia
          </h2>

          {/* Category filter */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value)}
                style={{
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  border: 'none',
                  backgroundColor: activeCategory === cat.value ? '#F97316' : '#fff',
                  color: activeCategory === cat.value ? '#fff' : '#6b7280',
                  outline: activeCategory === cat.value ? 'none' : '1px solid #e5e7eb',
                  transition: 'all 0.15s'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
            Memuat menu...
          </div>
        ) : filteredMenus.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
            Tidak ada menu tersedia saat ini.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '16px'
          }}>
            {filteredMenus.map(menu => (
              <div key={menu.id} style={{
                backgroundColor: '#fff',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid #f3f4f6',
                transition: 'transform 0.15s',
              }}>
                {/* Menu image */}
                <div style={{
                  height: '140px',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  {menu.image_url ? (
                    <img
                      src={menu.image_url}
                      alt={menu.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ fontSize: '48px' }}>🍱</span>
                  )}
                  {!menu.is_available && (
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      backgroundColor: '#fee2e2',
                      color: '#ef4444',
                      fontSize: '10px',
                      fontWeight: '700',
                      padding: '3px 8px',
                      borderRadius: '8px'
                    }}>
                      Habis
                    </div>
                  )}
                </div>

                {/* Menu info */}
                <div style={{ padding: '14px' }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: '#1a1a1a',
                    marginBottom: '4px'
                  }}>
                    {menu.name}
                  </div>
                  {menu.description && (
                    <div style={{
                      fontSize: '12px',
                      color: '#9ca3af',
                      marginBottom: '12px',
                      lineHeight: '1.4',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {menu.description}
                    </div>
                  )}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{
                      fontSize: '16px',
                      fontWeight: '800',
                      color: menu.is_available ? '#F97316' : '#9ca3af'
                    }}>
                      {formatPrice(menu)}
                    </span>
                    {menu.is_available && (
                      <button style={{
                        backgroundColor: '#F97316',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '7px 14px',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}>
                        + Tambah
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}