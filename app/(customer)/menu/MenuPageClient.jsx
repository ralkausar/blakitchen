'use client'
import { useState, useEffect } from 'react'
import useCartStore from '@/store/cartStore'

export default function MenuPage() {
  // H1 ditambahkan untuk aksesibilitas SEO
  const [location, setLocation] = useState(null)
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState({})
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  const addItem = useCartStore((state) => state.addItem)
  const items = useCartStore((state) => state.items)

  useEffect(() => {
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
    fetchData()
  }, [])

  // Helper: cek apakah menu habis. Sesuaikan field ini dengan nama kolom
  // status stok di database kamu (misal is_available, status, stock, dst).
  function isHabis(menu) {
    return menu.is_available === false
  }

  function handleAdd(menu) {
    if (isHabis(menu)) return
    addItem({
      id: menu.id,
      name: menu.name,
      image_url: menu.image_url,
      description: menu.description,
      price_rm: menu.price_my,
      price_rp: menu.price_id,
    })
    setAdded((prev) => ({ ...prev, [menu.id]: true }))
    setTimeout(() => setAdded((prev) => ({ ...prev, [menu.id]: false })), 1000)
  }

  function getQty(menuId) {
    const found = items.find((i) => i.id === menuId)
    return found ? found.qty : 0
  }

  function formatPrice(menu) {
    if (!location) return ''
    if (location.currency === 'RM') return 'RM ' + parseFloat(menu.price_my || 0).toFixed(2)
    return 'Rp ' + parseInt(menu.price_id || 0).toLocaleString('id-ID')
  }

const sections = [
  { label: 'Makanan Berat', categories: ['Makanan Berat'] },
  { label: 'Makanan Ringan', categories: ['Makanan Ringan'] },
  { label: 'Minuman', categories: ['Minuman'] },
  { label: 'Tambahan', categories: ['Tambahan'] },
]

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: isMobile ? '24px 16px 60px' : '40px 48px 80px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px', color: '#9ca3af', fontSize: '14px' }}>
            Memuat menu...
          </div>
        ) : (
          sections.map(section => {
            const sectionItems = menus
              .filter(m => section.categories.includes(m.category))
              // sortir: yang tersedia dulu, yang habis di bawah
              .sort((a, b) => Number(isHabis(a)) - Number(isHabis(b)))
            if (sectionItems.length === 0) return null
            return (
              <div key={section.label} style={{ marginBottom: '48px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1a1a1a', marginBottom: '24px' }}>
                  {section.label}
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: isMobile ? '14px' : '20px' }}>
                  {sectionItems.map(menu => {
                    const qty = getQty(menu.id)
                    const isAdded = added[menu.id]
                    const habis = isHabis(menu)
                    return (
                      <div key={menu.id} style={{ display: 'flex', flexDirection: 'column', opacity: habis ? 0.6 : 1 }}>
                        {/* Foto - klik ke detail */}
                        <a href={'/menu/' + menu.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <div style={{ width: '100%', aspectRatio: '1', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#f3f4f6', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                            {menu.image_url ? (
                              <img src={menu.image_url} alt={menu.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            ) : (
                              <span style={{ fontSize: '14px', color: '#9ca3af', fontWeight: '500' }}>Kosong</span>
                            )}
                            {/* Badge Habis */}
                            {habis && (
                              <div style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '999px', fontSize: '11px', fontWeight: '700', padding: '3px 10px' }}>
                                Habis
                              </div>
                            )}
                            {/* Badge qty */}
                            {!habis && qty > 0 && (
                              <div style={{ position: 'absolute', top: '8px', right: '8px', backgroundColor: '#F97316', color: '#fff', borderRadius: '999px', fontSize: '11px', fontWeight: '800', padding: '2px 8px' }}>
                                {qty}
                              </div>
                            )}
                          </div>
                          <p style={{ fontSize: '13px', fontWeight: '600', color: '#1a1a1a', textAlign: 'center', margin: '0 0 4px', lineHeight: '1.4' }}>
                            {menu.name}
                          </p>
                        </a>
                        {/* Harga */}
                        <p style={{ fontSize: '12px', fontWeight: '700', color: '#F97316', textAlign: 'center', margin: '0 0 8px' }}>
                          {formatPrice(menu)}
                        </p>
                        {/* Tombol tambah */}
                        <button
                          onClick={() => handleAdd(menu)}
                          disabled={habis}
                          style={{
                            width: '100%',
                            padding: '8px',
                            backgroundColor: habis ? '#e5e7eb' : (isAdded ? '#22C55E' : '#F97316'),
                            color: habis ? '#9ca3af' : '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '700',
                            cursor: habis ? 'not-allowed' : 'pointer',
                            transition: 'background-color 0.2s',
                          }}
                        >
                          {habis ? 'Habis' : (isAdded ? '✓ Ditambahkan!' : '+ Tambah')}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}