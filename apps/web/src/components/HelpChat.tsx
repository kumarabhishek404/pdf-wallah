'use client';

import { FormEvent, useState } from 'react';
import { api } from '@/lib/api';

export function HelpChat() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [log, setLog] = useState<Array<{ from: 'me' | 'bot'; text: string }>>([
    { from: 'bot', text: 'Namaste! Demo, PDF download, physical book, medium ya live price poochho. Main catalog ke asli data se jawab dunga.' },
  ]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (text.length < 2) return;
    setLog((prev) => [...prev, { from: 'me', text }]);
    setMessage('');
    try {
      const res = await api<{ reply: string }>('/help/chat', { method: 'POST', body: JSON.stringify({ message: text }) });
      setLog((prev) => [...prev, { from: 'bot', text: res.reply }]);
    } catch {
      setLog((prev) => [...prev, { from: 'bot', text: 'Abhi jawab nahi mil paya. WhatsApp 8299591649 par pooch lo.' }]);
    }
  }

  return (
    <>
      <button className="help-fab" type="button" aria-label="Help chat" onClick={() => setOpen(true)} style={{ display: open ? 'none' : 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        ?
      </button>
      {open ? (
        <div className="help-panel">
          <div className="help-head">
            <span style={{ flex: 1 }}>PDF Wallah Help</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" style={{ background: 'transparent', border: 0, color: '#fff', fontSize: 22, cursor: 'pointer' }}>×</button>
          </div>
          <div className="help-log">
            {log.map((item, i) => (
              <div key={i} className={`help-bubble ${item.from}`}>{item.text}</div>
            ))}
          </div>
          <form className="help-form" onSubmit={(e) => void send(e)}>
            <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Apna sawal likho" />
            <button type="submit">Send</button>
          </form>
        </div>
      ) : null}
    </>
  );
}
