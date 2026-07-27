export type Location = {
  id: string
  name: 'Malaysia' | 'Indonesia'
  currency: 'RM' | 'Rp'
  is_active: boolean
  payment_info: string | null
  pickup_info: string | null
  whatsapp_number: string | null
  pre_order_schedule: string | null
  created_at: string
  updated_at: string
}

export type Menu = {
  id: string
  name: string
  description: string | null
  price_my: number
  price_id: number
  category: string | null
  image_url: string | null
  is_available: boolean
  created_at: string
  updated_at: string
}

export type OrderStatus = 'pending' | 'verified' | 'processing' | 'ready' | 'completed' | 'cancelled'
export type PickupMethod = 'self_pickup' | 'runner'

export type Order = {
  id: string
  order_code: string
  customer_name: string
  customer_phone: string
  location: 'MY' | 'ID'
  pickup_method: PickupMethod
  status: OrderStatus
  notes: string | null
  session_date: string | null
  total_amount: number
  currency: string
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
  payment_proofs?: PaymentProof[]
}

export type OrderItem = {
  id: string
  order_id: string
  menu_id: string | null
  menu_name: string
  quantity: number
  unit_price: number
  subtotal: number
  created_at: string
}

export type PaymentProof = {
  id: string
  order_id: string
  image_url: string
  submitted_at: string
  verified_at: string | null
  status: 'pending' | 'approved' | 'rejected'
  notes: string | null
}

export type CartItem = {
  menu: Menu
  quantity: number
}
