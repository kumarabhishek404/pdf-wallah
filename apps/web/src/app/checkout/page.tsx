'use client';

import { Alert, Button, Checkbox, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { rupeesFromPaise } from '@pdf-wallah/shared';
import { api } from '@/lib/api';
import { CartItem } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [error, setError] = useState('');
  const [deliveryPaise, setDeliveryPaise] = useState(0);
  const [form, setForm] = useState({
    name: '',
    whatsapp: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pinCode: '',
    confirmUnderstood: false,
  });

  const hasPhysical = items.some((i) => i.product.format === 'PHYSICAL');
  const subtotal = items.reduce((sum, item) => sum + (item.product.pricePaise || 0) * item.quantity, 0);

  useEffect(() => {
    if (!user) return;
    api<CartItem[]>('/cart').then(setItems);
    api<{ deliveryPaise: number }>('/catalog/settings').then((s) => setDeliveryPaise(s.deliveryPaise)).catch(() => undefined);
    setForm((f) => ({ ...f, name: user.name || '', whatsapp: user.phone || '' }));
  }, [user]);

  async function pay(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.confirmUnderstood) {
      setError('PDF aur Physical Book alag hain, ye confirm karo.');
      return;
    }
    try {
      const checkout = await api<{
        orderId: string;
        mock: boolean;
        amountPaise: number;
        razorpayOrderId?: string;
        razorpayKeyId?: string;
      }>('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          pinCode: hasPhysical ? form.pinCode : undefined,
        }),
      });

      if (checkout.mock) {
        await api('/payments/mock-complete', { method: 'POST', body: JSON.stringify({ orderId: checkout.orderId }) });
        router.push(`/order/${checkout.orderId}`);
        return;
      }

      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Razorpay load nahi hua'));
        document.body.appendChild(script);
      });
      const rzp = new window.Razorpay!({
        key: checkout.razorpayKeyId,
        amount: checkout.amountPaise,
        currency: 'INR',
        name: 'PDF Wallah | Prayagraj',
        order_id: checkout.razorpayOrderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          await api('/payments/verify', {
            method: 'POST',
            body: JSON.stringify({ orderId: checkout.orderId, ...response }),
          });
          router.push(`/order/${checkout.orderId}`);
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout fail');
    }
  }

  if (!user) {
    return (
      <main className="page-shell">
        <div className="wrap">
          <div className="page-card">
            <Button href="/login?next=/checkout" variant="contained">Login karke checkout karo</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card" style={{ maxWidth: 640, marginInline: 'auto' }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, fontSize: { xs: 26, sm: 32 } }}>Checkout</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            PDF order me ghar par book nahi aayegi. Physical book order me PDF nahi milegi.
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Stack spacing={1} sx={{ mb: 2 }}>
            {items.map((item) => (
              <Typography key={item.id} sx={{ overflowWrap: 'anywhere' }}>
                {item.product.examName} • {item.product.subjectName} • {item.product.title} — {item.product.format} / {item.product.medium} • qty {item.quantity} — {rupeesFromPaise((item.product.pricePaise || 0) * item.quantity)}
              </Typography>
            ))}
            {hasPhysical && (
              <Typography>Delivery charge: {rupeesFromPaise(deliveryPaise)}</Typography>
            )}
            <Typography sx={{ fontWeight: 800 }}>Total: {rupeesFromPaise(subtotal + (hasPhysical ? deliveryPaise : 0))}</Typography>
          </Stack>
          <Stack component="form" spacing={1.5} onSubmit={(e) => void pay(e)}>
            <TextField fullWidth label="Poora naam" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField fullWidth label="WhatsApp number" required value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
            {hasPhysical && (
              <>
                <TextField fullWidth label="Mobile" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <TextField fullWidth label="Poora address" required value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} />
                <TextField fullWidth label="Shahar" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                <TextField fullWidth label="Rajya" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                <TextField fullWidth label="PIN code" required value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} />
              </>
            )}
            <FormControlLabel
              sx={{ alignItems: 'flex-start', ml: 0 }}
              control={<Checkbox checked={form.confirmUnderstood} onChange={(e) => setForm({ ...form, confirmUnderstood: e.target.checked })} />}
              label="Maine check kar liya: PDF aur Physical Book alag hain, medium sahi hai."
            />
            <Button type="submit" variant="contained" color="secondary" fullWidth>Payment karo</Button>
          </Stack>
        </div>
      </div>
    </main>
  );
}
