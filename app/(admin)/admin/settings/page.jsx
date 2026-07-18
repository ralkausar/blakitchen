'use client'
import { useState, useEffect } from 'react'

export default function SettingsAdminPage() {
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [forms, setForms] = useState({})
  const [saving, setSaving] = useState({})
  const [success, setSuccess] = useState({})
  const [error, setError] = useState({})

  const fetchSettings = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/settings')
    const data = await res.json()
    const locs = data.locations || []
    setLocations(locs)
    const f = {}
    locs.forEach(l => { f[l.id] = { payment_info: l.payment_info || '', whatsapp_number: l.whatsapp_number || '', pickup_info: l.pickup_info || '' } })
    setForms(f)
    setLoading(false)
  }

  useEffect(() => { fetchSettings() }, [])

  const handleSave = async (id) => {
    setSaving(prev => ({ ...prev, [id]: true }))
    setError(prev => ({ ...prev, [id]: '' }))
    setSuccess(prev => ({ ...prev, [id]: false }))
    const res = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...forms[id] }) })
    const data = await res.json()
    if (!res.ok) { setError(prev => ({ ...prev, [id]: data.error || 'Gagal menyimpan' })) }
    else { setSuccess(prev => ({ ...prev, [id]: true })); setTimeout(() => setSuccess(prev => ({ ...prev, [id]: false })), 3000) }
    setSaving(prev => ({ ...prev, [id]: false }))
  }

  if (loading) return <p style={{ color: '#9CA3AF', fontSize: '13px' }}>Memuat pengaturan...</p>

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#1A1A1A' }}>Pengaturan</h1>
        <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '4px' }}>Kelola info pembayaran, WhatsApp, dan pickup per lokasi</p>
      </div>

      {locations.map(loc => (
        <div key={loc.id} style={{ background: '#fff', borderRadius: '16px', padding: '24px', marginBottom: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <span style={{ fontSize: '22px' }}>{loc.name === 'Malaysia' ? '🇲🇾' : '🇮🇩'}</span>
            <div>
              <div style={{ fontSize: '15px', fontWeight: '700', color: '#1A1A1A' }}>{loc.name}</div>
              <div style={{ fontSize: '11px', color: '#9CA3AF' }}>{loc.currency} · {loc.is_active ? '🟢 Aktif' : '⚪ Tidak Aktif'}</div>
            </div>
          </div>

          {error[loc.id] && <div style={{ background: '#FEF2F2', color: '#DC2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>{error[loc.id]}</div>}
          {success[loc.id] && <div style={{ background: '#ECFDF5', color: '#10B981', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>✅ Pengaturan berhasil disimpan</div>}

          {[
            { label: 'Nomor WhatsApp Admin', key: 'whatsapp_number', placeholder: '+60123456789', hint: 'Nomor yang akan menerima bukti bayar dari customer' },
            { label: 'Info Pembayaran', key: 'payment_info', placeholder: 'Maybank: 1234-5678-9012\nNama: Blakitchen MY', hint: 'Ditampilkan di halaman order customer', multiline: true },
            { label: 'Info Pickup', key: 'pickup_info', placeholder: 'Pickup di Kuala Lumpur - dikonfirmasi via WhatsApp', hint: 'Info lokasi/cara pengambilan pesanan', multiline: true },
          ].map(f => (
            <div key={f.key} style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '4px' }}>{f.label}</label>
              {f.multiline ? (
                <textarea rows={3} value={forms[loc.id]?.[f.key] || ''} onChange={e => setForms(prev => ({ ...prev, [loc.id]: { ...prev[loc.id], [f.key]: e.target.value } }))} placeholder={f.placeholder}
                  style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }} />
              ) : (
                <input type="text" value={forms[loc.id]?.[f.key] || ''} onChange={e => setForms(prev => ({ ...prev, [loc.id]: { ...prev[loc.id], [f.key]: e.target.value } }))} placeholder={f.placeholder}
                  style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
              )}
              {f.hint && <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '3px' }}>{f.hint}</p>}
            </div>
          ))}

          <button onClick={() => handleSave(loc.id)} disabled={saving[loc.id]}
            style={{ padding: '11px 24px', background: saving[loc.id] ? '#FDBA74' : '#F97316', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: saving[loc.id] ? 'default' : 'pointer' }}>
            {saving[loc.id] ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      ))}
    </div>
  )
}
