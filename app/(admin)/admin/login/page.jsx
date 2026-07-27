'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AdminLoginPage() {
  const router = useRouter()
  const [step, setStep] = useState('code') // 'code' | 'login' | 'register'
  const [kitchenCode, setKitchenCode] = useState('')
  const [kitchen, setKitchen] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Register state
  const [regName, setRegName] = useState('')
  const [regSlug, setRegSlug] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regSuccess, setRegSuccess] = useState(false)

  // Langkah 1: cek kode akses
  const handleCheckCode = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`/api/kitchen-lookup?slug=${encodeURIComponent(kitchenCode.trim().toLowerCase())}`)
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Kode akses tidak ditemukan')
        setLoading(false)
        return
      }
      setKitchen(data.kitchen)
      setStep('login')
    } catch {
      setError('Terjadi kesalahan, coba lagi')
    }
    setLoading(false)
  }

  // Langkah 2: login email + password
  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError('Email atau password salah')
      setLoading(false)
      return
    }

    const activateRes = await fetch('/api/admin/activate-kitchen', { method: 'POST' })
    if (!activateRes.ok) {
      setError('Gagal mengaktifkan kitchen, coba lagi')
      setLoading(false)
      return
    }

    router.push('/admin')
    router.refresh()
  }

  // Daftar kitchen baru
  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/register-kitchen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          slug: regSlug.trim().toLowerCase(),
          email: regEmail,
          password: regPassword,
        })
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Gagal mendaftar')
        setLoading(false)
        return
      }
      setRegSuccess(true)
    } catch {
      setError('Terjadi kesalahan, coba lagi')
    }
    setLoading(false)
  }

  const cardStyle = {
    background: '#fff', borderRadius: '16px', padding: '32px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.06)'
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB',
    borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box'
  }

  const btnStyle = (disabled) => ({
    width: '100%', padding: '13px',
    background: disabled ? '#FDBA74' : '#F97316',
    color: '#fff', border: 'none', borderRadius: '10px',
    fontSize: '14px', fontWeight: '700',
    cursor: disabled ? 'default' : 'pointer'
  })

  const ErrorBox = ({ msg }) => msg ? (
    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '10px 12px', marginBottom: '16px', fontSize: '13px', color: '#DC2626' }}>
      {msg}
    </div>
  ) : null

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFFBF5', fontFamily: "'Plus Jakarta Sans', sans-serif", padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>

          <div style={{ fontSize: '20px', fontWeight: '800', color: '#1A1A1A', marginBottom: '4px' }}>
            {step === 'code' && 'Selamat Datang di Kelola Rasantara'}
            {step === 'login' && (<><img src='/logo.png' alt='Blakitchen' style={{ width: '260px', height: '260px', objectFit: 'contain', margin: '0 auto -40px', display: 'block' }} />{kitchen?.name}</>)}
            {step === 'register' && 'Daftar Kitchen Baru'}
          </div>
          <div style={{ fontSize: '13px', color: '#6B7280' }}>
            {step === 'code' && 'Masukkan kode akses untuk mengelola kitchen kamu'}
            {step === 'login' && `Selamat datang di admin ${kitchen?.name}`}
            {step === 'register' && 'Buat akun admin untuk kitchen kamu'}
          </div>
        </div>

        {/* STEP 1: Input kode akses */}
        {step === 'code' && (
          <div style={cardStyle}>
            <form onSubmit={handleCheckCode}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                  Kode Akses Kitchen
                </label>
                <input
                  type="text"
                  value={kitchenCode}
                  onChange={(e) => setKitchenCode(e.target.value)}
                  required
                  placeholder="contoh: blakitchen"
                  style={inputStyle}
                />
              </div>
              <ErrorBox msg={error} />
              <button type="submit" disabled={loading} style={btnStyle(loading)}>
                {loading ? 'Memeriksa...' : 'Lanjutkan →'}
              </button>
            </form>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <button
                onClick={() => { setStep('register'); setError('') }}
                style={{ background: 'none', border: 'none', fontSize: '13px', color: '#F97316', cursor: 'pointer', fontWeight: '600' }}
              >
                + Daftar kitchen baru
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Login email + password */}
        {step === 'login' && (
          <div style={cardStyle}>
            <form onSubmit={handleLogin}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@email.com"
                  style={inputStyle}
                />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  style={inputStyle}
                />
              </div>
              <ErrorBox msg={error} />
              <button type="submit" disabled={loading} style={btnStyle(loading)}>
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
            <button
              onClick={() => { setStep('code'); setError(''); setEmail(''); setPassword('') }}
              style={{ width: '100%', padding: '10px', background: 'transparent', border: 'none', fontSize: '13px', color: '#6B7280', cursor: 'pointer', marginTop: '8px' }}
            >
              ← Ganti kitchen
            </button>
          </div>
        )}

        {/* STEP 3: Register kitchen baru */}
        {step === 'register' && (
          <div style={cardStyle}>
            {regSuccess ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>✅</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', marginBottom: '8px' }}>Pendaftaran Berhasil!</div>
                <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '20px' }}>
                  Kitchen kamu sudah terdaftar. Silakan login dengan kode akses <strong>{regSlug}</strong>.
                </div>
                <button
                  onClick={() => { setStep('code'); setRegSuccess(false); setKitchenCode(regSlug) }}
                  style={{ ...btnStyle(false), width: 'auto', padding: '11px 24px' }}
                >
                  Login Sekarang →
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegister}>
                {[
                  { label: 'Nama Kitchen *', key: 'name', placeholder: 'cth: Blakitchen', value: regName, set: setRegName, type: 'text' },
                  { label: 'Kode Akses (slug) *', key: 'slug', placeholder: 'cth: blakitchen (huruf kecil, tanpa spasi)', value: regSlug, set: setRegSlug, type: 'text' },
                  { label: 'Email Admin *', key: 'email', placeholder: 'admin@email.com', value: regEmail, set: setRegEmail, type: 'email' },
                  { label: 'Password *', key: 'password', placeholder: 'minimal 6 karakter', value: regPassword, set: setRegPassword, type: 'password' },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                    <input
                      type={f.type}
                      value={f.value}
                      onChange={(e) => f.set(e.target.value)}
                      required
                      placeholder={f.placeholder}
                      style={inputStyle}
                    />
                  </div>
                ))}
                <ErrorBox msg={error} />
                <button type="submit" disabled={loading} style={{ ...btnStyle(loading), marginTop: '4px' }}>
                  {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
                </button>
              </form>
            )}
            {!regSuccess && (
              <button
                onClick={() => { setStep('code'); setError('') }}
                style={{ width: '100%', padding: '10px', background: 'transparent', border: 'none', fontSize: '13px', color: '#6B7280', cursor: 'pointer', marginTop: '8px' }}
              >
                ← Kembali ke login
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  )
}