'use client';

import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const next = params.get('next') || '/account';
  const product = params.get('product');

  async function requestOtp(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await api<{ devOtp?: string }>('/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
      if (res.devOtp) setDevOtp(res.devOtp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP nahi gaya');
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({ phone, code, name: name || undefined }),
      });
      await refresh();
      if (product) {
        await api('/cart', { method: 'POST', body: JSON.stringify({ productId: product, quantity: 1 }) });
      }
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login fail');
    }
  }

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card" style={{ maxWidth: 480, marginInline: 'auto' }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, fontSize: { xs: 26, sm: 32 } }}>Student Login</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>WhatsApp number par OTP se login karo. Order aur PDF download isi account me milenge.</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {devOtp && <Alert severity="info" sx={{ mb: 2 }}>Local OTP: {devOtp}</Alert>}
          <Stack component="form" spacing={1.5} onSubmit={(e) => void requestOtp(e)}>
            <TextField fullWidth label="Naam" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField fullWidth label="WhatsApp number" value={phone} onChange={(e) => setPhone(e.target.value)} required slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'tel' } }} />
            <Button type="submit" variant="outlined" fullWidth>OTP bhejo</Button>
          </Stack>
          <Stack component="form" spacing={1.5} onSubmit={(e) => void verify(e)} sx={{ mt: 2 }}>
            <TextField fullWidth label="6 digit OTP" value={code} onChange={(e) => setCode(e.target.value)} required slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6 } }} />
            <Button type="submit" variant="contained" fullWidth>Login</Button>
          </Stack>
          <Button href="/admin/login" sx={{ mt: 3 }}>Owner / Admin login</Button>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
