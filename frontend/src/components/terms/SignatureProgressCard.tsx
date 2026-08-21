'use client';

import React from 'react';
import { TermSignature, User, SignerRole } from '@/types';

interface SignatureProgressCardProps {
  signatures: TermSignature[];
  currentUser: User | null;
  onOpenSignModal: (role: SignerRole) => void;
  isTermCancelled?: boolean;
}

export const SignatureProgressCard: React.FC<SignatureProgressCardProps> = ({
  signatures,
  currentUser,
  onOpenSignModal,
  isTermCancelled = false,
}) => {
  // Find signatures for each role
  const empSig = signatures.find((s) => s.signer_role === 'EMPLOYEE');
  const mgrSig = signatures.find((s) => s.signer_role === 'MANAGER');
  const itSig = signatures.find((s) => s.signer_role === 'IT');

  // Determine if current user can sign any pending role
  const canUserSignRole = (sig?: TermSignature): boolean => {
    if (!sig || sig.status !== 'PENDING' || isTermCancelled || !currentUser) return false;

    if (sig.signer_role === 'EMPLOYEE') {
      return (
        currentUser.role === 'EMPLOYEE' ||
        currentUser.role === 'TI_ADMIN' ||
        currentUser.email === sig.signer_email
      );
    }
    if (sig.signer_role === 'MANAGER') {
      return (
        currentUser.role === 'MANAGER' ||
        currentUser.role === 'TI_ADMIN' ||
        currentUser.email === sig.signer_email
      );
    }
    if (sig.signer_role === 'IT') {
      return currentUser.role === 'TI_ADMIN';
    }
    return false;
  };

  const renderSignatureItem = (sig?: TermSignature, title = '', fallbackName = '') => {
    if (!sig) return null;

    const isSigned = sig.status === 'SIGNED';
    const isPending = sig.status === 'PENDING';
    const isLocked = sig.status === 'LOCKED';
    const canSign = canUserSignRole(sig);

    return (
      <div
        key={sig.id}
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: isPending && canSign ? '16px' : '12px 0',
          backgroundColor: isPending && canSign ? 'rgba(220, 225, 255, 0.4)' : 'transparent',
          borderRadius: 'var(--radius-md)',
          transition: 'all var(--transition-fast)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          {/* Icon */}
          <div style={{ marginTop: '2px', flexShrink: 0 }}>
            {isSigned && (
              <span className="material-symbols-outlined fill" style={{ color: 'var(--color-success)', fontSize: '24px' }}>
                check_circle
              </span>
            )}
            {isPending && (
              <span className="material-symbols-outlined fill" style={{ color: 'var(--color-primary)', fontSize: '24px' }}>
                hourglass_top
              </span>
            )}
            {isLocked && (
              <span className="material-symbols-outlined" style={{ color: 'var(--color-outline)', fontSize: '24px' }}>
                lock
              </span>
            )}
          </div>

          {/* Details */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: isLocked ? 'var(--color-outline)' : 'var(--color-on-surface)',
                }}
              >
                {title} ({sig.signer_name || fallbackName})
              </p>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: isSigned
                    ? 'var(--color-success)'
                    : isPending
                    ? 'var(--color-primary)'
                    : 'var(--color-outline)',
                }}
              >
                {sig.status_display}
              </span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', marginTop: '2px' }}>
              {isSigned && sig.signed_at
                ? `Assinado em ${new Date(sig.signed_at).toLocaleString('pt-BR')}`
                : isPending
                ? 'Aguardando assinatura'
                : 'Bloqueado (Aguardando Colaborador e Gestor)'}
            </p>

            {/* Actionable Button if Pending and Authorized */}
            {canSign && (
              <button
                onClick={() => onOpenSignModal(sig.signer_role)}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  marginTop: '12px',
                  padding: '8px 14px',
                  fontSize: '13px',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  draw
                </span>
                Assinar como {sig.signer_role_display}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
          assignment_turned_in
        </span>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
          Progresso de Assinaturas
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {renderSignatureItem(empSig, 'Colaborador', 'Colaborador')}
        <div style={{ height: '1px', backgroundColor: 'var(--color-outline-subtle)' }} />
        {renderSignatureItem(mgrSig, 'Gestor', 'Gestor')}
        <div style={{ height: '1px', backgroundColor: 'var(--color-outline-subtle)' }} />
        {renderSignatureItem(itSig, 'TI', 'Equipe TI')}
      </div>
    </section>
  );
};
