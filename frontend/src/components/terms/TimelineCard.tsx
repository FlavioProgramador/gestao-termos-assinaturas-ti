'use client';

import React from 'react';
import { TermHistoryItem } from '@/types';

interface TimelineCardProps {
  history: TermHistoryItem[];
}

export const TimelineCard: React.FC<TimelineCardProps> = ({ history }) => {
  return (
    <section className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
          history
        </span>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
          Histórico e Auditoria
        </h3>
      </div>

      {history.length === 0 ? (
        <p style={{ fontSize: '13px', color: 'var(--color-outline)' }}>Nenhum evento registrado ainda.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {history.map((item, idx) => {
            const isLast = idx === history.length - 1;
            const dateStr = new Date(item.created_at).toLocaleString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div key={item.id} style={{ display: 'flex', gap: '16px', minHeight: isLast ? 'auto' : '64px' }}>
                {/* Node marker & connector */}
                <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: idx === 0 ? 'var(--color-primary)' : 'var(--color-surface-container-lowest)',
                      border: `2px solid ${idx === 0 ? 'var(--color-primary)' : 'var(--color-outline)'}`,
                      zIndex: 2,
                      marginTop: '4px',
                    }}
                  />
                  {!isLast && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '16px',
                        bottom: 0,
                        width: '2px',
                        backgroundColor: 'var(--color-outline-variant)',
                        zIndex: 1,
                      }}
                    />
                  )}
                </div>

                {/* Content */}
                <div style={{ paddingBottom: isLast ? '0' : '20px', minWidth: 0, flex: 1 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface)' }}>
                    {item.description}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', marginTop: '2px' }}>
                    {dateStr}
                    {item.performed_by_name && ` • Por ${item.performed_by_name}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
