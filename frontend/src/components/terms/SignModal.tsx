'use client';

import React, { useState, useRef } from 'react';
import { SignerRole, Term } from '@/types';
import { api } from '@/services/api';
import { SignaturePad, SignaturePadHandle } from './SignaturePad';

interface SignModalProps {
  isOpen: boolean;
  term: Term;
  roleToSign: SignerRole | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const SignModal: React.FC<SignModalProps> = ({
  isOpen,
  term,
  roleToSign,
  onClose,
  onSuccess,
}) => {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sigPadRef = useRef<SignaturePadHandle>(null);

  if (!isOpen || !roleToSign) return null;

  const roleTitle =
    roleToSign === 'EMPLOYEE'
      ? 'Colaborador(a)'
      : roleToSign === 'MANAGER'
      ? 'Gestor(a)'
      : 'Equipe de TI';

  const handleSign = async () => {
    if (!agreed) {
      setError('Você deve marcar a caixa de declaração para confirmar sua assinatura.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const sigImg = sigPadRef.current?.getSignatureDataUrl() || undefined;
      await api.signTerm(term.id, roleToSign, true, sigImg);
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
          maxWidth: '560px',
          padding: '28px',
          boxShadow: 'var(--shadow-modal)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-fixed)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span className="material-symbols-outlined fill">draw</span>
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              Assinar Documento com Traço Manuscrito
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
              {term.number} • Papel: <b>{roleTitle}</b>
            </p>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '12px',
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

        {/* Signature Pad */}
        <div style={{ marginBottom: '20px' }}>
          <label className="form-label" style={{ marginBottom: '6px' }}>
            Desenhe sua assinatura abaixo (com mouse, caneta ou dedo):
          </label>
          <SignaturePad ref={sigPadRef} height={160} />
        </div>

        {/* Declaration Box */}
        <div
          style={{
            padding: '14px 16px',
            backgroundColor: 'var(--color-surface-container-low)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-outline-variant)',
            fontSize: '13px',
            lineHeight: '1.5',
            color: 'var(--color-on-surface)',
            marginBottom: '16px',
          }}
        >
          <p>
            Ao confirmar esta assinatura, você atesta a veracidade de todas as informações descritas no termo{' '}
            <b>{term.number}</b> e confirma o recebimento / ciência das cláusulas de responsabilidade.
          </p>
        </div>

        {/* Checkbox agreement */}
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--color-on-surface)',
            marginBottom: '24px',
          }}
        >
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            style={{ width: '18px', height: '18px', marginTop: '2px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
          />
          <span>Declaro que li e concordo integralmente com os termos e condições deste documento.</span>
        </label>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button onClick={onClose} disabled={loading} className="btn btn-secondary">
            Cancelar
          </button>
          <button
            onClick={handleSign}
            disabled={!agreed || loading}
            className="btn btn-primary"
            style={{ minWidth: '140px' }}
          >
            {loading ? (
              'Processando...'
            ) : (
              <>
                <span className="material-symbols-outlined fill">verified</span>
                Confirmar Assinatura
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

