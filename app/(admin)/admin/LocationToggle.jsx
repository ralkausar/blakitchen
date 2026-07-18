'use client'

import { useState, useEffect } from 'react'

export default function LocationToggle() {
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [switching, setSwitching] = useState(false)
  const [error, setError] = useState('')
  const [pendingLocation, setPendingLocation] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const fetchLocations = async () => {
    setError('')
    try {
      const res = await fetch('/api/admin/locations')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memuat lokasi')
      setLocations(data.locations)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const openConfirm = (loc) => {
    if (loc.is_active || switching) return
    setPendingLocation(loc)
    setShowModal(true)
  }

  const closeConfirm = () => {
    if (switching) return
    setShowModal(false)
    setPendingLocation(null)
  }

  const confirmSwitch = async () => {
    if (!pendingLocation) return
    setSwitching(true)
    setError('')
    try {
      const res = await fetch('/api/admin/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: pendingLocation.id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal mengganti lokasi')
      await fetchLocations()
      setShowModal(false)
      setPendingLocation(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSwitching(false)
    }
  }

  if (loading) {
    return (
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
        <p style={{ fontSize: '13px', color: '#9CA3AF' }}>Memuat data lokasi...</p>
      </div>
    )
  }

  return (
    <>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
        <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#1A1A1A', marginBottom: '4px' }}>Lokasi Aktif</h2>
        <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '16px' }}>
          Menentukan mata uang & bahasa yang dilihat customer di seluruh website.
        </p>

        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '10px 12px', marginBottom: '14px', fontSize: '13px', color: '#DC2626' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          {locations.map((loc) => (
            <button
              key={loc.id}
              onClick={() => openConfirm(loc)}
              disabled={switching}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '12px',
                border: loc.is_active ? '2px solid #F97316' : '1.5px solid #E5E7EB',
                background: loc.is_active ? '#FFF7ED' : '#fff',
                cursor: switching ? 'default' : 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#1A1A1A' }}>
                  {loc.name === 'Malaysia' ? '🇲🇾' : '🇮🇩'} {loc.name}
                </span>
                {loc.is_active && (
                  <span style={{ fontSize: '10px', fontWeight: '700', color: '#F97316', background: '#FFEDD5', padding: '2px 8px', borderRadius: '999px' }}>
                    AKTIF
                  </span>
                )}
              </div>
              <div style={{ fontSize: '12px', color: '#9CA3AF' }}>{loc.currency}</div>
            </button>
          ))}
        </div>
      </div>

      {showModal && pendingLocation && (
        <div
          onClick={closeConfirm}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(26,26,26,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '20px', animation: 'blkFadeIn 0.15s ease',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: '20px', padding: '28px',
              width: '100%', maxWidth: '380px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
              animation: 'blkPopIn 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: '#FFF7ED', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '28px', marginBottom: '16px',
            }}>
              {pendingLocation.name === 'Malaysia' ? '🇲🇾' : '🇮🇩'}
            </div>

            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#1A1A1A', marginBottom: '8px' }}>
              Aktifkan lokasi {pendingLocation.name}?
            </h3>
            <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: '1.6', marginBottom: '24px' }}>
              Customer akan langsung melihat harga dalam <strong>{pendingLocation.currency}</strong> dan
              {' '}bahasa <strong>{pendingLocation.currency === 'RM' ? 'Melayu' : 'Indonesia'}</strong> di seluruh website.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={closeConfirm}
                disabled={switching}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px',
                  border: '1.5px solid #E5E7EB', background: '#fff',
                  fontSize: '14px', fontWeight: '600', color: '#374151',
                  cursor: switching ? 'default' : 'pointer',
                }}
              >
                Batal
              </button>
              <button
                onClick={confirmSwitch}
                disabled={switching}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px', border: 'none',
                  background: switching ? '#FDBA74' : '#F97316', color: '#fff',
                  fontSize: '14px', fontWeight: '700',
                  cursor: switching ? 'default' : 'pointer',
                }}
              >
                {switching ? 'Mengganti...' : 'Ya, Aktifkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes blkFadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes blkPopIn { from { opacity: 0; transform: scale(0.92) translateY(8px) } to { opacity: 1; transform: scale(1) translateY(0) } }
      `}</style>
    </>
  )
}
