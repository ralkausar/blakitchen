'use client'
import { useState, useEffect } from 'react'

const content = {
  ID: {
    title: 'Pusat Bantuan',
    subtitle: 'Semua yang perlu kamu tahu tentang website Blakitchen',
    tabPanduan: '📖 Panduan Halaman',
    tabFaq: '❓ FAQ',
    panduan: [
      { icon: '🏠', title: 'Beranda', desc: 'Halaman utama yang menampilkan info lokasi aktif, menu unggulan, testimoni pelanggan, dan link media sosial Blakitchen.' },
      { icon: '🍱', title: 'Menu', desc: 'Lihat seluruh katalog menu tersedia. Klik menu untuk melihat detail, lalu tambahkan ke keranjang dengan tombol "+ Tambah".' },
      { icon: '🛒', title: 'Keranjang (CART)', desc: 'Ringkasan item yang sudah dipilih. Kamu bisa ubah jumlah atau hapus item sebelum lanjut ke formulir pemesanan.' },
      { icon: '📝', title: 'Cara Memesan', desc: 'Panduan lengkap alur pemesanan dari memilih menu hingga mengunggah bukti pembayaran step by step.' },
      { icon: '🔍', title: 'Cek Pesanan', desc: 'Masukkan kode pesanan (format BLK-YYYYMMDD-XXXX) untuk melihat status pesananmu secara real-time.' },
      { icon: '💬', title: 'Asisten Virtual (Chat)', desc: 'Tombol chat di pojok kanan bawah. Tanyakan apa saja seputar menu, harga, jadwal pre-order, dan cara pembayaran.' },
    ],
    faqs: [
      { q: 'Bagaimana cara memesan?', a: 'Pilih menu → tambahkan ke keranjang → klik CART Keranjang → isi formulir data diri → unggah bukti pembayaran → selesai.' },
      { q: 'Di mana saya bisa melihat status pesanan?', a: 'Buka halaman "Cek Pesanan" di navbar, lalu masukkan kode pesanan format BLK-YYYYMMDD-XXXX.' },
      { q: 'Apa bedanya lokasi Malaysia dan Indonesia?', a: 'Malaysia menggunakan RM dan Touch n Go, Indonesia menggunakan Rp dan transfer BCA. Lokasi aktif ditampilkan di navbar.' },
      { q: 'Kapan jadwal pre-order dibuka?', a: 'Jadwal pre-order terbatas setiap minggu. Pantau info terbaru melalui Instagram @blakitchen.my.' },
      { q: 'Bagaimana cara melakukan pembayaran?', a: 'Setelah mengisi formulir pesanan, lakukan pembayaran sesuai info yang tertera, lalu unggah bukti pembayaran.' },
      { q: 'Berapa lama pesanan diproses?', a: 'Setelah bukti pembayaran diverifikasi admin, pesanan akan diproses dan status diperbarui di halaman Cek Pesanan.' },
      { q: 'Apakah bisa memesan dari lokasi yang tidak aktif?', a: 'Tidak bisa. Menu hanya bisa dipesan sesuai lokasi aktif yang ditampilkan di navbar.' },
      { q: 'Bagaimana jika saya lupa kode pesanan?', a: 'Hubungi admin Blakitchen melalui WhatsApp dengan menyebutkan nama dan tanggal pemesanan.' },
    ],
    contactText: 'Masih ada pertanyaan?',
    contactSub: 'Hubungi kami atau gunakan asisten virtual di pojok kanan bawah',
    contactBtn: '📸 Hubungi via Instagram',
  },
  MY: {
    title: 'Pusat Bantuan',
    subtitle: 'Semua yang perlu anda tahu tentang laman web Blakitchen',
    tabPanduan: '📖 Panduan Halaman',
    tabFaq: '❓ Soalan Lazim',
    panduan: [
      { icon: '🏠', title: 'Laman Utama', desc: 'Halaman utama yang memaparkan maklumat lokasi aktif, menu pilihan, testimoni pelanggan, dan pautan media sosial Blakitchen.' },
      { icon: '🍱', title: 'Menu', desc: 'Lihat semua katalog menu yang tersedia. Klik menu untuk melihat butiran, kemudian tambah ke troli dengan butang "+ Tambah".' },
      { icon: '🛒', title: 'Troli (CART)', desc: 'Ringkasan item yang telah dipilih. Anda boleh ubah kuantiti atau padam item sebelum meneruskan ke borang pesanan.' },
      { icon: '📝', title: 'Cara Tempah', desc: 'Panduan lengkap alur pemesanan dari memilih menu hingga memuat naik bukti pembayaran langkah demi langkah.' },
      { icon: '🔍', title: 'Semak Tempahan', desc: 'Masukkan kod pesanan (format BLK-YYYYMMDD-XXXX) untuk melihat status tempahan anda secara masa nyata.' },
      { icon: '💬', title: 'Pembantu Maya (Chat)', desc: 'Butang chat di sudut kanan bawah. Tanya apa sahaja tentang menu, harga, jadual pre-order, dan cara pembayaran.' },
    ],
    faqs: [
      { q: 'Bagaimana cara membuat tempahan?', a: 'Pilih menu → tambah ke troli → klik CART Troli → isi borang maklumat diri → muat naik bukti pembayaran → selesai.' },
      { q: 'Di mana saya boleh melihat status tempahan?', a: 'Buka halaman "Semak Tempahan" di navbar, kemudian masukkan kod pesanan format BLK-YYYYMMDD-XXXX.' },
      { q: 'Apa beza lokasi Malaysia dan Indonesia?', a: 'Malaysia menggunakan RM dan Touch n Go, Indonesia menggunakan Rp dan pindahan BCA. Lokasi aktif dipaparkan di navbar.' },
      { q: 'Bila jadual pre-order dibuka?', a: 'Jadual pre-order terhad setiap minggu. Pantau maklumat terkini melalui Instagram @blakitchen.my.' },
      { q: 'Bagaimana cara membuat pembayaran?', a: 'Selepas mengisi borang pesanan, buat pembayaran mengikut maklumat yang tertera, kemudian muat naik bukti pembayaran.' },
      { q: 'Berapa lama pesanan diproses?', a: 'Selepas bukti pembayaran disahkan admin, pesanan akan diproses dan status akan dikemas kini di halaman Semak Tempahan.' },
      { q: 'Bolehkah saya membuat pesanan dari lokasi yang tidak aktif?', a: 'Tidak boleh. Menu hanya boleh dipesan mengikut lokasi aktif yang dipaparkan di navbar.' },
      { q: 'Apa yang perlu saya lakukan jika terlupa kod pesanan?', a: 'Hubungi admin Blakitchen melalui WhatsApp dengan menyebutkan nama dan tarikh pemesanan.' },
    ],
    contactText: 'Masih ada soalan?',
    contactSub: 'Hubungi kami atau gunakan pembantu maya di sudut kanan bawah',
    contactBtn: '📸 Hubungi via Instagram',
  }
}

