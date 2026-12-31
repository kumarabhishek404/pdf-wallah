'use client';

import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { rupeesFromPaise } from '@pdf-wallah/shared';
import { api, fileUrl } from '@/lib/api';

type Order = {
  id: string;
  status: string;
  fulfillment: string;
  amountPaise: number;
  items: Array<{ productId: string; title: string; format: string; productCode: string }>;
  entitlements: Array<{ productId: string; downloadsLeft: number; expiresAt: string }>;
};

export default function OrderPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Order>(`/orders/${params.id}`).then(setOrder).catch((err: Error) => setError(err.message));
  }, [params.id]);

  if (error) return <main className="page-shell"><div className="wrap"><div className="page-card"><Alert severity="error">{error}</Alert></div></div></main>;
  if (!order) return <main className="page-shell"><div className="wrap"><div className="page-card">Loading...</div></div></main>;

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card">
      <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: 26, sm: 32 } }}>Order {order.status}</Typography>
      <Typography sx={{ mb: 2, overflowWrap: 'anywhere' }}>Amount: {rupeesFromPaise(order.amountPaise)} • Fulfillment: {order.fulfillment}</Typography>
      <Stack spacing={1.5}>
        {order.items.map((item) => {
          const ent = order.entitlements.find((e) => e.productId === item.productId);
          return (
            <Box key={item.productId} sx={{ p: 2, border: '1px solid #d7e2f0', borderRadius: '18px' }}>
              <Typography sx={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{item.title}</Typography>
              <Typography>{item.productCode} • {item.format}</Typography>
              {item.format === 'PDF' && order.status === 'PAID' && ent && (
                <Button
                  sx={{ mt: 1, width: { xs: '100%', sm: 'auto' } }}
                  variant="contained"
                  onClick={() => window.location.assign(fileUrl(`/files/download/${item.productId}`))}
                >
                  PDF Download ({ent.downloadsLeft} left)
                </Button>
              )}
              {item.format === 'PHYSICAL' && (
                <Typography sx={{ mt: 1 }}>Physical book courier se aayegi. PDF nahi milegi.</Typography>
              )}
            </Box>
          );
        })}
      </Stack>
        </div>
      </div>
    </main>
  );
}
