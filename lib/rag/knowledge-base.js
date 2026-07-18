// Knowledge Base Blakitchen
// File ini berisi semua informasi bisnis Blakitchen yang akan digunakan RAG

export const documents = [
  {
    content: `Blakitchen adalah UMKM kuliner online yang menjual makanan tradisional Indonesia. 
Didirikan tahun 2020 di Kuala Lumpur, Malaysia. 
Blakitchen melayani WNI perantauan di Kuala Lumpur dan pelanggan lokal Malaysia yang suka masakan Indonesia.
Blakitchen juga beroperasi di Jabodetabek, Indonesia secara bergantian sesuai keberadaan pemilik.
Blakitchen beroperasi dengan sistem pre-order — pelanggan pesan dulu sebelum makanan diproduksi.`,
    metadata: { category: 'profil', topic: 'tentang blakitchen' }
  },
  {
    content: `Menu Blakitchen di Malaysia (harga dalam Ringgit Malaysia/RM):
- Cireng Bumbu Rujak: RM 8.00 — cireng crispy dengan bumbu rujak pedas manis
- Cireng Keju: RM 9.00 — cireng isi keju meleleh
- Cireng Abon: RM 9.50 — cireng isi abon sapi gurih
- Ceker Geprek: RM 11.00 — ceker ayam geprek sambal
- Ceker Mercon: RM 12.00 — ceker ayam pedas level 5
- Mie Ayam Special: RM 13.00 — mie ayam dengan topping lengkap
- Nasi Kuning Komplit: RM 13.00 — nasi kuning dengan lauk lengkap
- Nasi Tumpeng: RM 89997 — dengan lauk ayam, telur, bihun dan request lainnya
- Es Jeruk: RM 4.00 — jeruk peras segar dengan es
- Es Teh Manis: RM 3.00 — teh manis dingin segar
- Kopi Susu: RM 4.00 — kopi susu kekinian`,
    metadata: { category: 'menu', topic: 'menu malaysia', currency: 'RM', location: 'Malaysia' }
  },
  {
    content: `Menu Blakitchen di Indonesia (harga dalam Rupiah/Rp):
- Cireng Bumbu Rujak: Rp 25.000 — cireng crispy dengan bumbu rujak pedas manis
- Cireng Keju: Rp 28.000 — cireng isi keju meleleh
- Cireng Abon: Rp 29.000 — cireng isi abon sapi gurih
- Ceker Geprek: Rp 33.001 — ceker ayam geprek sambal
- Ceker Mercon: Rp 35.000 — ceker ayam pedas level 5
- Mie Ayam Special: Rp 30.000 — mie ayam dengan topping lengkap
- Nasi Kuning Komplit: Rp 38.000 — nasi kuning dengan lauk lengkap
- Es Jeruk: Rp 7.000 — jeruk peras segar dengan es
- Es Teh Manis: Rp 5.000 — teh manis dingin segar
- Kopi Susu: Rp 8.000 — kopi susu kekinian`,
    metadata: { category: 'menu', topic: 'menu indonesia', currency: 'Rp', location: 'Indonesia' }
  },
  {
    content: `Cara memesan di Blakitchen (sistem pre-order):
1. Buka website Blakitchen dan pilih menu yang diinginkan
2. Tambahkan menu ke keranjang belanja (CART)
3. Klik tombol "Pesan disini" atau "Tempah di sini"
4. Isi formulir pemesanan: nama lengkap, nomor WhatsApp, pilih negara (Malaysia/Indonesia), alamat lengkap, tanggal pengambilan
5. Upload bukti transfer pembayaran
6. Klik "Kirim Pesanan" — sistem akan membuat kode pesanan unik format BLK-YYYYMMDD-XXXX (contoh: BLK-20260701-4250)
7. Tunggu konfirmasi dari admin via WhatsApp
8. Ambil pesanan sesuai tanggal yang dipilih`,
    metadata: { category: 'cara-order', topic: 'cara pemesanan' }
  },
  {
    content: `Informasi pembayaran Blakitchen:
Untuk pelanggan Malaysia: transfer ke Maybank rekening 1234-5678-9012 atas nama Blakitchen MY
Untuk pelanggan Indonesia: transfer ke BCA rekening 1234567890 atas nama Blakitchen ID
Setelah transfer, upload foto bukti pembayaran di halaman formulir pemesanan website.
Pembayaran harus dilakukan sebelum pesanan dikonfirmasi oleh admin.`,
    metadata: { category: 'pembayaran', topic: 'info pembayaran' }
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
    metadata: { category: 'status', topic: 'status pesanan tracking' }
  },
  {
    content: `Metode pengambilan pesanan Blakitchen:
- Self pickup: pelanggan datang langsung mengambil pesanan ke lokasi yang dikonfirmasi via WhatsApp
- Runner/jasa titip: pelanggan menggunakan jasa kurir pihak ketiga yang dikoordinasikan sendiri oleh pelanggan
Blakitchen tidak menyediakan layanan antar/delivery sendiri.
Lokasi pengambilan akan dikonfirmasi admin via WhatsApp setelah pesanan diverifikasi.
Untuk Malaysia: pickup di area Kuala Lumpur, lokasi dikonfirmasi via WhatsApp.
Untuk Indonesia: pickup di area Jabodetabek, lokasi dikonfirmasi via WhatsApp.`,
    metadata: { category: 'pengambilan', topic: 'cara ambil pesanan delivery' }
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
J: Hubungi admin via WhatsApp secepatnya. Pembatalan hanya bisa dilakukan sebelum pesanan masuk tahap DIPROSES.`,
    metadata: { category: 'faq', topic: 'pertanyaan umum faq' }
  },
  {
    content: `Kontak dan media sosial Blakitchen:
Instagram: @blakitchen.my
WhatsApp Malaysia: +60123456789
WhatsApp Indonesia: tersedia sesuai lokasi aktif, konfirmasi melalui website
Website: dapat diakses melalui browser tanpa install aplikasi

Untuk pertanyaan yang tidak terjawab oleh asisten virtual, silakan hubungi admin langsung via WhatsApp.
Admin aktif membalas pesan setiap hari.`,
    metadata: { category: 'kontak', topic: 'kontak whatsapp instagram' }
  },
  {
    content: `Kategori menu Blakitchen:
- Cireng: makanan ringan berbahan dasar aci/tepung tapioka, digoreng crispy dengan berbagai isian
- Ceker: ceker ayam yang dimasak dengan bumbu pedas khas Indonesia  
- Nasi: menu nasi lengkap seperti nasi kuning dan nasi tumpeng untuk acara spesial
- Mie: mie ayam dengan topping lengkap khas Indonesia
- Minuman: minuman segar seperti es jeruk, es teh manis, dan kopi susu

Semua menu dibuat fresh setiap sesi pre-order menggunakan bahan-bahan berkualitas.
Blakitchen berkapasitas produksi hingga 200 buah cireng per sesi pre-order.`,
    metadata: { category: 'menu', topic: 'kategori jenis menu cireng ceker nasi mie' }
  },
  {
    content: `Lokasi operasional Blakitchen:
Blakitchen beroperasi di dua lokasi secara bergantian sesuai keberadaan pemilik:
1. Kuala Lumpur, Malaysia — melayani WNI perantauan dan pelanggan lokal Malaysia
2. Jabodetabek, Indonesia — melayani pelanggan di Jakarta dan sekitarnya

Website secara otomatis menampilkan harga dalam mata uang yang sesuai:
- Saat aktif di Malaysia: harga dalam Ringgit Malaysia (RM), tampilan dalam Bahasa Melayu
- Saat aktif di Indonesia: harga dalam Rupiah Indonesia (Rp), tampilan dalam Bahasa Indonesia

Untuk mengetahui lokasi yang sedang aktif, cek banner di halaman utama website.`,
    metadata: { category: 'lokasi', topic: 'lokasi malaysia indonesia operasional' }
  }
]
