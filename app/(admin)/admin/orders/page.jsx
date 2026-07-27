'use client'
import { useState, useEffect } from 'react'

const STATUS_FLOW = [
  { key: 'pending', label: 'Menunggu', color: '#EAB308', bg: '#FEFCE8', next: 'verified' },
  { key: 'verified', label: 'Diverifikasi', color: '#3B82F6', bg: '#EFF6FF', next: 'processing' },
  { key: 'processing', label: 'Diproses', color: '#8B5CF6', bg: '#F5F3FF', next: 'ready' },
  { key: 'ready', label: 'Siap Diambil', color: '#10B981', bg: '#ECFDF5', next: 'completed' },
  { key: 'completed', label: 'Selesai', color: '#6B7280', bg: '#F3F4F6', next: null },
  { key: 'cancelled', label: 'Dibatalkan', color: '#EF4444', bg: '#FEF2F2', next: null },
]

const COUNTRY_FLOW = [
  { key: 'all', label: 'Semua Negara' },
  { key: 'ID', label: 'Indonesia' },
  { key: 'MY', label: 'Malaysia' },
]

const getStatus = (key) => STATUS_FLOW.find(s => s.key === key) || STATUS_FLOW[0]

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [filter, setFilter] = useState('all')
  const [countryFilter, setCountryFilter] = useState('all')
  const [selectMode, setSelectMode] = useState(false)
  const [checkedIds, setCheckedIds] = useState([])
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const fetchOrders = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/orders')
    const data = await res.json()
    setOrders(data.orders || [])
    setLoading(false)
  }

  useEffect(() => { fetchOrders() }, [])

  const updateStatus = async (id, status) => {
    setUpdating(true)
    const res = await fetch('/api/admin/orders', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    const data = await res.json()
    if (res.ok) {
      setSelected(prev => prev ? { ...prev, status: data.order.status } : null)
      await fetchOrders()
    }
    setUpdating(false)
  }

  const toggleCheck = (id) => {
    setCheckedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const cancelSelectMode = () => {
    setSelectMode(false)
    setCheckedIds([])
  }

  const handleDeleteSelected = async () => {
    setDeleting(true)
    await Promise.all(checkedIds.map(id =>
      fetch('/api/admin/orders?id=' + id, { method: 'DELETE' })
    ))
    setDeleting(false)
    setConfirmDelete(false)
    cancelSelectMode()
    if (checkedIds.includes(selected?.id)) setSelected(null)
    await fetchOrders()
  }

  const filtered = orders
    .filter(o => filter === 'all' ? true : o.status === filter)
    .filter(o => countryFilter === 'all' ? true : o.customer_country === countryFilter)

  return (
    <div style={{ display: 'flex', gap: '20px', height: 'calc(100vh - 72px)' }}>
      {/* Panel Kiri - Daftar Pesanan */}
      <div style={{ width: '340px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#1A1A1A' }}>Pesanan</h1>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={fetchOrders} style={{ padding: '6px 12px', background: '#F3F4F6', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}>↻ Refresh</button>
            {!selectMode ? (
              <button onClick={() => setSelectMode(true)} style={{ padding: '6px 12px', background: '#FEF2F2', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', color: '#EF4444', cursor: 'pointer' }}>🗑 Hapus</button>
            ) : (
              <button onClick={cancelSelectMode} style={{ padding: '6px 12px', background: '#F3F4F6', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}>Batal</button>
            )}
          </div>
        </div>

        {selectMode && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FEF2F2', borderRadius: '10px', padding: '10px 12px', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', color: '#991B1B', fontWeight: '600' }}>{checkedIds.length} dipilih</span>
            <button
              onClick={() => setConfirmDelete(true)}
              disabled={checkedIds.length === 0}
              style={{ padding: '6px 14px', background: checkedIds.length === 0 ? '#FCA5A5' : '#EF4444', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: checkedIds.length === 0 ? 'default' : 'pointer' }}
            >
              Hapus ({checkedIds.length})
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ flex: 1, padding: '9px 10px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '12px', background: '#fff', outline: 'none' }}>
            <option value="all">Semua Status ({orders.length})</option>
            {STATUS_FLOW.map(s => (
              <option key={s.key} value={s.key}>{s.label} ({orders.filter(o => o.status === s.key).length})</option>
            ))}
          </select>
          <select value={countryFilter} onChange={e => setCountryFilter(e.target.value)} style={{ flex: 1, padding: '9px 10px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '12px', background: '#fff', outline: 'none' }}>
            {COUNTRY_FLOW.map(c => (
              <option key={c.key} value={c.key}>{c.label} {c.key !== 'all' ? '(' + orders.filter(o => o.customer_country === c.key).length + ')' : ''}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', maxHeight: 'calc(100vh - 240px)' }}>
          {loading ? <p style={{ color: '#9CA3AF', fontSize: '13px' }}>Memuat...</p> :
            filtered.length === 0 ? <p style={{ color: '#9CA3AF', fontSize: '13px' }}>Tidak ada pesanan</p> :
            filtered.map(order => {
              const s = getStatus(order.status)
              const isSelected = selected?.id === order.id
              const isChecked = checkedIds.includes(order.id)
              return (
                <div key={order.id}
                  onClick={() => selectMode ? toggleCheck(order.id) : setSelected(order)}
                  style={{ background: '#fff', borderRadius: '12px', padding: '14px', cursor: 'pointer', border: isChecked ? '2px solid #EF4444' : (isSelected ? '2px solid #F97316' : '1.5px solid #E5E7EB'), boxShadow: '0 1px 4px rgba(0,0,0,0.04)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  {selectMode && (
                    <input type="checkbox" checked={isChecked} onChange={() => toggleCheck(order.id)} onClick={e => e.stopPropagation()}
                      style={{ width: '16px', height: '16px', marginTop: '2px', accentColor: '#EF4444', flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#F97316', fontFamily: 'monospace' }}>{order.order_code}</span>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: s.color, background: s.bg, padding: '2px 8px', borderRadius: '999px' }}>{s.label}</span>
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1A1A1A' }}>{order.customer_name}</div>
                    <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>
                      {order.customer_country === 'ID' ? '🇮🇩' : order.customer_country === 'MY' ? '🇲🇾' : ''} {order.currency} {Number(order.total_price).toLocaleString()} · {order.order_items?.length} item
                    </div>
                    <div style={{ fontSize: '11px', color: '#9CA3AF' }}>
                      {new Date(order.created_at).toLocaleDateString('id', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              )
            })
          }
        </div>
      </div>

      {/* Panel Kanan - Detail Pesanan */}
      <div style={{ flex: 1 }}>
        {!selected ? (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '40px', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📋</div>
            <p style={{ fontSize: '14px', color: '#9CA3AF' }}>Pilih pesanan untuk melihat detail</p>
          </div>
        ) : (() => {
          const s = getStatus(selected.status)
          const nextStatus = s.next
          const nextLabel = nextStatus ? getStatus(nextStatus).label : null
          return (
            <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', overflowY: 'auto', maxHeight: '100%', boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#F97316', fontFamily: 'monospace', marginBottom: '4px' }}>{selected.order_code}</div>
                  <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#1A1A1A' }}>{selected.customer_name}</h2>
                  <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>
                    {new Date(selected.created_at).toLocaleDateString('id', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <span style={{ fontSize: '12px', fontWeight: '700', color: s.color, background: s.bg, padding: '6px 14px', borderRadius: '999px' }}>{s.label}</span>
              </div>

              {/* Progress Steps */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', gap: '0' }}>
                {STATUS_FLOW.filter(st => st.key !== 'cancelled').map((st, i, arr) => {
                  const steps = ['pending', 'verified', 'processing', 'ready', 'completed']
                  const currentIdx = steps.indexOf(selected.status)
                  const stepIdx = steps.indexOf(st.key)
                  const done = stepIdx <= currentIdx
                  return (
                    <div key={st.key} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: done ? st.color : '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: done ? '#fff' : '#9CA3AF', fontWeight: '700' }}>{stepIdx < currentIdx ? '✓' : stepIdx + 1}</div>
                        <div style={{ fontSize: '9px', color: done ? st.color : '#9CA3AF', fontWeight: '600', marginTop: '3px', textAlign: 'center', whiteSpace: 'nowrap' }}>{st.label}</div>
                      </div>
                      {i < arr.length - 1 && <div style={{ flex: 1, height: '2px', background: stepIdx < currentIdx ? '#F97316' : '#E5E7EB', margin: '0 4px', marginBottom: '14px' }} />}
                    </div>
                  )
                })}
              </div>

              {/* Info Customer */}
              <div style={{ background: '#F9FAFB', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '10px' }}>Info Customer</div>
                {[
                  ['WhatsApp', selected.customer_whatsapp],
                  ['Negara', selected.customer_country],
                  ['Alamat', selected.address || '-'],
                  ['Tanggal Ambil', selected.pickup_date || '-'],
                  ['Catatan', selected.notes || '-'],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', gap: '12px', fontSize: '13px', marginBottom: '6px' }}>
                    <span style={{ color: '#9CA3AF', width: '90px', flexShrink: 0 }}>{k}</span>
                    <span style={{ color: '#1A1A1A', fontWeight: '500' }}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Bukti Bayar */}
              {selected.bukti_url && (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '8px' }}>Bukti Pembayaran</div>
                  <img src={selected.bukti_url} alt="Bukti" style={{ width: '100%', maxWidth: '240px', borderRadius: '10px', border: '1px solid #E5E7EB' }} />
                </div>
              )}

              {/* Item Pesanan */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '8px' }}>Item Dipesan</div>
               {selected.order_items?.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid #F3F4F6', fontSize: '13px' }}>
                    <div>
                      <span style={{ color: '#1A1A1A' }}>{item.menu_name} <span style={{ color: '#9CA3AF' }}>×{item.qty}</span></span>
                      {item.note && <div style={{ fontSize: '11px', color: '#F97316', marginTop: '2px' }}>Catatan: {item.note}</div>}
                    </div>
                    <span style={{ fontWeight: '600', color: '#1A1A1A' }}>{selected.currency} {Number(item.price).toLocaleString()}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '14px', fontWeight: '700', color: '#F97316' }}>
                  <span>Total</span>
                  <span>{selected.currency} {Number(selected.total_price).toLocaleString()}</span>
                </div>
              </div>

              {/* Tombol Update Status */}
              <div style={{ display: 'flex', gap: '10px' }}>
                {nextStatus && (
                  <button onClick={() => updateStatus(selected.id, nextStatus)} disabled={updating}
                    style={{ flex: 1, padding: '13px', background: updating ? '#FDBA74' : '#F97316', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: updating ? 'default' : 'pointer' }}>
                    {updating ? 'Memproses...' : `✓ Tandai ${nextLabel}`}
                  </button>
                )}
                {selected.status !== 'cancelled' && selected.status !== 'completed' && (
                  <button onClick={() => updateStatus(selected.id, 'cancelled')} disabled={updating}
                    style={{ padding: '13px 16px', background: '#FEF2F2', color: '#EF4444', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: updating ? 'default' : 'pointer' }}>
                    Batalkan
                  </button>
                )}
              </div>
            </div>
          )
        })()}
      </div>

      {/* Modal Konfirmasi Hapus */}
      {confirmDelete && (
        <div onClick={() => setConfirmDelete(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '360px', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>🗑️</div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', marginBottom: '8px' }}>Hapus {checkedIds.length} Pesanan?</h3>
            <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '20px' }}>
              Pesanan yang dihapus tidak bisa dikembalikan.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setConfirmDelete(false)} style={{ flex: 1, padding: '12px', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}>Batal</button>
              <button onClick={handleDeleteSelected} disabled={deleting} style={{ flex: 1, padding: '12px', background: deleting ? '#FCA5A5' : '#EF4444', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: deleting ? 'default' : 'pointer' }}>
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}