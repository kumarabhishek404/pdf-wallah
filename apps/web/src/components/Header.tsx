'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { SOCIAL, waLink } from '@pdf-wallah/shared';
import { useAuth } from './AuthProvider';
import { Icon } from './BrandIcons';

const links = [
  { href: '/#catalog', label: 'Exam Tabs' },
  { href: '/#order', label: 'Order Kaise Karein' },
  { href: '/#channels', label: 'Channels' },
];

export function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header>
      <div className="wrap head-in">
        <Link className="brand" href="/" aria-label="PDF Wallah Prayagraj home">
          <Image src="/logo.jpg" alt="PDF Wallah logo" width={40} height={40} />
          <span className="name">PDF <span className="o">Wallah</span> <span className="city">| Prayagraj</span></span>
        </Link>
        <nav className="main" aria-label="Main">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>{link.label}</Link>
          ))}
        </nav>
        <div className="head-tools">
          <Link className="head-link" href="/cart">Cart</Link>
          {user ? (
            <>
              <Link className="head-link" href={user.role === 'ADMIN' ? '/admin' : '/account'}>
                {user.role === 'ADMIN' ? 'Admin' : 'Account'}
              </Link>
              <button className="head-link" type="button" onClick={() => void logout()}>Logout</button>
            </>
          ) : (
            <Link className="head-link" href="/login">Login</Link>
          )}
        </div>
        <a
          className="head-wa"
          href={waLink('Namaste, mujhe PDF Wallah ki notes / test series ki jaankari chahiye.')}
          target="_blank"
          rel="noopener"
        >
          <Icon name="wa" /> WhatsApp
        </a>
        <button className="menu-btn" type="button" aria-label="Menu" onClick={() => setOpen(true)}>☰</button>
      </div>
      <div className="wrap mobile-account">
        <Link href="/cart">Cart</Link>
        {user ? (
          <>
            <Link href={user.role === 'ADMIN' ? '/admin' : '/account'}>{user.role === 'ADMIN' ? 'Admin' : 'Account'}</Link>
            <button type="button" onClick={() => void logout()}>Logout</button>
          </>
        ) : (
          <Link href="/login">Login</Link>
        )}
      </div>
      <div className={`mobile-nav${open ? ' open' : ''}`} onClick={() => setOpen(false)}>
        <div className="mobile-nav-panel" onClick={(e) => e.stopPropagation()}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>
          ))}
          <Link href="/cart" onClick={() => setOpen(false)}>Cart</Link>
          {user ? (
            <>
              <Link href={user.role === 'ADMIN' ? '/admin' : '/account'} onClick={() => setOpen(false)}>
                {user.role === 'ADMIN' ? 'Admin' : 'Account'}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void logout();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setOpen(false)}>Login</Link>
          )}
          <a href={SOCIAL.whatsapp} target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
    </header>
  );
}
