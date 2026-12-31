'use client';

import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState('owner@pdfwallah.com');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  async function login(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/auth/admin/login', { method: 'POST', body: JSON.stringify({ email, password, pin }) });
      await refresh();
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login fail');
    }
  }

  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="page-card" style={{ maxWidth: 460, marginInline: 'auto' }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, fontSize: { xs: 26, sm: 32 } }}>Owner Admin Login</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Stack component="form" spacing={1.5} onSubmit={(e) => void login(e)}>
            <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField fullWidth label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <TextField fullWidth label="Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} slotProps={{ htmlInput: { inputMode: 'numeric' } }} />
            <Button type="submit" variant="contained" fullWidth>Login</Button>
          </Stack>
        </div>
      </div>
    </main>
  );
}
