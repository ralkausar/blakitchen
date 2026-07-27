import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      activeCurrency: null, // simpan currency lokasi aktif saat ini

      // Dipanggil dari Navbar/layout setiap kali lokasi di-fetch
      // Kalau currency berubah (misal Rp → RM), cart dikosongkan otomatis
      syncLocation: (currency) => {
        const prev = get().activeCurrency;
        if (prev && prev !== currency && get().items.length > 0) {
          // Lokasi berubah dan ada item di cart — kosongkan
          set({ items: [], activeCurrency: currency });
          return true; // return true supaya komponen bisa tampilkan notifikasi
        }
        // Lokasi sama atau cart kosong — cukup update currency
        set({ activeCurrency: currency });
        return false;
      },

      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        const qtyToAdd = item.qty_to_add || 1;
        const { qty_to_add, ...itemData } = item;
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === item.id
                ? { ...i, qty: i.qty + qtyToAdd, note: itemData.note || i.note }
                : i
            ),
          });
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