'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import useCartStore from '@/store/cartStore';

export default function KeranjangPage() {
  const router = useRouter();
  const { items, updateQty } = useCartStore();
  const [location, setLocation] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch('/api/locations')
      .then((r) => r.json())
      .then((data) => {
        setLocation(data.location || null);
      })
      .catch(() => setLocation(null));
  }, []);

  const currency = location?.currency === 'RM' ? 'RM' : 'Rp';

  const formatPrice = (val) => {
    if (!val && val !== 0) return '-';
    if (currency === 'RM') return 'RM ' + Number(val).toFixed(2);
    return 'Rp ' + Number(val).toLocaleString('id-ID');
  };

  const totalPrice = items.reduce((sum, item) => {
    const price = currency === 'RM' ? (item.price_rm || item.price_my) : (item.price_rp || item.price_id);
    return sum + (price || 0) * item.qty;
  }, 0);

  if (!mounted) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#FFFBF5', paddingTop: '80px', paddingBottom: '60px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '0 20px' }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
          <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12 15L7 10L12 5" stroke="#1A1A1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1A1A1A', margin: 0 }}>Keranjang</h1>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🛒</div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#1A1A1A', marginBottom: '8px' }}>Keranjang masih kosong</h2>
            <p style={{ color: '#9CA3AF', fontSize: '15px', marginBottom: '28px' }}>Yuk pilih menu favoritmu dulu!</p>
            <button onClick={() => router.push('/menu')} style={{ padding: '14px 32px', background: '#F97316', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '700', cursor: 'pointer' }}>
              Lihat Menu
            </button>
          </div>
        ) : (
          <>
            <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', marginBottom: '20px' }}>
              {items.map((item, idx) => {
                const price = currency === 'RM' ? (item.price_rm || item.price_my) : (item.price_rp || item.price_id);
                const subtotal = (price || 0) * item.qty;
                return (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', borderBottom: idx === items.length - 1 ? 'none' : '1px solid #F3F4F6' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '14px', overflow: 'hidden', flexShrink: 0, background: '#F3F4F6' }}>
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>🍱</div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: '700', fontSize: '15px', color: '#1A1A1A', marginBottom: '2px' }}>{item.name}</p>
                      {item.description && <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '4px' }}>{item.description}</p>}
                      {item.note && <p style={{ fontSize: '13px', color: '#F97316', fontWeight: '600', marginBottom: '10px' }}>📝 {item.note}</p>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1.5px solid #E5E7EB', background: '#fff', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.qty === 1 ? '#EF4444' : '#374151', fontWeight: '700' }}>
                          {item.qty === 1 ? '×' : '−'}
                        </button>
                        <span style={{ fontSize: '16px', fontWeight: '700', color: '#1A1A1A', minWidth: '20px', textAlign: 'center' }}>{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ width: '32px', height: '32px', borderRadius: '50%', border: 'none', background: '#F97316', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700' }}>+</button>
                      </div>
                    </div>
                    <p style={{ fontWeight: '700', fontSize: '14px', color: '#F97316', flexShrink: 0 }}>{formatPrice(subtotal)}</p>
                  </div>
                );
              })}
            </div>

            <div style={{ background: '#fff', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ color: '#6B7280', fontSize: '14px' }}>{items.reduce((s, i) => s + i.qty, 0)} item</span>
                <span style={{ color: '#6B7280', fontSize: '14px' }}>{formatPrice(totalPrice)}</span>
              </div>
              <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', fontSize: '16px', color: '#1A1A1A' }}>Total</span>
                <span style={{ fontWeight: '800', fontSize: '22px', color: '#F97316' }}>{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <button onClick={() => router.push('/order')} style={{ width: '100%', padding: '16px', background: '#F97316', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '17px', fontWeight: '700', cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Lanjutkan pemesanan →
            </button>
            <button onClick={() => router.push('/menu')} style={{ width: '100%', padding: '14px', background: 'transparent', color: '#6B7280', border: 'none', fontSize: '14px', cursor: 'pointer', marginTop: '8px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              + Tambah menu lagi
            </button>
          </>
        )}
      </div>
    </div>
  );
}
