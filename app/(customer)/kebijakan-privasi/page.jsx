export const metadata = {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi Blakitchen — bagaimana kami mengelola data pelanggan.',
}

export default function KebijakanPrivasiPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF5', paddingTop: '100px', paddingBottom: '60px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1A1A1A', marginBottom: '8px' }}>Kebijakan Privasi</h1>
        <p style={{ color: '#9CA3AF', fontSize: '14px', marginBottom: '40px' }}>Terakhir diperbarui: Juli 2026</p>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>1. Data yang Kami Kumpulkan</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Kami mengumpulkan data yang Anda berikan saat melakukan pemesanan, yaitu: nama lengkap, nomor WhatsApp,
            negara, alamat pengiriman/pengambilan, dan bukti pembayaran. Data ini digunakan semata-mata untuk
            memproses pesanan Anda.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>2. Penggunaan Data</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Data Anda digunakan untuk: memproses dan mengkonfirmasi pesanan, menghubungi Anda mengenai status pesanan
            melalui WhatsApp, dan meningkatkan layanan kami. Kami tidak menjual, menyewakan, atau membagikan data
            pribadi Anda kepada pihak ketiga untuk tujuan pemasaran.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>3. Penyimpanan Data</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Data pesanan disimpan di server aman Supabase (infrastruktur AWS) dan dijaga kerahasiaannya.
            Bukti pembayaran disimpan di penyimpanan terenkripsi dan hanya dapat diakses oleh admin terverifikasi.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>4. Hak Anda</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Anda berhak meminta akses, koreksi, atau penghapusan data Anda dengan menghubungi kami melalui WhatsApp.
            Permintaan akan diproses dalam 7 hari kerja.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>5. Kontak</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Untuk pertanyaan mengenai kebijakan privasi ini, hubungi kami melalui halaman{' '}
            <a href="/help" style={{ color: '#F97316', textDecoration: 'underline' }}>Bantuan</a>.
          </p>
        </section>
      </div>
    </div>
  )
}
