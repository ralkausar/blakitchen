export const metadata = {
  title: 'Syarat dan Ketentuan',
  description: 'Syarat dan ketentuan penggunaan layanan pre-order Blakitchen.',
}

export default function SyaratKetentuanPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF5', paddingTop: '100px', paddingBottom: '60px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1A1A1A', marginBottom: '8px' }}>Syarat dan Ketentuan</h1>
        <p style={{ color: '#9CA3AF', fontSize: '14px', marginBottom: '40px' }}>Terakhir diperbarui: Juli 2026</p>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>1. Sistem Pre-Order</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Blakitchen mengoperasikan sistem pre-order di mana pelanggan melakukan pemesanan dan pembayaran
            di muka sebelum produksi dimulai. Slot pre-order terbatas dan ditutup pada waktu yang ditetapkan.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>2. Pembayaran</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Pembayaran dilakukan melalui transfer bank ke rekening yang tercantum di halaman pemesanan.
            Bukti transfer wajib diunggah saat checkout. Pesanan hanya akan diproses setelah pembayaran
            diverifikasi oleh admin (biasanya dalam 1×24 jam).
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>3. Pembatalan dan Refund</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Pembatalan dapat dilakukan maksimal 24 jam setelah pemesanan dan sebelum status berubah ke
            "Sedang Diproses". Refund diproses dalam 3–5 hari kerja ke rekening yang sama dengan pembayaran.
            Pesanan yang sudah dalam status "Sedang Diproses" atau lebih lanjut tidak dapat dibatalkan.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>4. Pengambilan dan Pengiriman</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Tanggal pengambilan yang dipilih adalah estimasi. Blakitchen akan mengkonfirmasi tanggal
            final melalui WhatsApp. Untuk pengiriman, biaya jasa antar dihitung terpisah dan dikonfirmasi
            oleh admin setelah pesanan dibuat.
          </p>
        </section>

        <section>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A', marginBottom: '12px' }}>5. Keamanan Pangan</h2>
          <p style={{ color: '#374151', lineHeight: '1.8', fontSize: '15px' }}>
            Produk Blakitchen diproduksi di dapur rumahan yang menjaga standar kebersihan. Produk
            mengandung bahan-bahan umum termasuk kemungkinan alergen seperti gluten, telur, susu, dan
            kacang. Mohon hubungi kami sebelum memesan jika Anda memiliki alergi makanan.
          </p>
        </section>
      </div>
    </div>
  )
}
