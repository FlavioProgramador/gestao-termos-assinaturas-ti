'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { currentUser } = useAuth();

  const navItems = [
    { label: 'Dashboard', href: '/', icon: 'dashboard' },
    { label: 'Termos', href: '/terms', icon: 'description' },
    // { label: 'Equipamentos', href: '/equipments', icon: 'devices' },
    { label: 'Novo Termo', href: '/terms/new', icon: 'add_circle', adminOnly: true },
    { label: 'Templates', href: '/templates', icon: 'article' },
    { label: 'Histórico', href: '/audit', icon: 'history' },
  ];

  const isTIAdmin = !currentUser || currentUser.role === 'TI_ADMIN';

  return (
    <aside
      style={{
        width: 'var(--sidebar-width)',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0,
        backgroundColor: 'var(--color-surface)',
        borderRight: '1px solid var(--color-outline-variant)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 0',
        zIndex: 30,
        flexShrink: 0,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '0 24px 20px',
          borderBottom: '1px solid var(--color-outline-variant)',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-on-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '19px',
              fontWeight: 700,
              fontStyle: 'italic',
              letterSpacing: '-0.02em',
            }}
          >
            dt
          </span>
        </div>
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              fontFamily: 'var(--font-family-brand)',
              fontSize: '20px',
              fontWeight: 700,
              color: 'var(--color-primary)',
              letterSpacing: '0.04em',
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            dress to
          </h2>
          <p
            style={{
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--color-secondary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              marginTop: '2px',
            }}
          >
            Termos & Assinaturas
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
        {navItems.map((item) => {
          if (item.adminOnly && !isTIAdmin) {
            return null;
          }

          // Check if this item is exactly the active path
          let isActive = pathname === item.href;
          
          // If no item is an exact match for the path, highlight the parent directory
          if (!isActive && item.href !== '/' && pathname.startsWith(item.href + '/')) {
            // Only highlight if there isn't a more specific match in navItems (like /terms/new)
            const hasMoreSpecificMatch = navItems.some(nav => pathname === nav.href);
            if (!hasMoreSpecificMatch) {
              isActive = true;
            }
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                fontSize: '14px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--color-on-secondary-container)' : 'var(--color-on-surface-variant)',
                backgroundColor: isActive ? 'var(--color-secondary-container)' : 'transparent',
                borderLeft: isActive ? '4px solid var(--color-primary)' : '4px solid transparent',
                transition: 'all var(--transition-fast)',
              }}
            >
              <span
                className={`material-symbols-outlined ${isActive ? 'fill' : ''}`}
                style={{ color: isActive ? 'var(--color-primary)' : 'inherit' }}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Active User Badge / Footer */}
      <div
        style={{
          padding: '16px 16px 0',
          borderTop: '1px solid var(--color-outline-variant)',
          marginTop: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <div
          style={{
            padding: '12px',
            backgroundColor: 'var(--color-surface-container-low)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary-container)',
              color: 'var(--color-on-primary-container)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            {currentUser?.first_name ? currentUser.first_name[0] : 'U'}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-on-surface)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentUser?.full_name || 'Carregando...'}
            </p>
            <p
              style={{
                fontSize: '11px',
                color: 'var(--color-primary)',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentUser?.role_display || currentUser?.role || 'TI / Administrador'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
