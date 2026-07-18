'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import ChatWidget from '@/components/customer/ChatWidget'
import Navbar from '@/components/customer/Navbar'
import { useTranslation } from '@/lib/translations'

export default function HomePage() {
  const [location, setLocation] = useState(null)
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('semua')
  const [search, setSearch] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const t = useTranslation(location)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const categories = [
    { value: 'semua', label: 'Semua' },
    { value: 'makanan_ringan', label: 'Makanan Ringan' },
    { value: 'makanan_berat', label: 'Makanan Berat' },
    { value: 'minuman', label: 'Minuman' },
  ]

  const testimoni = [
    { nama: 'Andi S.', pesan: 'Cirengnya enak banget, crispy di luar lembut di dalam!', bintang: 5 },
    { nama: 'Rina W.', pesan: 'Mie ayamnya mantap, porsi besar dan harga terjangkau.', bintang: 5 },
    { nama: 'Budi P.', pesan: 'Ceker merconnya juara! Pedasnya pas banget.', bintang: 5 },
    { nama: 'Sari N.', pesan: 'Nasi kuningnya enak, lengkap lauknya. Recommended!', bintang: 5 },
  ]

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    try {
      const [locRes, menuRes] = await Promise.all([
        fetch('/api/locations', { cache: 'no-store' }),
        fetch('/api/menus', { cache: 'no-store' })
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
    if (location.currency === 'RM') return 'RM ' + parseFloat(menu.price_my).toFixed(2)
    return 'Rp ' + parseInt(menu.price_id).toLocaleString('id-ID')
  }

  const filteredMenus = menus.filter(m => {
    const matchCat = activeCategory === 'semua' || m.category === activeCategory
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const searchResults = search.trim() === '' ? [] : menus.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 6)

  function handleSelectMenu(menuId) {
    setShowDropdown(false)
    setSearch('')
    window.location.href = '/menu/' + menuId
  }

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <Navbar />

      <div style={{ backgroundColor: '#f9fafb', padding: isMobile ? '32px 20px' : '48px 40px', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '24px' : '40px', alignItems: 'center', maxWidth: '1200px', margin: '0 auto' }}>
        <div>
          <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
            Halo, warga {location ? (location.name === 'Malaysia' ? 'Malaysia' : 'Indonesia') : 'Indonesia'}
          </p>
          <h1 style={{ fontSize: isMobile ? '26px' : '36px', fontWeight: '800', color: '#111827', lineHeight: '1.2', marginBottom: '12px' }}>
            {t.home_preorder_title}<br />{t.home_preorder_khusus} {location ? (location.name === 'Malaysia' ? 'Kuala Lumpur' : 'Jabodetabek') : 'Jabodetabek'}
          </h1>
          <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px' }}>{t.home_yuk_order}</p>
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '10px', flexDirection: isMobile ? 'column' : 'row' }}>
              <input
                type="text"
                placeholder={t.home_search_placeholder}
                value={search}
                onChange={e => { setSearch(e.target.value); setShowDropdown(true) }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                style={{ flex: 1, padding: '10px 16px', border: '1px solid #e5e7eb', borderRadius: '20px', fontSize: '13px', outline: 'none' }}
              />
              <button onClick={() => setShowDropdown(true)} style={{ backgroundColor: '#F97316', color: '#fff', border: 'none', borderRadius: '20px', padding: '10px 24px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
              {t.home_search_button}
              </button>
            </div>
            {showDropdown && search.trim() !== '' && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: '90px', marginTop: '6px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', border: '1px solid #f3f4f6', overflow: 'hidden', zIndex: 30 }}>
                {searchResults.length === 0 ? (
                  <div style={{ padding: '14px 16px', fontSize: '13px', color: '#9ca3af' }}>Menu tidak ditemukan</div>
                ) : (
                  searchResults.map(menu => (
                    <div
                      key={menu.id}
                      onMouseDown={() => handleSelectMenu(menu.id)}
                      style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', borderBottom: '1px solid #f9fafb' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}
                    >
                      <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', position: 'relative' }}>
                        {menu.image_url ? (
                          <Image src={menu.image_url} alt={menu.name} fill style={{ objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontSize: '16px' }}>🍱</span>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{menu.name}</p>
                        <p style={{ fontSize: '12px', color: '#F97316', fontWeight: '700', margin: 0 }}>{formatPrice(menu)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          <a href="/menu" style={{ display: 'inline-block', backgroundColor: '#F97316', color: '#fff', padding: '12px 28px', borderRadius: '8px', fontWeight: '700', fontSize: '14px', textDecoration: 'none' }}>
            {t.home_order_disini}
          </a>
        </div>
        <div style={{ borderRadius: '16px', overflow: 'hidden', height: isMobile ? '260px' : '480px', position: 'relative', backgroundColor: '#f9fafb', order: isMobile ? -1 : 0 }}>
          <Image
            src="/hero.jpg"
            alt="Blakitchen Hero"
            fill
            style={{ objectFit: 'cover', objectPosition: 'center 30%' }}
          />
        </div>
      </div>

      <div style={{ padding: '48px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '24px' }}>{t.home_testimoni}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: '16px' }}>
          {testimoni.map((t, i) => (
            <div key={i} style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', border: '1px solid #f3f4f6' }}>
              <div style={{ fontSize: '16px', marginBottom: '8px' }}>⭐⭐⭐⭐⭐</div>
              <p style={{ fontSize: '13px', color: '#374151', lineHeight: '1.6', marginBottom: '12px' }}>"{t.pesan}"</p>
              <p style={{ fontSize: '12px', fontWeight: '700', color: '#F97316' }}>— {t.nama}</p>
            </div>
          ))}
        </div>
      </div>

      <div id="menu" style={{ padding: '48px 40px', backgroundColor: '#f9fafb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827' }}>{t.home_menu_tersedia}</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {categories.map(cat => (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value)}
                  style={{ padding: '6px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', border: activeCategory === cat.value ? 'none' : '1px solid #e5e7eb', backgroundColor: activeCategory === cat.value ? '#F97316' : '#fff', color: activeCategory === cat.value ? '#fff' : '#6b7280' }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>{t.home_memuat_menu}</div>
          ) : filteredMenus.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>{t.home_tidak_ada_menu}</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
              {filteredMenus.map(menu => (
                <div key={menu.id} style={{ backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #f3f4f6' }}>
                  <div style={{ height: '160px', backgroundColor: '#f3f4f6', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {menu.image_url
                      ? <Image src={menu.image_url} alt={menu.name} fill style={{ objectFit: 'cover' }} />
                      : <span style={{ fontSize: '48px' }}>🍱</span>
                    }
                    {!menu.is_available && (
                      <div style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#fee2e2', color: '#ef4444', fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '8px' }}>{t.home_habis}</div>
                    )}
                  </div>
                  <div style={{ padding: '14px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '4px' }}>{menu.name}</div>
                    {menu.description && (
                      <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '10px', lineHeight: '1.4' }}>{menu.description}</div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '15px', fontWeight: '800', color: menu.is_available ? '#F97316' : '#9ca3af' }}>{formatPrice(menu)}</span>
                      {menu.is_available && (
                        <a href={'/menu/' + menu.id} style={{ backgroundColor: '#F97316', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 14px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', textDecoration: 'none' }}>{t.home_tambah}</a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ backgroundColor: '#1a1a1a', padding: '48px 40px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <Image src="/logo.png" alt="Blakitchen" width={160} height={80} style={{ objectFit: 'contain', filter: 'brightness(0) invert(1)', marginBottom: '16px' }} />
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginBottom: '16px' }}>ALL ABOUT FAVORITE MEALS</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <span style={{ fontSize: '24px' }}>🇲🇾</span>
              <span style={{ fontSize: '24px' }}>🇮🇩</span>
            </div>
          </div>
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#fff', marginBottom: '8px' }}>{t.home_sosial_media}</h3>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>
              Order.BK simplifies the food ordering process. Browse through our diverse menu, select your favorite dishes, and proceed to checkout.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>📱</div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Place an Order!</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Place order through our website or Mobile app</div>
              </div>
              <div style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>✅</div>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>Get your Order!</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Receive your order at a lighting fast speed!</div>
              </div>
            </div>
            <div style={{ marginTop: '16px' }}>
              <a href="https://instagram.com/blakitchen.my" target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#F97316', color: '#fff', padding: '10px 20px', borderRadius: '20px', fontSize: '13px', fontWeight: '700', textDecoration: 'none' }}>
                📸 Follow @blakitchen.my
              </a>
            </div>
          </div>
        </div>
      </div>

      <ChatWidget location={location} />
    </div>
  )
}