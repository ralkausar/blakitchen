import Navbar from '@/components/customer/Navbar'

export default function CustomerLayout({ children }) {
  return (
    <div>
      <Navbar />
      <main>
        {children}
      </main>
    </div>
  )
}