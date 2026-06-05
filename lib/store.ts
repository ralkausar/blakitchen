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
