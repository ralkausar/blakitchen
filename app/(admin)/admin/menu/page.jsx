'use client'
import { useState, useEffect } from 'react'

const CATEGORIES = [
  { value: 'makanan_berat',   label: 'Makanan Berat' },
  { value: 'makanan_ringan',  label: 'Makanan Ringan' },
  { value: 'makanan_penutup', label: 'Makanan Penutup' },
  { value: 'minuman',         label: 'Minuman' },
]

const EMPTY_FORM = {
  name: '', description: '', price_my: '', price_id: '',
  category: 'makanan_berat', image_url: '', is_available: true,
  countries: ['ID', 'MY'] // default: tersedia di kedua negara
}

const statusBadge = (available) => ({
  display: 'inline-block', padding: '2px 10px', borderRadius: '999px',
  fontSize: '11px', fontWeight: '700',
  background: available ? '#ECFDF5' : '#FEF2F2',
  color: available ? '#10B981' : '#EF4444',
})

const countryBadge = (code) => ({
  display: 'inline-block', padding: '2px 8px', borderRadius: '999px',
  fontSize: '10px', fontWeight: '700',
  background: code === 'MY' ? '#FFF7ED' : '#EFF6FF',
  color: code === 'MY' ? '#EA580C' : '#2563EB',
})

export default function MenuAdminPage() {
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [previewImg, setPreviewImg] = useState('')
  const [imageUrls, setImageUrls] = useState([])

  const fetchMenus = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/menus')
    const data = await res.json()
    setMenus(data.menus || [])
    setLoading(false)
  }

  useEffect(() => { fetchMenus() }, [])

  const toggleCountry = (code) => {
    setForm(prev => {
      const already = prev.countries.includes(code)
      // Minimal harus 1 negara dipilih
      if (already && prev.countries.length === 1) return prev
      return {
        ...prev,
        countries: already
          ? prev.countries.filter(c => c !== code)
          : [...prev.countries, code]
      }
    })
  }

  const openAdd = () => {
    setEditTarget(null); setForm(EMPTY_FORM); setError('')
    setPreviewImg(''); setImageUrls([]); setShowForm(true)
  }
  const openEdit = (menu) => {
    setEditTarget(menu)
    setForm({
      name: menu.name, description: menu.description || '',
      price_my: menu.price_my, price_id: menu.price_id,
      category: menu.category, image_url: menu.image_url || '',
      is_available: menu.is_available,
      countries: menu.countries || ['ID', 'MY']
    })
    setPreviewImg(menu.image_url || '')
    setImageUrls(menu.image_urls || [])
    setError(''); setShowForm(true)
  }
  const closeForm = () => { setShowForm(false); setEditTarget(null) }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploadingImg(true)
    const uploaded = []
    for (const file of files) {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload-menu-image', { method: 'POST', body: fd })
      const data = await res.json()
      if (res.ok) uploaded.push(data.url)
      else setError(data.error || 'Gagal upload: ' + file.name)
    }
    if (uploaded.length > 0) {
      setImageUrls(prev => {
        const updated = [...prev, ...uploaded]
        setForm(f => ({ ...f, image_url: updated[0], image_urls: updated }))
        return updated
      })
      setPreviewImg(uploaded[0])
    }
    setUploadingImg(false)
    e.target.value = ''
  }

  const removeImage = (idx) => {
    setImageUrls(prev => {
      const updated = prev.filter((_, i) => i !== idx)
      setForm(f => ({ ...f, image_url: updated[0] || '', image_urls: updated }))
      setPreviewImg(updated[0] || '')
      return updated
    })
  }

  const handleSave = async () => {
    if (!form.name || !form.price_my || !form.price_id || !form.category) {
      setError('Nama, harga, dan kategori wajib diisi'); return
    }
    if (form.countries.length === 0) {
      setError('Pilih minimal 1 negara'); return
    }
    setSaving(true); setError('')
    const method = editTarget ? 'PUT' : 'POST'
    const url = editTarget ? `/api/admin/menus/${editTarget.id}` : '/api/admin/menus'
    const payload = { ...form, image_urls: imageUrls }
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const data = await res.json()
    if (!res.ok) { setError(data.error || 'Gagal menyimpan'); setSaving(false); return }
    await fetchMenus(); closeForm(); setSaving(false)
  }

  const handleDelete = async (id) => {
    const res = await fetch(`/api/admin/menus/${id}`, { method: 'DELETE' })
    if (res.ok) { await fetchMenus(); setDeleteConfirm(null) }
  }

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = menus.filter(m => m.category === cat.value)
    if (items.length > 0) acc[cat.value] = { label: cat.label, items }
    return acc
  }, {})

  const knownValues = CATEGORIES.map(c => c.value)
  menus.forEach(m => {
    if (!knownValues.includes(m.category)) {
      if (!grouped[m.category]) grouped[m.category] = { label: m.category.toUpperCase(), items: [] }
      grouped[m.category].items.push(m)
    }
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#1A1A1A' }}>Manajemen Menu</h1>
          <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '4px' }}>{menus.length} produk terdaftar</p>
        </div>
        <button onClick={openAdd} style={{ padding: '10px 20px', background: '#F97316', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
          + Tambah Menu
        </button>
      </div>

      {loading ? <p style={{ color: '#9CA3AF', fontSize: '13px' }}>Memuat...</p> : (
        Object.entries(grouped).map(([catValue, { label, items }]) => (
          <div key={catValue} style={{ marginBottom: '28px' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
              {label}
            </div>
            <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
              {items.map((menu, i) => (
                <div key={menu.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 18px', borderBottom: i < items.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0, overflow: 'hidden' }}>
                    {menu.image_url
                      ? <img src={menu.image_url} alt={menu.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : '🍱'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '14px', fontWeight: '700', color: '#1A1A1A' }}>{menu.name}</span>
                      <span style={statusBadge(menu.is_available)}>{menu.is_available ? 'Tersedia' : 'Habis'}</span>
                      {/* Badge negara */}
                      {(menu.countries || ['ID', 'MY']).map(code => (
                        <span key={code} style={countryBadge(code)}>
                          {code === 'MY' ? '🇲🇾 MY' : '🇮🇩 ID'}
                        </span>
                      ))}
                    </div>
                    <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>{menu.description}</div>
                    <div style={{ fontSize: '12px', color: '#F97316', fontWeight: '600', marginTop: '3px' }}>
                      RM {menu.price_my} · Rp {Number(menu.price_id).toLocaleString('id')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => openEdit(menu)} style={{ padding: '7px 14px', background: '#EFF6FF', color: '#3B82F6', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>Edit</button>
                    <button onClick={() => setDeleteConfirm(menu)} style={{ padding: '7px 14px', background: '#FEF2F2', color: '#EF4444', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Modal Form Tambah/Edit */}
      {showForm && (
        <div onClick={closeForm} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontSize: '17px', fontWeight: '700', color: '#1A1A1A', marginBottom: '20px' }}>
              {editTarget ? 'Edit Menu' : 'Tambah Menu Baru'}
            </h2>

            {error && <div style={{ background: '#FEF2F2', color: '#DC2626', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>{error}</div>}

            {/* Field teks biasa */}
            {[
              { label: 'Nama Menu *', key: 'name', type: 'text', placeholder: 'cth: Cireng Bumbu Rujak' },
              { label: 'Deskripsi', key: 'description', type: 'text', placeholder: 'cth: Cireng crispy dengan bumbu rujak' },
              { label: 'Harga Malaysia (RM) *', key: 'price_my', type: 'number', placeholder: '9.00' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>{f.label}</label>
                <input type={f.type} value={form[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder}
                  style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            ))}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Harga Indonesia (Rp) *</label>
              <input type="text" inputMode="numeric"
                value={form.price_id ? Number(form.price_id).toLocaleString('id-ID') : ''}
                onChange={e => { const raw = e.target.value.replace(/[^0-9]/g, ''); setForm(prev => ({ ...prev, price_id: raw })) }}
                placeholder="28.000"
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
            </div>

            {/* Gambar — sama persis seperti sebelumnya */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Gambar Menu</label>
              {imageUrls.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  {imageUrls.map((url, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      <img src={url} alt="" style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: i === 0 ? '2px solid #F97316' : '2px solid #E5E7EB', display: 'block' }} />
                      {i === 0 && <div style={{ position: 'absolute', bottom: '2px', left: '2px', background: '#F97316', color: '#fff', fontSize: '9px', fontWeight: '700', padding: '1px 4px', borderRadius: '4px' }}>UTAMA</div>}
                      <button onClick={() => removeImage(i)} style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderRadius: '50%', background: '#EF4444', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '10px', lineHeight: '18px', textAlign: 'center', padding: 0 }}>✕</button>
                    </div>
                  ))}
                  <label htmlFor="img-upload" style={{ width: '72px', height: '72px', border: '1.5px dashed #E5E7EB', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#FAFAFA', fontSize: '20px', color: '#9CA3AF' }}>
                    {uploadingImg ? '⏳' : '+'}
                    <span style={{ fontSize: '9px', marginTop: '2px' }}>Tambah</span>
                    <input id="img-upload" type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploadingImg} style={{ display: 'none' }} />
                  </label>
                </div>
              )}
              {imageUrls.length === 0 && (
                <div style={{ border: '1.5px dashed #E5E7EB', borderRadius: '10px', padding: '20px', textAlign: 'center', marginBottom: '8px', background: '#FAFAFA' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🖼️</div>
                  <label htmlFor="img-upload" style={{ fontSize: '12px', color: '#F97316', fontWeight: '600', cursor: 'pointer', display: 'block' }}>
                    {uploadingImg ? 'Mengupload...' : 'Klik untuk upload foto (bisa pilih banyak sekaligus)'}
                  </label>
                  <input id="img-upload" type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploadingImg} style={{ display: 'none' }} />
                  <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '4px' }}>JPG, PNG • Foto pertama jadi foto utama</div>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <div style={{ flex: 1, height: '1px', background: '#E5E7EB' }} />
                <span style={{ fontSize: '11px', color: '#9CA3AF' }}>atau pakai URL</span>
                <div style={{ flex: 1, height: '1px', background: '#E5E7EB' }} />
              </div>
              <input type="text" value={form.image_url} onChange={e => { setForm(prev => ({ ...prev, image_url: e.target.value })); setPreviewImg(e.target.value) }}
                placeholder="https://..." style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }} />
            </div>

            {/* Kategori */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Kategori *</label>
              <select value={form.category} onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', outline: 'none', background: '#fff' }}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>

            {/* ─── Pilihan Negara ─────────────────────────────────────────── */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Tersedia di *</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {[{ code: 'ID', label: '🇮🇩 Indonesia' }, { code: 'MY', label: '🇲🇾 Malaysia' }].map(({ code, label }) => {
                  const selected = form.countries.includes(code)
                  return (
                    <button key={code} type="button" onClick={() => toggleCountry(code)}
                      style={{
                        flex: 1, padding: '10px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
                        border: selected ? '2px solid #F97316' : '2px solid #E5E7EB',
                        background: selected ? '#FFF7ED' : '#fff',
                        color: selected ? '#F97316' : '#9CA3AF',
                      }}>
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>
            {/* ─────────────────────────────────────────────────────────────── */}

            {/* Status tersedia */}
            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input type="checkbox" id="is_available" checked={form.is_available}
                onChange={e => setForm(prev => ({ ...prev, is_available: e.target.checked }))}
                style={{ width: '16px', height: '16px', accentColor: '#F97316' }} />
              <label htmlFor="is_available" style={{ fontSize: '13px', fontWeight: '600', color: '#374151' }}>Menu tersedia (tampil di website customer)</label>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={closeForm} style={{ flex: 1, padding: '12px', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}>Batal</button>
              <button onClick={handleSave} disabled={saving}
                style={{ flex: 1, padding: '12px', background: saving ? '#FDBA74' : '#F97316', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: saving ? 'default' : 'pointer' }}>
                {saving ? 'Menyimpan...' : (editTarget ? 'Simpan Perubahan' : 'Tambah Menu')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteConfirm && (
        <div onClick={() => setDeleteConfirm(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '360px', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>🗑️</div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', marginBottom: '8px' }}>Hapus Menu?</h3>
            <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '20px' }}>
              <strong>{deleteConfirm.name}</strong> akan dihapus permanen dan tidak bisa dikembalikan.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ flex: 1, padding: '12px', background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#374151', cursor: 'pointer' }}>Batal</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} style={{ flex: 1, padding: '12px', background: '#EF4444', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}