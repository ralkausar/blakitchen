import { create } from 'zustand';
import { persist } from 'zustand/middleware';
const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        const qtyToAdd = item.qty_to_add || 1;
        const { qty_to_add, ...itemData } = item;
        if (existing) {
          set({ items: get().items.map((i) => i.id === item.id ? { ...i, qty: i.qty + qtyToAdd, note: itemData.note || i.note } : i) });
        } else {
          set({ items: [...get().items, { ...itemData, qty: qtyToAdd }] });
        }
      },
      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      updateQty: (id, qty) => {
        if (qty <= 0) {
          set({ items: get().items.filter((i) => i.id !== id) });
        } else {
          set({ items: get().items.map((i) => i.id === id ? { ...i, qty } : i) });
        }
      },
      clearCart: () => set({ items: [] }),
      getTotalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
    }),
    { name: 'blakitchen-cart' }
  )
);
export default useCartStore;
