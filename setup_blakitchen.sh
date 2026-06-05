#!/bin/bash
# ============================================================
# Blakitchen – Setup Script
# Jalankan: bash setup_blakitchen.sh
# ============================================================

echo "🚀 Setting up Blakitchen project structure..."

# ── Folders ──────────────────────────────────────────────────
mkdir -p app/\(customer\)/menu
mkdir -p app/\(customer\)/order/\[order_code\]
mkdir -p app/\(admin\)/admin/orders
mkdir -p app/\(admin\)/admin/menus/new
mkdir -p app/\(admin\)/admin/menus/\[id\]
mkdir -p app/\(admin\)/admin/settings
mkdir -p app/api/menus/\[id\]
mkdir -p app/api/orders/\[id\]
mkdir -p app/api/locations
mkdir -p app/api/upload
mkdir -p app/api/chat
mkdir -p components/ui
mkdir -p components/customer
mkdir -p components/admin
mkdir -p lib/supabase
mkdir -p hooks

echo "✅ Folders created"

# ── lib/types.ts ─────────────────────────────────────────────
cat > lib/types.ts << 'TYPES'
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

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'ready' | 'done' | 'cancelled'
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
TYPES

echo "✅ lib/types.ts created"

# ── lib/constants.ts ─────────────────────────────────────────
cat > lib/constants.ts << 'CONST'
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
CONST

echo "✅ lib/constants.ts created"

# ── lib/utils.ts ─────────────────────────────────────────────
cat > lib/utils.ts << 'UTILS'
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(amount: number, currency: 'RM' | 'Rp'): string {
  if (currency === 'RM') {
    return `RM ${amount.toFixed(2)}`
  }
  return `Rp ${amount.toLocaleString('id-ID')}`
}

export function generateOrderCode(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const rand = Math.floor(Math.random() * 9000) + 1000
  return `BLK-${dateStr}-${rand}`
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}
UTILS

echo "✅ lib/utils.ts created"

# ── lib/supabase/client.ts ───────────────────────────────────
cat > lib/supabase/client.ts << 'CLIENT'
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
CLIENT

# ── lib/supabase/server.ts ───────────────────────────────────
cat > lib/supabase/server.ts << 'SERVER'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options))
          } catch {}
        },
      },
    }
  )
}
SERVER

# ── lib/supabase/admin.ts ────────────────────────────────────
cat > lib/supabase/admin.ts << 'ADMIN'
import { createClient } from '@supabase/supabase-js'

// Hanya dipakai di server-side (API routes)
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}
ADMIN

echo "✅ lib/supabase/*.ts created"

# ── lib/store.ts ─────────────────────────────────────────────
cat > lib/store.ts << 'STORE'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Menu } from './types'

interface CartStore {
  items: CartItem[]
  addItem: (menu: Menu) => void
  removeItem: (menuId: string) => void
  updateQty: (menuId: string, qty: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getTotal: () => number
  getFormattedTotal: (currency: 'RM' | 'Rp') => string
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (menu) => set((state) => {
        const existing = state.items.find(i => i.menu.id === menu.id)
        if (existing) {
          return { items: state.items.map(i =>
            i.menu.id === menu.id ? { ...i, quantity: i.quantity + 1 } : i
          )}
        }
        return { items: [...state.items, { menu, quantity: 1 }] }
      }),

      removeItem: (menuId) => set((state) => ({
        items: state.items.filter(i => i.menu.id !== menuId)
      })),

      updateQty: (menuId, qty) => set((state) => {
        if (qty <= 0) return { items: state.items.filter(i => i.menu.id !== menuId) }
        return { items: state.items.map(i =>
          i.menu.id === menuId ? { ...i, quantity: qty } : i
        )}
      }),

      clearCart: () => set({ items: [] }),

      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getTotal: () => get().items.reduce((sum, i) => sum + (i.menu.price_my * i.quantity), 0),

      getFormattedTotal: (currency) => {
        const total = get().items.reduce((sum, i) => {
          const price = currency === 'RM' ? i.menu.price_my : i.menu.price_id
          return sum + (price * i.quantity)
        }, 0)
        if (currency === 'RM') return `RM ${total.toFixed(2)}`
        return `Rp ${total.toLocaleString('id-ID')}`
      },
    }),
    { name: 'blakitchen-cart' }
  )
)
STORE

echo "✅ lib/store.ts created"

# ── .env.example ─────────────────────────────────────────────
cat > .env.example << 'ENVEX'
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Gemini API
GEMINI_API_KEY=AIzaSy...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
ENVEX

echo "✅ .env.example created"
echo ""
echo "✅ DONE! Semua file berhasil dibuat."
echo ""
echo "📋 Langkah selanjutnya:"
echo "   1. Buat file .env.local dan isi dengan nilai asli dari Supabase"
echo "   2. Install dependencies: npm install clsx tailwind-merge zustand @supabase/ssr @supabase/supabase-js"
echo "   3. Cek struktur folder sudah benar"
