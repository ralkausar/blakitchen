'use client'
import { usePathname } from 'next/navigation'
import Sidebar from './Sidebar'

export default function AdminLayout({ children }) {
  const pathname = usePathname()
  const isLoginPage = pathname === '/admin/login'
  if (isLoginPage) return <>{children}</>
  return (
    <div style={{
      display: 'flex', minHeight: '100vh', background: '#F9FAFB',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }}>
      <Sidebar />
      <main className="admin-main" style={{ flex: 1, marginLeft: '220px', padding: '36px', minHeight: '100vh' }}>
        {children}
      </main>
      <style>{`
        @media (max-width: 768px) {
          .admin-main {
            margin-left: 0 !important;
            padding: 72px 16px 32px 16px !important;
          }
        }
      `}</style>
    </div>
  )
}
