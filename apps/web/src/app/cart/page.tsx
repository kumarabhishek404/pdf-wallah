'use client';

import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { rupeesFromPaise } from '@pdf-wallah/shared';
import { api } from '@/lib/api';
import { CartItem } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

export default function CartPage() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api<CartItem[]>('/cart').then(setItems).catch((err: Error) => setError(err.message));
  }, [user]);

  async function remove(id: string) {
    try {
      setItems(await api<CartItem[]>(`/cart/${id}`, { method: 'DELETE' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cart update fail');
    }
  }

  async function setQty(item: CartItem, quantity: number) {
    try {
      setError('');
      setItems(await api<CartItem[]>(`/cart/${item.id}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quantity update fail');
    }
  }

  if (loading) return <main className="page-shell"><div className="wrap"><div className="page-card">Loading...</div></div></main>;
  if (!user) {
    return (
      <main className="page-shell">
        <div className="wrap">
          <div className="page-card">
            <Typography sx={{ mb: 2 }}>Cart dekhne ke liye login karo.</Typography>
            <Button component={Link} href="/login?next=/cart" variant="contained">Login</Button>
          </div>
        </div>
      </main>
    );
  }

  const total = items.reduce((sum, item) => sum + (item.product.pricePaise || 0) * item.quantity, 0);

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card">
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>Cart</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <Stack spacing={1.5}>
            {items.map((item) => (
              <Box key={item.id} sx={{ p: 2, border: '1px solid #d7e2f0', borderRadius: '18px', display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{item.product.title}</Typography>
                  <Typography sx={{ fontSize: 14 }}>{item.product.productCode} • {item.product.format}</Typography>
                  <Typography>{rupeesFromPaise(item.product.pricePaise)}</Typography>
                  {item.product.format === 'PHYSICAL' && (
                    <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: 'center' }}>
                      <Button size="small" onClick={() => void setQty(item, Math.max(1, item.quantity - 1))}>-</Button>
                      <Typography>Qty {item.quantity}</Typography>
                      <Button size="small" onClick={() => void setQty(item, item.quantity + 1)}>+</Button>
                    </Stack>
                  )}
                </Box>
                <Button onClick={() => void remove(item.id)} sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>Hatao</Button>
              </Box>
            ))}
          </Stack>
          {!items.length && <Typography>Cart khaali hai.</Typography>}
          <Typography sx={{ mt: 2, fontWeight: 800 }}>Total: {rupeesFromPaise(total)}</Typography>
          <Button component={Link} href="/checkout" variant="contained" sx={{ mt: 2, width: { xs: '100%', sm: 'auto' } }} disabled={!items.length}>
            Checkout
          </Button>
        </div>
      </div>
    </main>
  );
}
