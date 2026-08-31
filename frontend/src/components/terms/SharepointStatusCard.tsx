'use client';

import React, { useState, useEffect } from 'react';
import { SharePointSync } from '@/types';
import { api } from '@/services/api';

interface SharepointStatusCardProps {
  syncRecord?: SharePointSync;
  onRefresh?: () => void;
}

export const SharepointStatusCard: React.FC<SharepointStatusCardProps> = ({ syncRecord, onRefresh }) => {
  const [retrying, setRetrying] = useState(false);

  // Smart Polling: Auto-refresh every 3s if status is PENDING or during active retry
  useEffect(() => {
    if (!syncRecord || syncRecord.status !== 'PENDING') return;

    const interval = setInterval(() => {
      if (onRefresh) {
        onRefresh();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [syncRecord?.status, onRefresh]);

  if (!syncRecord) return null;

  const isSuccess = syncRecord.status === 'SUCCESS';
  const isFailed = syncRecord.status === 'FAILED';
  const isPending = syncRecord.status === 'PENDING';

  const handleRetry = async () => {
    try {
      setRetrying(true);
      await api.retrySharePointSync(syncRecord.id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(`Falha ao reprocessar envio: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRetrying(false);
    }
  };

  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            className="material-symbols-outlined"
            style={{
              color: 'var(--color-primary)',
              animation: (isPending || retrying) ? 'spin 2s linear infinite' : 'none'
            }}
          >
            cloud_sync
          </span>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Sincronização SharePoint
          </h3>
        </div>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: isSuccess
              ? 'var(--color-success-container)'
              : isFailed
              ? 'var(--color-error-container)'
              : 'var(--color-surface-container-high)',
            color: isSuccess
              ? 'var(--color-success)'
              : isFailed
              ? 'var(--color-error)'
              : 'var(--color-on-surface-variant)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {isPending && <span className="spinner" style={{ width: '10px', height: '10px', borderWidth: '1.5px' }} />}
          {syncRecord.status_display}
        </span>
      </div>

      <div style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {syncRecord.file_path && (
          <p>
            <b>Caminho:</b> <code style={{ fontSize: '12px' }}>{syncRecord.file_path}</code>
          </p>
        )}
        {syncRecord.file_url && (
          <p>
            <b>Link:</b>{' '}
            <a
              href={syncRecord.file_url}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}
            >
              Abrir no SharePoint
            </a>
          </p>
        )}
        {syncRecord.error_message && (
          <p style={{ color: 'var(--color-error)' }}>
            <b>Erro:</b> {syncRecord.error_message}
          </p>
        )}
        <p style={{ fontSize: '11px', color: 'var(--color-outline)' }}>
          Tentativas: {syncRecord.attempt_count}
          {syncRecord.last_attempt_at && ` • Última tentativa: ${new Date(syncRecord.last_attempt_at).toLocaleString('pt-BR')}`}
        </p>

        {isFailed && (
          <button
            onClick={handleRetry}
            disabled={retrying}
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '10px', alignSelf: 'flex-start' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              refresh
            </span>
            {retrying ? 'Reenviando...' : 'Tentar Novamente'}
          </button>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </section>
  );
};
