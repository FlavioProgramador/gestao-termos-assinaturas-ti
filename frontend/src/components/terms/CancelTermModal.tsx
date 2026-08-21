'use client';

import React, { useState } from 'react';
import { Term } from '@/types';
import { api } from '@/services/api';

interface CancelTermModalProps {
  isOpen: boolean;
  term: Term;
  onClose: () => void;
  onSuccess: () => void;
}

export const CancelTermModal: React.FC<CancelTermModalProps> = ({
  isOpen,
  term,
  onClose,
  onSuccess,
}) => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCancel = async () => {
    if (!reason.trim()) {
      setError('Por favor, informe a justificativa do cancelamento.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.cancelTerm(term.id, reason.trim());
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(26, 27, 33, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '32px',
          boxShadow: 'var(--shadow-modal)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-error-container)',
              color: 'var(--color-error)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span className="material-symbols-outlined">block</span>
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              Cancelar Termo
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
              {term.number} • {term.employee_name}
            </p>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 12px',
              backgroundColor: 'var(--color-error-container)',
              color: 'var(--color-on-error-container)',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="cancelReason">
            Motivo do Cancelamento *
          </label>
          <textarea
            id="cancelReason"
            rows={3}
            className="form-textarea"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex: Mudança de cargo, desistência de admissão ou troca de equipamento..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
          <button onClick={onClose} disabled={loading} className="btn btn-secondary">
            Voltar
          </button>
          <button onClick={handleCancel} disabled={loading || !reason.trim()} className="btn btn-danger">
            {loading ? 'Cancelando...' : 'Confirmar Cancelamento'}
          </button>
        </div>
      </div>
    </div>
  );
};
