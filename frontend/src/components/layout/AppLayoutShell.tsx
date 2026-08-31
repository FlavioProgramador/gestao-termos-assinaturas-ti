'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopAppBar } from '@/components/layout/TopAppBar';

export const AppLayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();

  // If accessing direct signing page, render strictly isolated clean view with no system navigation
  const isSignPage = pathname?.startsWith('/sign');
  const isLoginPage = pathname?.startsWith('/login');
  const isVerifyPage = pathname?.startsWith('/verify');

  if (isLoginPage || isVerifyPage) {
    return <>{children}</>;
  }

  if (isSignPage) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: 'var(--color-background)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Minimal Dress To Header */}
        <header
          style={{
            height: '64px',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-on-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 24px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              dress to
            </span>
            <span style={{ opacity: 0.6, fontSize: '14px' }}>|</span>
            <span style={{ fontSize: '13px', fontWeight: 500, opacity: 0.9 }}>
              Assinatura Eletrônica Segura
            </span>
          </div>
        </header>

        {/* Isolated Page Body */}
        <main
          style={{
            flex: 1,
            padding: '32px 20px 64px',
            maxWidth: '960px',
            width: '100%',
            margin: '0 auto',
          }}
        >
          {children}
        </main>

        {/* Minimal Footer */}
        <footer
          style={{
            padding: '16px 24px',
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--color-on-surface-variant)',
            borderTop: '1px solid var(--color-outline-variant)',
            backgroundColor: 'var(--color-surface)',
          }}
        >
          © Dress To • Documento com validade jurídica e integridade criptográfica SHA-256.
        </footer>
      </div>
    );
  }

  // Internal Management Layout with Sidebar & TopAppBar
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <TopAppBar />
        <div className="page-body">{children}</div>
      </main>
    </div>
  );
};
