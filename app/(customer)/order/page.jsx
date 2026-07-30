import OrderPageClient from './OrderPageClient'

export const metadata = {
  title: 'Buat Pesanan',
  description: 'Lengkapi data diri dan unggah bukti pembayaran untuk melakukan pre-order.',
  robots: { index: false },  // checkout tidak perlu diindex
}

export default function OrderPage() {
  return <OrderPageClient />
}
