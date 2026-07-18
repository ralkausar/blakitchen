'use client'
import { useState, useEffect } from 'react'

const CATEGORY_LABEL = {
  makanan_berat: 'Makanan Berat',
  makanan_ringan: 'Makanan Ringan',
  makanan_penutup: 'Makanan Penutup',
  minuman: 'Minuman',
}

export default function TrashPage() {
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(null) // menu object
  const [restoring, setRestoring] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState('')

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const fetchTrash = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/menus/trash')
    const data = await res.json()
    setMenus(data.menus || [])
    setLoading(false)
  }

  useEffect(() => { fetchTrash() }, [])

  const handleRestore = async (menu) => {
    setRestoring(menu.id)
    const res = await fetch('/api/admin/menus/trash', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: menu.id })
    })
    if (res.ok) {
      showToast(`"${menu.name}" berhasil dipulihkan`)
      await fetchTrash()
    }
    setRestoring(null)
  }

  const handlePermanentDelete = async () => {
    if (!confirmDelete) return
    setDeleting(confirmDelete.id)
    const res = await fetch('/api/admin/menus/trash', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: confirmDelete.id })
    })
    if (res.ok) {
      showToast(`"${confirmDelete.name}" dihapus permanen`)
      await fetchTrash()
    }
    setDeleting(null)
    setConfirmDelete(null)
  }

  const formatDate = (iso) => {
    if (!iso) return '-'
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  return (
    <div style={{ padding: '32px 40px', maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
        <span style={{ fontSize: '28px' }}>🗑️</span>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1A1A1A', margin: 0 }}>Trash</h1>
      </div>
      <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '32px' }}>
        Menu yang dihapus tersimpan di sini. Pulihkan atau hapus secara permanen.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9CA3AF', fontSize: '14px' }}>
          Memuat trash...
        </div>
      ) : menus.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 40px',
          background: '#F9FAFB', borderRadius: '16px',
          border: '1.5px dashed #E5E7EB'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>✨</div>
          <p style={{ fontSize: '15px', fontWeight: '600', color: '#6B7280' }}>Trash kosong</p>
          <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '4px' }}>Tidak ada menu yang dihapus</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {menus.map(menu => (
            <div key={menu.id} style={{
              background: '#fff', borderRadius: '14px',
              border: '1.5px solid #F3F4F6',
              boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
              padding: '16px 20px',
              display: 'flex', alignItems: 'center', gap: '16px'
            }}>
              {/* Foto */}
              <div style={{
                width: '56px', height: '56px', borderRadius: '10px',
                overflow: 'hidden', background: '#F3F4F6', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {menu.image_url
                  ? <img src={menu.image_url} alt={menu.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: '22px' }}>🍱</span>
                }
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#1A1A1A' }}>{menu.name}</span>
                  <span style={{
                    fontSize: '10px', fontWeight: '600', padding: '2px 8px',
                    borderRadius: '999px', background: '#F3F4F6', color: '#6B7280'
                  }}>
                    {CATEGORY_LABEL[menu.category] || menu.category}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '3px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {menu.description || '-'}
                </p>
                <p style={{ fontSize: '11px', color: '#D1D5DB', margin: '4px 0 0' }}>
                  🗑 Dihapus: {formatDate(menu.deleted_at)}
                </p>
              </div>

              {/* Harga */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#F97316', margin: 0 }}>
                  Rp {parseInt(menu.price_id || 0).toLocaleString('id-ID')}
                </p>
                <p style={{ fontSize: '11px', color: '#9CA3AF', margin: '2px 0 0' }}>
                  RM {parseFloat(menu.price_my || 0).toFixed(2)}
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  onClick={() => handleRestore(menu)}
                  disabled={restoring === menu.id}
                  style={{
                    padding: '8px 14px', borderRadius: '8px',
                    border: '1.5px solid #D1FAE5', background: '#ECFDF5',
                    fontSize: '12px', fontWeight: '700', color: '#059669',
                    cursor: restoring === menu.id ? 'default' : 'pointer',
                    opacity: restoring === menu.id ? 0.6 : 1,
                  }}
                >
                  {restoring === menu.id ? '...' : '↩ Pulihkan'}
                </button>
                <button
                  onClick={() => setConfirmDelete(menu)}
                  style={{
                    padding: '8px 14px', borderRadius: '8px',
                    border: '1.5px solid #FECACA', background: '#FEF2F2',
                    fontSize: '12px', fontWeight: '700', color: '#DC2626',
                    cursor: 'pointer',
                  }}
                >
                  🗑 Hapus Permanen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Konfirmasi Hapus Permanen */}
      {confirmDelete && (
        <div
          onClick={() => !deleting && setConfirmDelete(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '20px',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: '20px', padding: '32px',
              width: '100%', maxWidth: '400px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: '#FEF2F2', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '28px', marginBottom: '16px'
            }}>
              ⚠️
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1A1A1A', marginBottom: '8px' }}>
              Hapus Permanen?
            </h3>
            <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: '1.6', marginBottom: '6px' }}>
              Menu <strong>"{confirmDelete.name}"</strong> akan dihapus secara permanen dari database.
            </p>
            <p style={{ fontSize: '13px', color: '#DC2626', fontWeight: '600', marginBottom: '28px' }}>
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={!!deleting}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px',
                  border: '1.5px solid #E5E7EB', background: '#fff',
                  fontSize: '14px', fontWeight: '600', color: '#374151',
                  cursor: deleting ? 'default' : 'pointer',
                }}
              >
                Batal
              </button>
              <button
                onClick={handlePermanentDelete}
                disabled={!!deleting}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px', border: 'none',
                  background: deleting ? '#FECACA' : '#DC2626', color: '#fff',
                  fontSize: '14px', fontWeight: '700',
                  cursor: deleting ? 'default' : 'pointer',
                }}
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '32px', left: '50%', transform: 'translateX(-50%)',
          background: '#1A1A1A', color: '#fff', padding: '12px 24px',
          borderRadius: '999px', fontSize: '13px', fontWeight: '600',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)', zIndex: 2000,
          animation: 'fadeInUp 0.2s ease',
        }}>
          {toast}
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateX(-50%) translateY(8px) }
          to   { opacity: 1; transform: translateX(-50%) translateY(0) }
        }
      `}</style>
    </div>
  )
}
