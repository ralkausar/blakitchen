export const APP_NAME = 'Blakitchen'
export const APP_TAGLINE = 'Pre-order masakan rumahan terbaik'

export const ORDER_STATUS_LABEL: Record<string, string> = {
  pending:    'Menunggu Pembayaran',
  paid:       'Pembayaran Diterima',
  processing: 'Sedang Diproses',
  ready:      'Siap Diambil',
  done:       'Selesai',
  cancelled:  'Dibatalkan',
}

export const ORDER_STATUS_COLOR: Record<string, string> = {
  pending:    'bg-yellow-100 text-yellow-800',
  paid:       'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  ready:      'bg-green-100 text-green-800',
  done:       'bg-gray-100 text-gray-800',
  cancelled:  'bg-red-100 text-red-800',
}

export const MENU_CATEGORIES = [
  { value: 'cireng',   label: 'Cireng' },
  { value: 'ceker',    label: 'Ceker' },
  { value: 'mie_ayam', label: 'Mie Ayam' },
  { value: 'nasi',     label: 'Nasi' },
  { value: 'minuman',  label: 'Minuman' },
  { value: 'lainnya',  label: 'Lainnya' },
]
