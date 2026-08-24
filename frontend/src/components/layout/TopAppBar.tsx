'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export const TopAppBar: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [search, setSearch] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/terms?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header
      style={{
        height: 'var(--header-height)',
        width: '100%',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        backgroundColor: 'var(--color-surface-container-lowest)',
        borderBottom: '1px solid var(--color-outline-variant)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 32px',
      }}
    >
      {/* Left: Global Search */}
      <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '420px', position: 'relative' }}>
        <span
          className="material-symbols-outlined"
          style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-on-surface-variant)',
            fontSize: '20px',
          }}
        >
          search
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar termo, colaborador, CPF..."
          style={{
            width: '100%',
            backgroundColor: 'var(--color-surface-container-low)',
            border: '1px solid var(--color-outline-variant)',
            borderRadius: 'var(--radius-full)',
            padding: '9px 16px 9px 40px',
            fontSize: '13px',
            color: 'var(--color-on-surface)',
            outline: 'none',
            transition: 'all var(--transition-fast)',
          }}
        />
      </form>

      {/* Right: Actions & Fast Role Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>

        {/* Notification Icon */}
        <button
          className="btn-ghost"
          style={{
            padding: '8px',
            borderRadius: '50%',
            position: 'relative',
            cursor: 'pointer',
            border: 'none',
          }}
          title="Notificações"
        >
          <span className="material-symbols-outlined">notifications</span>
          <span
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              width: '8px',
              height: '8px',
              backgroundColor: 'var(--color-primary)',
              borderRadius: '50%',
            }}
          />
        </button>

        {/* Profile Avatar & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '14px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {currentUser?.first_name ? currentUser.first_name[0] : 'A'}
          </div>
          
          <button
            onClick={logout}
            className="btn-ghost"
            style={{
              padding: '6px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: 'var(--color-error)',
            }}
            title="Sair"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
