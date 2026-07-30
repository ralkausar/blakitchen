'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useCartStore from '@/store/cartStore'
import { useTranslation } from '@/lib/translations'

export default function OrderPage() {
  const router = useRouter()
  const { items, clearCart } = useCartStore()
  const [location, setLocation] = useState(null)
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [form, setForm] = useState({ nama: '', whatsapp: '', negara: '', alamat: '', catatan: '', buktiFile: null, pickupDate: '' })
  const [errors, setErrors] = useState({})
  const [serverOrderCode, setServerOrderCode] = useState(null)

  const t = useTranslation(location)

  useEffect(() => {
    setMounted(true)
    fetch('/api/locations').then(r => r.json()).then(data => {
      setLocation(data.location || null)
    }).catch(() => setLocation(null))
  }, [])

  const currency = location?.currency === 'RM' ? 'RM' : 'Rp'

  const formatPrice = (val) => {
    if (currency === 'RM') return 'RM ' + Number(val).toFixed(2)
    return 'Rp ' + Number(val).toLocaleString('id-ID')
  }

  const renderPaymentInfo = (text, opts = {}) => {
    if (!text) return null
    const clean = text.replace(/\\n/g, '\n').replace(/\n{2,}/g, '\n')
    const lines = clean.split('\n').map(l => l.trim()).filter(Boolean)
    const noteKeywords = ['harga belum', 'ongkir', 'ongkos kirim']
    const mainLines = lines.filter(l => !noteKeywords.some(k => l.toLowerCase().includes(k)))
    const noteLines = lines.filter(l => noteKeywords.some(k => l.toLowerCase().includes(k)))
    const mainColor = opts.mainColor || '#374151'
    const noteColor = opts.noteColor || '#9CA3AF'
    return (
      <>
        {mainLines.map((line, i) => (
          <div key={'m' + i} style={{ color: mainColor, fontWeight: i === 0 ? '700' : '500', fontSize: opts.fontSize || '13px', lineHeight: '1.6' }}>{line}</div>
        ))}
        {noteLines.length > 0 && (
          <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed ' + (opts.borderColor || '#E5E7EB') }}>
            {noteLines.map((line, i) => (
              <div key={'n' + i} style={{ color: noteColor, fontSize: '11px', fontStyle: 'italic', lineHeight: '1.5' }}>{line}</div>
            ))}
          </div>
        )}
      </>
    )
  }

  const totalPrice = items.reduce((sum, item) => {
    const price = currency === 'RM' ? (item.price_rm || item.price_my) : (item.price_rp || item.price_id)
    return sum + (price || 0) * item.qty
  }, 0)

  const handleChange = (e) => {
    let value = e.target.value
    if (e.target.name === 'nama') {
      value = value.replace(/[^a-zA-Z\s.'-]/g, '')
    }
    if (e.target.name === 'whatsapp') {
      value = value.replace(/[^0-9+]/g, '')
      value = value.replace(/(?!^)\+/g, '')
    }
    setForm({ ...form, [e.target.name]: value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setForm({ ...form, buktiFile: file })
    setErrors({ ...errors, buktiFile: '' })
    const reader = new FileReader()
    reader.onloadend = () => setPreviewImage(reader.result)
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const newErrors = {}
    if (!form.nama.trim()) newErrors.nama = t.order_err_nama
    if (!form.whatsapp.trim()) newErrors.whatsapp = t.order_err_whatsapp
    else if (form.whatsapp.replace(/[^0-9]/g, '').length < 8) newErrors.whatsapp = t.order_err_whatsapp_invalid
    if (!form.negara) newErrors.negara = t.order_err_negara
    if (!form.buktiFile) newErrors.buktiFile = t.order_err_bukti
    if (!form.pickupDate) {
      newErrors.pickupDate = t.order_err_tanggal
    } else {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const selected = new Date(form.pickupDate)
      if (selected < today) newErrors.pickupDate = 'Tanggal tidak boleh di masa lalu'
    }
    if (!form.alamat.trim()) newErrors.alamat = t.order_err_alamat
    if (items.length === 0) newErrors.items = t.order_err_items
    return newErrors
  }

  const handleSubmit = async () => {
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }

    const countryMismatch = (location?.currency === 'RM' && form.negara !== 'MY') || (location?.currency === 'Rp' && form.negara !== 'ID')
    if (countryMismatch) {
      setErrors({ negara: t.order_err_negara_mismatch_prefix + (location?.currency === 'RM' ? 'Malaysia' : 'Indonesia') })
      return
    }

    setLoading(true)
    try {
      // ── Langkah 1: Upload bukti pembayaran dulu (tanpa order code → pakai temp name) ──
      // Sebenarnya: buat order dulu di server → server return order_code → baru upload
      // Namun API upload memerlukan orderCode. Solusi: kirim order tanpa bukti_url dulu,
      // dapatkan code dari server, lalu upload, lalu update bukti_url.
      // Untuk simplisitas (tanpa endpoint PATCH), kita kirim bukti setelah dapat code:

      // ── Langkah 1: Buat order di server (server generate code & hitung harga) ──
      const orderPayload = {
        customer_name: form.nama.trim(),
        customer_whatsapp: form.whatsapp.trim(),
        customer_country: form.negara,
        notes: form.catatan.trim(),
        pickup_date: form.pickupDate,
        address: form.alamat.trim(),
        location_id: location?.id,
        bukti_url: '__PENDING__',  // placeholder; akan di-update setelah upload
        items: items.map(item => ({
          menu_id: item.id,
          menu_name: item.name,
          qty: item.qty,
          note: item.note || null
          // ⚠️ Harga & currency TIDAK dikirim — server hitung dari DB
        }))
      }

      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok) {
        alert(t.order_err_submit_prefix + (orderData.error || t.order_err_submit_default))
        return
      }

      const code = orderData.order?.order_code
      setServerOrderCode(code)

      // ── Langkah 2: Upload bukti menggunakan code dari server ──
      if (form.buktiFile && code) {
        const formDataUpload = new FormData()
        formDataUpload.append('file', form.buktiFile)
        formDataUpload.append('orderCode', code)
        const uploadRes = await fetch('/api/upload-bukti', { method: 'POST', body: formDataUpload })
        if (!uploadRes.ok) {
          console.warn('Upload bukti gagal tapi order sudah dibuat:', code)
        } else {
          const uploadData = await uploadRes.json()
          await fetch('/api/orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ order_code: code, bukti_url: uploadData.url })
          })
        }
      }

      clearCart()
      router.push('/order/sukses?code=' + code)
    } catch (err) {
      console.error(err)
      alert(t.order_err_koneksi)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF5', paddingTop: '80px', paddingBottom: '60px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1A1A1A', marginBottom: '6px' }}>{t.order_title}</h1>
          <p style={{ color: '#6B7280', fontSize: '15px' }}>{t.order_subtitle}</p>
        </div>

        {location && (
          <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: '12px', padding: '12px 16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '18px', lineHeight: '1' }}>{location.currency === 'RM' ? '🇲🇾' : '🇮🇩'}</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#92400E', fontSize: '14px', fontWeight: '700', marginBottom: '4px' }}>{t.order_melayani} {location.currency === 'RM' ? 'Malaysia' : 'Indonesia'}</div>
              {renderPaymentInfo(location.payment_info, { mainColor: '#92400E', noteColor: '#B45309', borderColor: '#FED7AA', fontSize: '13px' })}
            </div>
          </div>
        )}

        <div className="order-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: '24px' }}>
          <style>{`
            @media (min-width: 800px) {
              .order-grid { grid-template-columns: 1fr 400px !important; }
            }
          `}</style>
          <div>
            {/* ── DATA DIRI ── */}
            <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', marginBottom: '20px', boxShadow: '0 2px 16px rgba(0,0,0,0.05)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', marginBottom: '20px' }}>📋 {t.order_data_diri}</h2>

              <div style={{ marginBottom: '16px' }}>
                <label htmlFor="field-nama" style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>{t.order_nama} <span style={{ color: '#F97316' }}>*</span></label>
                <input id="field-nama" name="nama" autoComplete="name" aria-required="true" aria-invalid={!!errors.nama} value={form.nama} onChange={handleChange} placeholder={t.order_nama_placeholder} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid ' + (errors.nama ? '#EF4444' : '#E5E7EB'), borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }} />
                {errors.nama && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.nama}</p>}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>{t.order_whatsapp} <span style={{ color: '#F97316' }}>*</span></label>
                <input
                  id="field-whatsapp"
                  type="tel"
                  name="whatsapp"
                  value={form.whatsapp}
                  onChange={handleChange}
                  inputMode="tel"
                  autoComplete="tel"
                  aria-required="true"
                  aria-invalid={!!errors.whatsapp}
                  aria-describedby={errors.whatsapp ? 'err-whatsapp' : undefined}
                  placeholder={t.order_whatsapp_placeholder}
                  style={{ width: '100%', padding: '11px 14px', border: '1.5px solid ' + (errors.whatsapp ? '#EF4444' : '#E5E7EB'), borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                />
                {errors.whatsapp && <p id='err-whatsapp' role='alert' style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.whatsapp}</p>}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>{t.order_negara} <span style={{ color: '#F97316' }}>*</span></label>
                <select name="negara" value={form.negara} onChange={handleChange} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid ' + (errors.negara ? '#EF4444' : '#E5E7EB'), borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', background: '#fff' }}>
                  <option value="">{t.order_pilih_negara}</option>
                  <option value="MY">🇲🇾 Malaysia</option>
                  <option value="ID">🇮🇩 Indonesia</option>
                </select>
                {errors.negara && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.negara}</p>}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  {t.order_alamat} <span style={{ color: '#F97316' }}>*</span>
                </label>
                <textarea
                  id="field-alamat" name="alamat" autoComplete="street-address" aria-required="true"
                  rows={3}
                  placeholder={t.order_alamat_placeholder}
                  value={form.alamat}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '11px 14px', border: '1.5px solid ' + (errors.alamat ? '#EF4444' : '#E5E7EB'), borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }}
                />
                {errors.alamat && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.alamat}</p>}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  {t.order_tanggal} <span style={{ color: '#F97316' }}>*</span>
                </label>
                <input
                  type="date"
                  name="pickupDate"
                  min={new Date().toISOString().split('T')[0]}
                  min={new Date().toISOString().split('T')[0]}
                  value={form.pickupDate}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '11px 14px', border: '1.5px solid ' + (errors.pickupDate ? '#EF4444' : '#E5E7EB'), borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box', background: '#fff' }}
                />
                {errors.pickupDate && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '4px' }}>{errors.pickupDate}</p>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>{t.order_catatan}</label>
                <textarea name="catatan" value={form.catatan} onChange={handleChange} placeholder={t.order_catatan_placeholder} rows={3} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }} />
              </div>
            </div>

            {/* ── BUKTI PEMBAYARAN ── */}
            <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 16px rgba(0,0,0,0.05)' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', marginBottom: '8px' }}>💳 {t.order_bukti_pembayaran}</h2>
              <p style={{ color: '#9CA3AF', fontSize: '13px', marginBottom: '16px' }}>{t.order_bukti_sub}</p>

              <label htmlFor="bukti-upload" style={{ display: 'block', border: '2px dashed ' + (errors.buktiFile ? '#EF4444' : '#E5E7EB'), borderRadius: '12px', padding: '24px', textAlign: 'center', cursor: 'pointer', background: '#FAFAFA' }}>
                {previewImage ? (
                  <img src={previewImage} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain', borderRadius: '8px' }} />
                ) : (
                  <>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>📎</div>
                    <p style={{ fontSize: '14px', color: '#6B7280' }}>{t.order_upload_text}</p>
                    <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px' }}>{t.order_upload_format}</p>
                  </>
                )}
              </label>
              <input id="bukti-upload" type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
              {errors.buktiFile && <p style={{ color: '#EF4444', fontSize: '12px', marginTop: '6px' }}>{errors.buktiFile}</p>}
              {previewImage && (
                <button onClick={() => { setPreviewImage(null); setForm({ ...form, buktiFile: null }) }} style={{ marginTop: '8px', background: 'none', border: 'none', color: '#9CA3AF', fontSize: '13px', cursor: 'pointer' }}>
                  {t.order_hapus_upload}
                </button>
              )}

              {/* ── NOTIFIKASI GABUNGAN: JASA ANTAR + CHAT ADMIN ── */}
              {location && location.whatsapp_number ? (
                <div style={{ marginTop: '16px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '12px', padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ fontSize: '20px' }}>💬</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', color: '#166534', fontWeight: '700', marginBottom: '4px' }}>{t.order_hubungi_admin_title}</p>
                      <p style={{ fontSize: '12px', color: '#15803D', marginBottom: '6px' }}>
                        {t.order_hubungi_admin_desc}
                      </p>
                      <p style={{ fontSize: '12px', color: '#15803D', marginBottom: '10px' }}>
                        {t.order_jasa_antar}
                      </p>
                      <a
                        href={
                          'https://wa.me/' +
                          location.whatsapp_number.replace(/[^0-9]/g, '') +
                          '?text=' +
                          encodeURIComponent(
                            t.order_wa_message + (serverOrderCode || '')
                          )
                        }
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: '#22C55E',
                          color: '#fff',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: '700',
                          textDecoration: 'none'
                        }}
                      >
                        {t.order_chat_admin}
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* ── RINGKASAN PESANAN ── */}
          <div>
            <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 16px rgba(0,0,0,0.05)', position: 'sticky', top: '100px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', marginBottom: '20px' }}>🛒 {t.order_ringkasan}</h2>

              {location && location.payment_info && (
                <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '10px', padding: '14px', marginBottom: '20px' }}>
                  <p style={{ fontSize: '12px', fontWeight: '700', color: '#6B7280', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t.order_info_pembayaran}</p>
                  <div style={{ marginBottom: '8px' }}>{renderPaymentInfo(location.payment_info)}</div>
                  <p style={{ fontSize: '12px', color: '#9CA3AF' }}>{serverOrderCode ? <>{t.order_kode_pesanan_label}: <span style={{ fontFamily: 'monospace', fontWeight: '700', color: '#F97316' }}>{serverOrderCode}</span></> : <span style={{color:'#9CA3AF', fontSize:'11px'}}>{t.order_kode_muncul_setelah_submit || 'Kode pesanan muncul setelah submit'}</span>}</p>
                </div>
              )}

              {errors.items && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '12px', marginBottom: '16px' }}>
                  <p style={{ color: '#EF4444', fontSize: '13px' }}>{errors.items}</p>
                </div>
              )}

              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <p style={{ fontSize: '32px', marginBottom: '8px' }}>🛒</p>
                  <p style={{ color: '#9CA3AF', fontSize: '14px' }}>{t.order_keranjang_kosong}</p>
                  <button onClick={() => router.push('/menu')} style={{ marginTop: '16px', padding: '10px 20px', background: '#F97316', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' }}>{t.order_lihat_menu}</button>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    {items.map((item) => {
                      const price = currency === 'RM' ? (item.price_rm || item.price_my) : (item.price_rp || item.price_id)
                      return (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '12px', marginBottom: '12px', borderBottom: '1px solid #F3F4F6' }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '14px', fontWeight: '600', color: '#1A1A1A', marginBottom: '2px' }}>{item.name}</p>
                            <p style={{ color: '#9CA3AF', fontSize: '13px' }}>x{item.qty}{item.note ? ' · ' + item.note : ''}</p>
                          </div>
                          <p style={{ fontSize: '14px', fontWeight: '700', color: '#374151' }}>{formatPrice((price || 0) * item.qty)}</p>
                        </div>
                      )
                    })}
                  </div>
                  <div style={{ borderTop: '2px solid #F3F4F6', paddingTop: '16px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '15px', fontWeight: '600', color: '#374151' }}>{t.order_total}</span>
                    <span style={{ fontSize: '20px', fontWeight: '800', color: '#F97316' }}>{formatPrice(totalPrice)}</span>
                  </div>
                  <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', padding: '14px', background: loading ? '#FED7AA' : '#F97316', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer' }}>
                    {loading ? t.order_memproses : t.order_kirim + ' →'}
                  </button>
                  <p style={{ textAlign: 'center', color: '#9CA3AF', fontSize: '12px', marginTop: '12px' }}>{t.order_admin_hubungi}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}