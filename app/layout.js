import { Plus_Jakarta_Sans, Lora } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
})

const lora = Lora({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-lora',
})

export const metadata = {
  metadataBase: new URL('https://blakitchen.vercel.app'),
  title: {
    default: 'Blakitchen — Pre-Order Masakan Rumahan',
    template: '%s | Blakitchen'
  },
  description: 'Pre-order masakan rumahan khas Indonesia untuk warga Malaysia dan Jabodetabek. Pesan sekarang, nikmati cita rasa rumah.',
  keywords: ['masakan rumahan', 'pre-order makanan', 'masakan Indonesia', 'catering Malaysia', 'blakitchen'],
  openGraph: {
    title: 'Blakitchen — Pre-Order Masakan Rumahan',
    description: 'Pre-order masakan rumahan khas Indonesia untuk warga Malaysia dan Jabodetabek.',
    url: 'https://blakitchen.vercel.app',
    siteName: 'Blakitchen',
    locale: 'id_ID',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={`${jakarta.variable} ${lora.variable}`}>
        {children}
      </body>
    </html>
  )
}
