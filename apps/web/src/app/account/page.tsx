'use client';

import { Box, Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, fileUrl } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

type Entitlement = {
  id: string;
  downloadsLeft: number;
  expiresAt: string;
  product: { id: string; title: string; productCode: string };
};

type Order = { id: string; status: string; amountPaise: number; createdAt: string };

export default function AccountPage() {
  const { user } = useAuth();
  const [library, setLibrary] = useState<Entitlement[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;
    api<Entitlement[]>('/account/library').then(setLibrary);
    api<Order[]>('/orders').then(setOrders);
  }, [user]);

  if (!user) {
    return (
      <main className="page-shell">
        <div className="wrap">
          <div className="page-card">
            <Button component={Link} href="/login?next=/account" variant="contained">Login</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card">
      <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: 26, sm: 32 } }}>Mera Account</Typography>
      <Typography sx={{ mb: 2 }}>{user.name || user.phone}</Typography>
      <Typography variant="h6" sx={{ mt: 2 }}>Meri PDFs</Typography>
      <Stack spacing={1} sx={{ mb: 3 }}>
        {library.map((item) => (
          <Box key={item.id} sx={{ p: 2, border: '1px solid #d7e2f0', borderRadius: '18px' }}>
            <Typography sx={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{item.product.title}</Typography>
            <Typography sx={{ fontSize: 14 }}>Downloads left: {item.downloadsLeft} • Expiry: {new Date(item.expiresAt).toLocaleDateString('en-IN')}</Typography>
            <Button sx={{ mt: 1, width: { xs: '100%', sm: 'auto' } }} variant="contained" onClick={() => window.location.assign(fileUrl(`/files/download/${item.product.id}`))}>
              Dobara download
            </Button>
          </Box>
        ))}
        {!library.length && <Typography>Abhi koi PDF nahi kharidi.</Typography>}
      </Stack>
      <Typography variant="h6">Orders</Typography>
      <Stack spacing={1}>
        {orders.map((order) => (
          <Button key={order.id} component={Link} href={`/order/${order.id}`} sx={{ justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal' }}>
            {order.status} • {new Date(order.createdAt).toLocaleString('en-IN')}
          </Button>
        ))}
      </Stack>
        </div>
      </div>
    </main>
  );
}