export default function HelpPage() {
  const [activeTab, setActiveTab] = useState('panduan')
  const [openFaq, setOpenFaq] = useState(null)
  const [lang, setLang] = useState('ID')

  useEffect(() => {
    fetch('/api/locations')
      .then(r => r.json())
      .then(d => {
        if (d.location?.name === 'Malaysia') setLang('MY')
        else setLang('ID')
      })
      .catch(() => setLang('ID'))
  }, [])

  const t = content[lang]

  return (
    <div style={{ backgroundColor: '#FFFBF5', minHeight: '100vh', padding: '40px 24px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>🙋</div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1a1a1a', marginBottom: '8px' }}>{t.title}</h1>
          <p style={{ fontSize: '13px', color: '#6B7280' }}>{t.subtitle}</p>
        </div>

        {/* Tab */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', backgroundColor: '#F3F4F6', borderRadius: '12px', padding: '4px' }}>
          {[
            { key: 'panduan', label: t.tabPanduan },
            { key: 'faq', label: t.tabFaq },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', fontSize: '13px', fontWeight: '700', cursor: 'pointer', backgroundColor: activeTab === tab.key ? '#F97316' : 'transparent', color: activeTab === tab.key ? '#fff' : '#6B7280', transition: 'all 0.2s' }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Panduan */}
        {activeTab === 'panduan' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            {t.panduan.map((item, i) => (
              <div key={i} style={{ backgroundColor: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <div style={{ fontSize: '28px', marginBottom: '10px' }}>{item.icon}</div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a1a', marginBottom: '8px' }}>{item.title}</div>
                <div style={{ fontSize: '13px', color: '#6B7280', lineHeight: '1.6' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        )}

        {/* FAQ */}
        {activeTab === 'faq' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {t.faqs.map((item, i) => (
              <div key={i} style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: '100%', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#1a1a1a' }}>❓ {item.q}</span>
                  <span style={{ fontSize: '18px', color: '#F97316', transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(45deg)' : 'rotate(0)', flexShrink: 0, marginLeft: '12px' }}>+</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: '0 20px 16px', fontSize: '13px', color: '#6B7280', lineHeight: '1.7' }}>
                    💡 {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Bantuan lebih */}
        <div style={{ marginTop: '40px', textAlign: 'center', backgroundColor: '#FFF7ED', borderRadius: '16px', padding: '24px' }}>
          <div style={{ fontSize: '14px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px' }}>{t.contactText}</div>
          <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '16px' }}>{t.contactSub}</div>
          <a href="https://instagram.com/blakitchen.my" target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#F97316', color: '#fff', padding: '10px 24px', borderRadius: '20px', fontSize: '13px', fontWeight: '700', textDecoration: 'none' }}>
            {t.contactBtn}
          </a>
        </div>

      </div>
    </div>
  )
}
