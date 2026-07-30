'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import useCartStore from '@/store/cartStore'
import { useTranslation } from '@/lib/translations'

export default function Navbar() {
  const [location, setLocation] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [mounted, setMounted] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [showCartClearedToast, setShowCartClearedToast] = useState(false)
  const items = useCartStore((state) => state.items)
  const syncLocation = useCartStore((state) => state.syncLocation)
  const totalItems = items.reduce((sum, i) => sum + i.qty, 0)
  const t = useTranslation(location)

  useEffect(() => {
    setMounted(true)
    fetchLocation()
    const supabase = createClient()
    const channel = supabase
      .channel('location-changes')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'locations' }, () => { fetchLocation() })
      .subscribe()

    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)

    return () => {
      supabase.removeChannel(channel)
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  async function fetchLocation() {
    const res = await fetch('/api/locations')
    const data = await res.json()
    if (data.location) {
      setLocation(data.location)
      const cartWasCleared = syncLocation(data.location.currency)
      if (cartWasCleared) {
        setShowCartClearedToast(true)
        setTimeout(() => setShowCartClearedToast(false), 4000)
      }
    }
  }

  const links = [
    { href: '/menu', label: t.nav_menu },
    { href: '/cara-order', label: t.nav_cara_order },
    { href: '/tentang-kami', label: t.nav_tentang_kami },
    { href: '/cek-pesanan', label: t.nav_cek_pesanan }
  ]

  const Toast = () => showCartClearedToast ? (
    <div style={{
      position: 'fixed', top: '80px', right: '24px', zIndex: 9999,
      backgroundColor: '#1a1a1a', color: '#fff', borderRadius: '12px',
      padding: '14px 20px', fontSize: '13px', fontWeight: '600',
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '320px'
    }}>
      <span style={{ fontSize: '18px' }}>🔄</span>
      <div>
        <div>Lokasi berubah</div>
        <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '2px', fontWeight: '400' }}>
          Keranjang dikosongkan karena menu berbeda antar lokasi.
        </div>
      </div>
    </div>
  ) : null

  if (mounted && isMobile) {
    return (
      <nav style={{ backgroundColor: '#fff', borderBottom: '1px solid #f3f4f6', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
          <a href="/">
            <img src="/logo.png" width={90} height={120} alt="Blakitchen" style={{ height: '48px', width: 'auto' }} />
          </a>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <a href="/keranjang" style={{ backgroundColor: '#111827', color: '#fff', borderRadius: '999px', padding: '8px 14px', fontSize: '12px', fontWeight: '700', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
              CART
              {totalItems > 0 && (
                <span style={{ backgroundColor: '#F97316', color: '#fff', borderRadius: '999px', fontSize: '10px', fontWeight: '800', padding: '1px 6px' }}>
                  {totalItems}
                </span>
              )}
            </a>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', padding: '4px 6px', lineHeight: 1 }}
              aria-label="Buka menu navigasi"
            >
              {menuOpen ? 'X' : '='}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ borderTop: '1px solid #f3f4f6', padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: '#fff' }}>
            {location && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #e5e7eb', borderRadius: '999px', padding: '8px 14px', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '10px', width: 'fit-content' }}>
                <span>{location.name}</span>
                <span style={{ color: '#F97316', fontWeight: '700' }}>{location.currency}</span>
              </div>
            )}
            {links.map(function(link) {
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  style={{ fontSize: '15px', fontWeight: '600', textDecoration: 'none', padding: '12px 14px', borderRadius: '10px', color: '#374151', backgroundColor: '#F9FAFB' }}
                >
                  {link.label}
                </a>
              )
            })}
          </div>
        )}
        <Toast />
      </nav>
    )
  }

  return (
    <nav style={{ backgroundColor: '#fff', borderBottom: '1px solid #f3f4f6', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href="/">
          <img src="/logo.png" width={90} height={120} alt="Blakitchen" style={{ height: '120px', width: 'auto' }} />
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {links.map(function(link) {
            const isHover = hovered === link.href
            return (
              <a
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHovered(link.href)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  padding: '8px 18px',
                  borderRadius: '999px',
                  transition: 'all 0.2s',
                  backgroundColor: isHover ? '#F97316' : 'transparent',
                  color: isHover ? '#fff' : '#374151'
                }}
              >
                {link.label}
              </a>
            )
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #e5e7eb', borderRadius: '999px', padding: '6px 14px', fontSize: '13px', fontWeight: '500', color: '#374151' }}>
              <span>{location.name}</span>
              <span style={{ color: '#F97316', fontWeight: '700' }}>{location.currency}</span>
            </div>
          )}
          <a href="/keranjang" style={{ backgroundColor: '#111827', color: '#fff', borderRadius: '999px', padding: '8px 18px', fontSize: '13px', fontWeight: '700', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
            CART {t.nav_keranjang}
            {mounted && totalItems > 0 && (
              <span style={{ backgroundColor: '#F97316', color: '#fff', borderRadius: '999px', fontSize: '11px', fontWeight: '800', padding: '2px 7px', marginLeft: '2px' }}>
                {totalItems}
              </span>
            )}
          </a>
        </div>
      </div>
      <Toast />
    </nav>
  )
}