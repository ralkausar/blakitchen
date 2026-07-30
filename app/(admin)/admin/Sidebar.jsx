'use client'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: '🏠', exact: true },
  { href: '/admin/menu', label: 'Menu', icon: '🍽️' },
  { href: '/admin/orders', label: 'Pesanan', icon: '📋' },
  { href: '/admin/trash', label: 'Trash', icon: '🗑️' },
  { href: '/admin/settings', label: 'Pengaturan', icon: '⚙️' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await fetch('/api/admin/deactivate-kitchen', { method: 'POST' })
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  const SidebarContent = () => (
    <div style={{
      width: '220px', minHeight: '100vh', background: '#1C1917',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ padding: '20px', borderBottom: '1px solid #292524', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <img src="/logo.png" alt="BlaKitchen" style={{ width: '120px', height: 'auto', filter: 'invert(1)', opacity: 0.9 }} />
        <div style={{ fontSize: '10px', color: '#78716C', marginTop: '4px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Admin Panel</div>
      </div>
      <nav style={{ flex: 1, padding: '12px 0' }}>
        {navItems.map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href)
          const isTrash = item.href === '/admin/trash'
          return (
            <Link key={item.href} href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '11px 20px', fontSize: '13px', textDecoration: 'none',
                fontWeight: isActive ? '700' : '500',
                color: isActive ? (isTrash ? '#EF4444' : '#F97316') : '#A8A29E',
                background: isActive ? (isTrash ? 'rgba(239,68,68,0.08)' : 'rgba(249,115,22,0.08)') : 'transparent',
                borderRight: isActive ? `3px solid ${isTrash ? '#EF4444' : '#F97316'}` : '3px solid transparent',
                transition: 'all 0.15s ease',
              }}>
              <span style={{ fontSize: '15px' }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
      <div style={{ padding: '20px', borderTop: '1px solid #292524' }}>
        <button onClick={handleLogout} style={{
          width: '100%', padding: '10px', background: 'transparent',
          border: '1px solid #44403C', borderRadius: '8px',
          fontSize: '13px', fontWeight: '600', color: '#78716C', cursor: 'pointer',
        }}>
          Keluar
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div style={{ display: 'none' }} className="admin-sidebar-desktop">
        <div style={{ width: '220px', minHeight: '100vh', position: 'fixed', left: 0, top: 0, zIndex: 100 }}>
          <SidebarContent />
        </div>
      </div>

      {/* Mobile hamburger button */}
      <button
        className="admin-hamburger"
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          position: 'fixed', top: '12px', left: '12px', zIndex: 200,
          background: '#1C1917', border: 'none', borderRadius: '8px',
          padding: '8px 10px', cursor: 'pointer', display: 'none',
        }}
      >
        <span style={{ fontSize: '20px', color: '#F97316' }}>☰</span>
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 150,
          }}
        />
      )}

      {/* Mobile sidebar drawer */}
      <div
        className="admin-sidebar-mobile"
        style={{
          position: 'fixed', left: mobileOpen ? 0 : '-220px', top: 0, zIndex: 160,
          transition: 'left 0.25s ease', display: 'none',
        }}
      >
        <SidebarContent />
      </div>

      <style>{`
        @media (max-width: 768px) {
          .admin-sidebar-desktop { display: none !important; }
          .admin-hamburger { display: block !important; }
          .admin-sidebar-mobile { display: block !important; }
        }
        @media (min-width: 769px) {
          .admin-sidebar-desktop { display: block !important; }
          .admin-hamburger { display: none !important; }
          .admin-sidebar-mobile { display: none !important; }
        }
      `}</style>
    </>
  )
}
