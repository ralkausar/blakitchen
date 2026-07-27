// Knowledge Base Blakitchen
// PENTING: File ini TIDAK boleh berisi data menu atau harga.
// Menu dan harga diambil real-time dari tabel 'menus' di Supabase.
// File ini hanya berisi informasi umum yang tidak berubah-ubah:
// cara order, FAQ, status pesanan, kontak, dll.

export const documents = [
  {
    content: `Blakitchen adalah UMKM kuliner online yang menjual makanan tradisional Indonesia. 
Didirikan tahun 2020 di Kuala Lumpur, Malaysia. 
Blakitchen melayani WNI perantauan di Kuala Lumpur dan pelanggan lokal Malaysia yang suka masakan Indonesia.
Blakitchen juga beroperasi di Jabodetabek, Indonesia secara bergantian sesuai keberadaan pemilik.
Blakitchen beroperasi dengan sistem pre-order — pelanggan pesan dulu sebelum makanan diproduksi.
Semua menu dibuat fresh setiap sesi pre-order menggunakan bahan-bahan berkualitas tanpa MSG berlebih dan tanpa pengawet.`,
    metadata: { category: 'profil', topic: 'tentang blakitchen' }
  },
  {
    content: `Cara memesan di Blakitchen (sistem pre-order):
1. Buka website Blakitchen dan pilih menu yang diinginkan dari halaman Menu
2. Tambahkan menu ke keranjang belanja (CART/Troli)
3. Klik tombol "Pesan Disini" atau "Tempah di sini"
4. Isi formulir pemesanan: nama lengkap, nomor WhatsApp, pilih negara (Malaysia/Indonesia), alamat lengkap, tanggal pengambilan
5. Upload bukti transfer pembayaran
6. Klik "Kirim Pesanan" — sistem akan membuat kode pesanan unik format BLK-YYYYMMDD-XXXX (contoh: BLK-20260701-4250)
7. Tunggu konfirmasi dari admin via WhatsApp
8. Ambil pesanan sesuai tanggal yang dipilih`,
    metadata: { category: 'cara-order', topic: 'cara pemesanan order' }
  },
  {
    content: `Informasi pembayaran Blakitchen:
Untuk pelanggan Malaysia: transfer ke Maybank rekening 1234-5678-9012 atas nama Blakitchen MY
Untuk pelanggan Indonesia: transfer ke BCA rekening 1234567890 atas nama Blakitchen ID
Setelah transfer, upload foto bukti pembayaran di halaman formulir pemesanan website.
Pembayaran harus dilakukan sebelum pesanan dikonfirmasi oleh admin.`,
    metadata: { category: 'pembayaran', topic: 'info pembayaran rekening transfer' }
  },
  {
    content: `Status pesanan Blakitchen dan artinya:
- MENUNGGU (pending): pesanan masuk, menunggu admin memverifikasi bukti pembayaran
- DIVERIFIKASI (verified): pembayaran sudah dikonfirmasi admin, pesanan akan diproses
- DIPROSES (processing): makanan sedang dalam proses pembuatan
- SIAP DIAMBIL (ready): pesanan sudah jadi dan siap untuk diambil
- SELESAI (completed): pesanan sudah berhasil diambil pelanggan
- DIBATALKAN (cancelled): pesanan dibatalkan

Untuk mengecek status pesanan, buka menu "Cek Pesanan" di website dan masukkan kode pesanan (format BLK-YYYYMMDD-XXXX).`,
    metadata: { category: 'status', topic: 'status pesanan tracking cek kode' }
  },
  {
    content: `Metode pengambilan pesanan Blakitchen:
- Self pickup: pelanggan datang langsung mengambil pesanan ke lokasi yang dikonfirmasi via WhatsApp
- Runner/jasa titip: pelanggan menggunakan jasa kurir pihak ketiga, koordinasi dapat dilakukan langsung dengan admin via WhatsApp, biaya jasa antar dihitung terpisah di luar sistem
Blakitchen tidak menyediakan layanan antar/delivery sendiri.
Lokasi pengambilan akan dikonfirmasi admin via WhatsApp setelah pesanan diverifikasi.
Untuk Malaysia: pickup di area Kuala Lumpur, lokasi dikonfirmasi via WhatsApp.
Untuk Indonesia: pickup di area Jabodetabek, lokasi dikonfirmasi via WhatsApp.`,
    metadata: { category: 'pengambilan', topic: 'cara ambil pesanan delivery pickup runner' }
  },
  {
    content: `Pertanyaan yang sering ditanyakan pelanggan Blakitchen (FAQ):

T: Kapan pre-order dibuka?
J: Jadwal pre-order diumumkan melalui Instagram @blakitchen.my dan di banner website. Ikuti akun Instagram untuk update terbaru.

T: Berapa minimum order?
J: Tidak ada minimum order. Pelanggan bisa pesan 1 item saja.

T: Apakah bisa request level pedas?
J: Ya, bisa tambahkan catatan di kolom "Catatan" saat mengisi formulir pemesanan.

T: Apakah ada diskon atau promo?
J: Promo diumumkan melalui Instagram @blakitchen.my. Pantau terus untuk info promo terbaru.

T: Berapa lama proses pesanan?
J: Setelah pembayaran diverifikasi, pesanan biasanya siap dalam 1-2 hari tergantung jadwal produksi.

T: Bagaimana jika ingin membatalkan pesanan?
J: Hubungi admin via WhatsApp secepatnya. Pembatalan hanya bisa dilakukan sebelum pesanan masuk tahap DIPROSES.

T: Apakah bisa pesan untuk acara/event?
J: Ya bisa. Untuk pesanan dalam jumlah banyak atau acara spesial seperti nasi tumpeng, hubungi admin via WhatsApp untuk koordinasi.`,
    metadata: { category: 'faq', topic: 'pertanyaan umum faq minimum order promo batal' }
  },
  {
    content: `Kontak dan media sosial Blakitchen:
Instagram: @blakitchen.my
WhatsApp Malaysia: tersedia di website saat mode Malaysia aktif
WhatsApp Indonesia: tersedia di website saat mode Indonesia aktif
Website: dapat diakses melalui browser tanpa install aplikasi

Untuk pertanyaan yang tidak terjawab oleh asisten virtual, silakan hubungi admin langsung via WhatsApp.
Admin aktif membalas pesan setiap hari.`,
    metadata: { category: 'kontak', topic: 'kontak whatsapp instagram media sosial' }
  },
  {
    content: `Lokasi operasional Blakitchen:
Blakitchen beroperasi di dua lokasi secara bergantian sesuai keberadaan pemilik:
1. Kuala Lumpur, Malaysia — melayani WNI perantauan dan pelanggan lokal Malaysia
2. Jabodetabek, Indonesia — melayani pelanggan di Jakarta dan sekitarnya

Website secara otomatis menampilkan harga dalam mata uang yang sesuai:
- Saat aktif di Malaysia: harga dalam Ringgit Malaysia (RM), tampilan dalam Bahasa Melayu
- Saat aktif di Indonesia: harga dalam Rupiah Indonesia (Rp), tampilan dalam Bahasa Indonesia

Menu yang tersedia bisa berbeda antara Malaysia dan Indonesia tergantung ketersediaan bahan dan lokasi aktif.
Untuk mengetahui lokasi yang sedang aktif, cek banner di halaman utama website.`,
    metadata: { category: 'lokasi', topic: 'lokasi malaysia indonesia operasional aktif' }
  },
  {
    content: `Kategori menu Blakitchen:
- Cireng: makanan ringan berbahan dasar aci/tepung tapioka, digoreng crispy dengan berbagai isian
- Ceker: ceker ayam yang dimasak dengan bumbu pedas khas Indonesia
- Nasi: menu nasi lengkap seperti nasi kuning dan nasi tumpeng untuk acara spesial
- Mie: mie ayam dengan topping lengkap khas Indonesia
- Minuman: minuman segar pendamping makan

Untuk daftar menu lengkap beserta harga terkini, tanyakan "ada menu apa?" atau lihat halaman Menu di website.
Semua menu dibuat fresh setiap sesi pre-order, berkapasitas hingga 200 buah cireng per sesi.`,
    metadata: { category: 'menu-info', topic: 'kategori jenis menu cireng ceker nasi mie minuman' }
  }
]