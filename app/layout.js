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
  title: 'Blakitchen — Pre-Order Masakan Rumahan',
  description: 'Pre-order masakan rumahan khas Indonesia untuk warga Malaysia dan Jabodetabek',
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