'use client';

import {
  Alert,
  Box,
  Button,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { rupeesFromPaise } from '@pdf-wallah/shared';
import { api } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

type AdminExam = {
  id: string;
  name: string;
  visible: boolean;
  subjects: Array<{ id: string; name: string; visible: boolean }>;
  groups: Array<{ id: string; name: string }>;
};

type AdminProduct = {
  id: string;
  title: string;
  productCode: string;
  pricePaise: number | null;
  stock: number | null;
  visible: boolean;
  exam: { name: string };
};

type AdminOrder = {
  id: string;
  status: string;
  fulfillment: string;
  name: string;
  whatsapp: string;
  amountPaise: number;
  items: Array<{ title: string; format: string }>;
};

export default function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState<{ orders: number; paid: number; products: number; revenuePaise: number; storage: string } | null>(null);
  const [exams, setExams] = useState<AdminExam[]>([]);
  const [examName, setExamName] = useState('');
  const [subjectExam, setSubjectExam] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [q, setQ] = useState('');
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [delivery, setDelivery] = useState('7900');
  const [limit, setLimit] = useState('5');
  const [expiry, setExpiry] = useState('30');
  const [msg, setMsg] = useState('');

  async function load() {
    setStats(await api('/admin/stats'));
    setExams(await api('/admin/exams'));
    setProducts(await api(`/admin/products${q ? `?q=${encodeURIComponent(q)}` : ''}`));
    setOrders(await api('/admin/orders'));
    const settings = await api<Array<{ key: string; value: string }>>('/admin/settings');
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    if (map.deliveryPaise) setDelivery(map.deliveryPaise);
    if (map.pdfDownloadLimit) setLimit(map.pdfDownloadLimit);
    if (map.pdfExpiryDays) setExpiry(map.pdfExpiryDays);
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <main className="page-shell">
        <div className="wrap">
          <div className="page-card">
            <Button href="/admin/login" variant="contained">Admin login</Button>
          </div>
        </div>
      </main>
    );
  }

  async function upload(productId: string, field: 'cover' | 'demo' | 'full', file?: File) {
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    await api(`/admin/products/${productId}/${field}`, { method: 'POST', body });
    setMsg('Upload ho gaya');
    await load();
  }

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card">
      <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: 26, sm: 32 } }}>Owner Admin Panel</Typography>
      {stats && (
        <Typography sx={{ mb: 2, overflowWrap: 'anywhere' }}>
          Orders {stats.orders} • Paid {stats.paid} • Products {stats.products} • Revenue {rupeesFromPaise(stats.revenuePaise)} • Storage {stats.storage}
        </Typography>
      )}
      {msg && <Alert sx={{ mb: 2 }}>{msg}</Alert>}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile sx={{ mb: 2 }}>
        <Tab label="Exams" />
        <Tab label="Products" />
        <Tab label="Orders" />
        <Tab label="Settings" />
      </Tabs>

      {tab === 0 && (
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField fullWidth label="Naya exam" value={examName} onChange={(e) => setExamName(e.target.value)} />
            <Button
              variant="contained"
              onClick={async () => {
                await api('/admin/exams', { method: 'POST', body: JSON.stringify({ name: examName }) });
                setExamName('');
                await load();
              }}
            >
              Exam jodo
            </Button>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField select fullWidth label="Exam" value={subjectExam} onChange={(e) => setSubjectExam(e.target.value)} sx={{ minWidth: { sm: 220 } }}>
              {exams.map((exam) => (
                <MenuItem key={exam.id} value={exam.id}>{exam.name}</MenuItem>
              ))}
            </TextField>
            <TextField fullWidth label="Naya subject" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} />
            <Button
              variant="contained"
              onClick={async () => {
                await api(`/admin/exams/${subjectExam}/subjects`, { method: 'POST', body: JSON.stringify({ name: subjectName }) });
                setSubjectName('');
                await load();
              }}
            >
              Subject jodo
            </Button>
          </Stack>
          {exams.map((exam) => (
            <Box key={exam.id} sx={{ p: 2, border: '1px solid #d7e2f0', borderRadius: '18px' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                <Typography sx={{ fontWeight: 800 }}>{exam.name}</Typography>
                <Button
                  onClick={async () => {
                    await api(`/admin/exams/${exam.id}`, { method: 'PATCH', body: JSON.stringify({ visible: !exam.visible }) });
                    await load();
                  }}
                >
                  {exam.visible ? 'Hide' : 'Show'}
                </Button>
              </Stack>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 1 }}>
                {exam.subjects.map((subject) => (
                  <Button
                    key={subject.id}
                    size="small"
                    variant={subject.visible ? 'outlined' : 'contained'}
                    onClick={async () => {
                      await api(`/admin/subjects/${subject.id}`, { method: 'PATCH', body: JSON.stringify({ visible: !subject.visible }) });
                      await load();
                    }}
                  >
                    {subject.name} {subject.visible ? '' : '(hidden)'}
                  </Button>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField fullWidth label="Product search" value={q} onChange={(e) => setQ(e.target.value)} />
            <Button onClick={() => void load()}>Search</Button>
          </Stack>
          <Typography sx={{ fontSize: 13 }} color="text.secondary">
            Product list search ke bina pehle 80 items dikhati hai. Exam/subject naam se search karo.
          </Typography>
          {products.map((product) => (
            <Box key={product.id} sx={{ p: 2, border: '1px solid #d7e2f0', borderRadius: '18px' }}>
              <Typography sx={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{product.title}</Typography>
              <Typography sx={{ fontSize: 13, overflowWrap: 'anywhere' }}>{product.exam.name} • {product.productCode} • {rupeesFromPaise(product.pricePaise)}</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} useFlexGap sx={{ mt: 1, flexWrap: 'wrap' }}>
                <TextField
                  size="small"
                  label="Price ₹"
                  sx={{ width: { xs: '100%', sm: 140 } }}
                  defaultValue={product.pricePaise != null ? product.pricePaise / 100 : ''}
                  onBlur={async (e) => {
                    const rupees = Number(e.target.value);
                    await api(`/admin/products/${product.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ pricePaise: Number.isFinite(rupees) ? Math.round(rupees * 100) : null }),
                    });
                    await load();
                  }}
                />
                <TextField
                  size="small"
                  label="Stock"
                  sx={{ width: { xs: '100%', sm: 120 } }}
                  defaultValue={product.stock ?? ''}
                  onBlur={async (e) => {
                    await api(`/admin/products/${product.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ stock: e.target.value === '' ? null : Number(e.target.value) }),
                    });
                  }}
                />
                <Button component="label">Cover<input hidden type="file" accept="image/*" onChange={(e) => void upload(product.id, 'cover', e.target.files?.[0])} /></Button>
                <Button component="label">Demo PDF<input hidden type="file" accept="application/pdf" onChange={(e) => void upload(product.id, 'demo', e.target.files?.[0])} /></Button>
                <Button component="label">Full PDF<input hidden type="file" accept="application/pdf" onChange={(e) => void upload(product.id, 'full', e.target.files?.[0])} /></Button>
                <Button
                  onClick={async () => {
                    await api(`/admin/products/${product.id}`, { method: 'PATCH', body: JSON.stringify({ visible: !product.visible }) });
                    await load();
                  }}
                >
                  {product.visible ? 'Hide' : 'Show'}
                </Button>
              </Stack>
            </Box>
          ))}
        </Stack>
      )}

      {tab === 2 && (
        <Stack spacing={1.5}>
          {orders.map((order) => (
            <Box key={order.id} sx={{ p: 2, border: '1px solid #d7e2f0', borderRadius: '18px' }}>
              <Typography sx={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{order.name} • {order.whatsapp} • {order.status}</Typography>
              <Typography sx={{ overflowWrap: 'anywhere' }}>{order.items.map((i) => `${i.title} (${i.format})`).join(', ')}</Typography>
              <Typography>{rupeesFromPaise(order.amountPaise)} • {order.fulfillment}</Typography>
              {order.fulfillment !== 'NOT_REQUIRED' && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
                  {(['PROCESSING', 'DISPATCHED', 'DELIVERED'] as const).map((status) => (
                    <Button
                      key={status}
                      size="small"
                      onClick={async () => {
                        await api(`/admin/orders/${order.id}/fulfillment`, { method: 'PATCH', body: JSON.stringify({ fulfillment: status }) });
                        await load();
                      }}
                    >
                      {status}
                    </Button>
                  ))}
                </Stack>
              )}
            </Box>
          ))}
        </Stack>
      )}

      {tab === 3 && (
        <Stack spacing={1.5} sx={{ maxWidth: 420, width: '100%' }}>
          <TextField fullWidth label="Delivery charge paise" value={delivery} onChange={(e) => setDelivery(e.target.value)} />
          <TextField fullWidth label="PDF download limit" value={limit} onChange={(e) => setLimit(e.target.value)} />
          <TextField fullWidth label="PDF expiry days" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
          <Button
            variant="contained"
            fullWidth
            onClick={async () => {
              await api('/admin/settings', {
                method: 'PATCH',
                body: JSON.stringify({ deliveryPaise: delivery, pdfDownloadLimit: limit, pdfExpiryDays: expiry }),
              });
              setMsg('Settings save ho gayi');
            }}
          >
            Save
          </Button>
        </Stack>
      )}
        </div>
      </div>
    </main>
  );
}
