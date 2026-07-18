'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import useCartStore from '@/store/cartStore'

export default function MenuDetailPage() {
  const params = useParams()
  const [menu, setMenu] = useState(null)
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(0)
  const [note, setNote] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [slideIdx, setSlideIdx] = useState(0)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    async function fetchData() {
      try {
        const [menuRes, locRes] = await Promise.all([
          fetch('/api/menus/' + params.id),
          fetch('/api/locations')
        ])
        const menuData = await menuRes.json()
        const locData = await locRes.json()
        if (menuData.menu) setMenu(menuData.menu)
        if (locData.location) setLocation(locData.location)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [params.id])

  function formatPrice(m) {
    if (!location || !m) return ''
    if (location.currency === 'RM') return 'RM ' + parseFloat(m.price_my).toFixed(2)
    return 'Rp ' + parseInt(m.price_id).toLocaleString('id-ID')
  }

  const habis = menu ? menu.is_available === false : false

  function handleAddToCart() {
    if (quantity === 0 || habis) return
    addItem({
      id: menu.id,
      name: menu.name,
      image_url: menu.image_url,
      description: menu.description,
      price_rm: menu.price_my,
      price_rp: menu.price_id,
      note: note,
      qty_to_add: quantity,
    })
    setShowToast(true)
    setQuantity(0)
    setNote('')
    setTimeout(() => setShowToast(false), 3000)
  }

  if (loading) return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#9ca3af' }}>Memuat...</p>
    </div>
  )

  if (!menu) return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#9ca3af' }}>Menu tidak ditemukan.</p>
    </div>
  )

  const imgs = (menu.image_urls && menu.image_urls.length > 0)
    ? menu.image_urls
    : (menu.image_url ? [menu.image_url] : [])
  const total = imgs.length

  return (
    <div style={{ backgroundColor: '#fff', minHeight: '100vh' }}>
      {showToast && (
        <div style={{
          position: 'fixed', top: '24px', right: '24px', zIndex: 100,
          backgroundColor: '#fff', borderRadius: '16px', padding: '20px 24px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid #f3f4f6',
          display: 'flex', alignItems: 'center', gap: '14px',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>✅</div>
          <div>
            <p style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '2px' }}>Berhasil ditambahkan!</p>
            <p style={{ fontSize: '12px', color: '#6b7280' }}>{menu.name} masuk ke keranjang</p>
          </div>
          <button onClick={() => setShowToast(false)} style={{ background: 'none', border: 'none', fontSize: '18px', color: '#9ca3af', cursor: 'pointer', marginLeft: '12px' }}>×</button>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>

      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '40px 48px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'start' }}>

          {/* LEFT - Image Slider */}
          <div>
            <div style={{ position: 'relative', aspectRatio: '1', borderRadius: '16px', overflow: 'hidden', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {total > 0 ? (
                <img src={imgs[slideIdx]} alt={menu.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: habis ? 'grayscale(0.5)' : 'none' }} />
              ) : (
                <span style={{ fontSize: '64px' }}>🍱</span>
              )}
              {habis && (
                <div style={{ position: 'absolute', top: '14px', left: '14px', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '999px', fontSize: '12px', fontWeight: '700', padding: '5px 14px' }}>
                  Habis
                </div>
              )}
              {total > 1 && (
                <>
                  <button onClick={() => setSlideIdx(i => (i - 1 + total) % total)}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.9)', border: 'none', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>‹</button>
                  <button onClick={() => setSlideIdx(i => (i + 1) % total)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.9)', border: 'none', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>›</button>
                  <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                    {imgs.map((_, i) => (
                      <button key={i} onClick={() => setSlideIdx(i)}
                        style={{ width: slideIdx === i ? '20px' : '8px', height: '8px', borderRadius: '999px', background: slideIdx === i ? '#F97316' : 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', padding: 0, transition: 'all 0.2s ease' }} />
                    ))}
                  </div>
                </>
              )}
            </div>

            {total > 1 && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
                {imgs.map((img, i) => (
                  <div key={i} onClick={() => setSlideIdx(i)}
                    style={{ width: '64px', height: '64px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, cursor: 'pointer', border: slideIdx === i ? '2.5px solid #F97316' : '2.5px solid transparent', opacity: slideIdx === i ? 1 : 0.55, transition: 'all 0.15s' }}>
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT - Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#111827', margin: 0 }}>{menu.name}</h1>
              {habis && (
                <span style={{ backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '999px', fontSize: '12px', fontWeight: '700', padding: '4px 12px' }}>
                  Habis
                </span>
              )}
            </div>
            <p style={{ fontSize: '22px', fontWeight: '700', color: '#F97316', marginBottom: '24px' }}>{formatPrice(menu)}</p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', opacity: habis ? 0.5 : 1, pointerEvents: habis ? 'none' : 'auto' }}>
              <button onClick={() => setQuantity(Math.max(0, quantity - 1))} disabled={habis} style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid #e5e7eb', backgroundColor: '#fff', fontSize: '18px', cursor: habis ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151' }}>−</button>
              <span style={{ fontSize: '18px', fontWeight: '600', color: '#111827', minWidth: '24px', textAlign: 'center' }}>{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} disabled={habis} style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid #e5e7eb', backgroundColor: '#fff', fontSize: '18px', cursor: habis ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151' }}>+</button>
            </div>

            <input type="text" placeholder="note" value={note} onChange={e => setNote(e.target.value)} disabled={habis}
              style={{ width: '100%', padding: '12px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', marginBottom: '16px', outline: 'none', color: '#374151', boxSizing: 'border-box', backgroundColor: habis ? '#f9fafb' : '#fff' }} />

            <button onClick={handleAddToCart} disabled={habis || quantity === 0}
              style={{ width: '100%', padding: '14px', backgroundColor: habis ? '#e5e7eb' : (quantity > 0 ? '#F97316' : '#f3f4f6'), border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', color: habis ? '#9ca3af' : (quantity > 0 ? '#fff' : '#9ca3af'), cursor: (habis || quantity === 0) ? 'default' : 'pointer', marginBottom: '24px' }}>
              {habis ? 'Menu Habis' : 'Tambahkan pesanan'}
            </button>

            {menu.description && (
              <div style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', border: '1px solid #f3f4f6' }}>
                <p style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>Deskripsi:</p>
                <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: '1.7' }}>{menu.description}</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}