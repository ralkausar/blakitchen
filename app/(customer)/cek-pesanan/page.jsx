'use client'
import { useState } from 'react'

export default function CekPesananPage() {
  const [kode, setKode] = useState('')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCek() {
    if (!kode.trim()) { setError('Masukkan kode pesanan'); return }
    setLoading(true)
    setError('')
    setOrder(null)
    try {
      const res = await fetch('/api/orders/cek?code=' + kode.trim().toUpperCase())
      const data = await res.json()
      if (data.order) { setOrder(data.order) }
      else { setError('Pesanan tidak ditemukan. Periksa kode pesananmu.') }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const statusConfig = {
    pending: { label: 'Menunggu Konfirmasi', color: '#F59E0B', bg: '#FFF7ED', icon: '⏳' },
    confirmed: { label: 'Dikonfirmasi', color: '#3B82F6', bg: '#EFF6FF', icon: '✅' },
    processing: { label: 'Sedang Diproses', color: '#8B5CF6', bg: '#F5F3FF', icon: '👨‍🍳' },
    ready: { label: 'Siap Diambil', color: '#10B981', bg: '#ECFDF5', icon: '🎉' },
    completed: { label: 'Selesai', color: '#6B7280', bg: '#F9FAFB', icon: '✔️' },
    cancelled: { label: 'Dibatalkan', color: '#EF4444', bg: '#FEF2F2', icon: '❌' },
  }

  const formatPrice = (val, currency) => {
    if (currency === 'RM') return 'RM ' + Number(val).toFixed(2)
    return 'Rp ' + Number(val).toLocaleString('id-ID')
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF5', paddingTop: '80px', paddingBottom: '60px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '0 20px' }}>

        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1A1A1A', marginBottom: '8px' }}>Cek Status Pesanan</h1>
          <p style={{ color: '#6B7280', fontSize: '15px' }}>Masukkan kode pesanan untuk melihat status terkini</p>
        </div>

        {/* Input kode */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Kode Pesanan</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              value={kode}
              onChange={e => setKode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCek()}
              placeholder="BLK-20260630-XXXX"
              style={{ flex: 1, padding: '12px 16px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '15px', fontFamily: 'monospace', outline: 'none', letterSpacing: '1px' }}
            />
            <button
              onClick={handleCek}
              disabled={loading}
              style={{ padding: '12px 24px', background: loading ? '#FED7AA' : '#F97316', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}
            >
              {loading ? '...' : 'Cek'}
            </button>
          </div>
          {error && <p style={{ color: '#EF4444', fontSize: '13px', marginTop: '8px' }}>{error}</p>}
        </div>

        {/* Hasil */}
        {order && (() => {
          const s = statusConfig[order.status] || statusConfig.pending
          return (
            <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', overflow: 'hidden' }}>

              {/* Status banner */}
              <div style={{ background: s.bg, padding: '20px 28px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '28px' }}>{s.icon}</span>
                <div>
                  <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '2px' }}>Status Pesanan</p>
                  <p style={{ fontSize: '18px', fontWeight: '800', color: s.color }}>{s.label}</p>
                </div>
              </div>

              <div style={{ padding: '28px' }}>
                {/* Kode & tanggal */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #F3F4F6' }}>
                  <div>
                    <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '4px' }}>Kode Pesanan</p>
                    <p style={{ fontFamily: 'monospace', fontSize: '18px', fontWeight: '800', color: '#F97316' }}>{order.order_code}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '4px' }}>Tanggal</p>
                    <p style={{ fontSize: '13px', color: '#374151', fontWeight: '600' }}>{formatDate(order.created_at)}</p>
                  </div>
                </div>

                {/* Info customer */}
                <div style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #F3F4F6' }}>
                  <p style={{ fontSize: '13px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>Info Pemesan</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{ fontSize: '13px', color: '#9CA3AF', minWidth: '100px' }}>Nama</span>
                      <span style={{ fontSize: '13px', color: '#374151', fontWeight: '600' }}>{order.customer_name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{ fontSize: '13px', color: '#9CA3AF', minWidth: '100px' }}>WhatsApp</span>
                      <span style={{ fontSize: '13px', color: '#374151', fontWeight: '600' }}>{order.customer_whatsapp}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{ fontSize: '13px', color: '#9CA3AF', minWidth: '100px' }}>Negara</span>
                      <span style={{ fontSize: '13px', color: '#374151', fontWeight: '600' }}>{order.customer_country === 'MY' ? '🇲🇾 Malaysia' : '🇮🇩 Indonesia'}</span>
                    </div>
                    {order.address && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#9CA3AF', minWidth: '100px' }}>Alamat</span>
                        <span style={{ fontSize: '13px', color: '#374151', fontWeight: '600' }}>{order.address}</span>
                      </div>
                    )}
                    {order.pickup_date && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#9CA3AF', minWidth: '100px' }}>Tanggal Ambil</span>
                        <span style={{ fontSize: '13px', color: '#F97316', fontWeight: '700' }}>
                          📅 {new Date(order.pickup_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                    )}
                    {order.notes && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#9CA3AF', minWidth: '100px' }}>Catatan</span>
                        <span style={{ fontSize: '13px', color: '#374151', fontWeight: '600' }}>{order.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Item pesanan */}
                {order.order_items && order.order_items.length > 0 && (
                  <div style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #F3F4F6' }}>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>Item Pesanan</p>
                    {order.order_items.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div>
                          <span style={{ fontSize: '14px', color: '#374151' }}>{item.menu_name}</span>
                          <span style={{ fontSize: '13px', color: '#9CA3AF' }}> x{item.qty}</span>
                          {item.note && <span style={{ fontSize: '12px', color: '#9CA3AF' }}> · {item.note}</span>}
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>{formatPrice(item.price * item.qty, order.currency)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Total */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A' }}>Total</span>
                  <span style={{ fontSize: '22px', fontWeight: '800', color: '#F97316' }}>{formatPrice(order.total_price, order.currency)}</span>
                </div>
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
