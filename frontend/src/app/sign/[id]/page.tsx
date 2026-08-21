'use client';

import React, { useEffect, useState, useRef, Suspense, use } from 'react';
import { useSearchParams } from 'next/navigation';
import { Term, SignerRole, TermSignature } from '@/types';
import { api } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DocumentPaper } from '@/components/terms/DocumentPaper';
import { SignModal } from '@/components/terms/SignModal';
import { SignaturePad, SignaturePadHandle } from '@/components/terms/SignaturePad';

function StandaloneSignContent({ termId }: { termId: number }) {
  const searchParams = useSearchParams();
  const requestedRole = (searchParams.get('role') as SignerRole) || null;

  const [term, setTerm] = useState<Term | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sigPadRef = useRef<SignaturePadHandle>(null);

  // In-page direct signing state
  const [selectedRole, setSelectedRole] = useState<SignerRole | null>(requestedRole);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [signSuccessMessage, setSignSuccessMessage] = useState<string | null>(null);

  // Modal State fallback
  const [signModalOpen, setSignModalOpen] = useState(false);
  const [modalRole, setModalRole] = useState<SignerRole | null>(null);

  const loadTerm = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);
      const data = await api.getTerm(termId);
      setTerm(data);
    } catch (err) {
      if (!silent) setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadTerm();
  }, [termId]);

  // Real-time polling
  useEffect(() => {
    if (!term || term.status === 'COMPLETED' || term.status === 'CANCELLED') {
      return;
    }
    const interval = setInterval(() => {
      loadTerm(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [term?.status, termId]);

  // Auto set active role if requestedRole becomes available
  useEffect(() => {
    if (term) {
      if (requestedRole) {
        setSelectedRole(requestedRole);
      } else {
        const firstPending = term.signatures?.find((s) => s.status === 'PENDING');
        if (firstPending) {
          setSelectedRole(firstPending.signer_role);
        }
      }
    }
  }, [term, requestedRole]);

  const handleDirectSign = async (roleToSign: SignerRole) => {
    if (!agreementChecked) {
      alert('Por favor, marque a caixa de concordância com os termos antes de assinar.');
      return;
    }

    try {
      setIsSigning(true);
      setError(null);
      const sigImg = sigPadRef.current?.getSignatureDataUrl() || undefined;
      await api.signTerm(termId, roleToSign, true, sigImg);
      setSignSuccessMessage('Assinatura eletrônica realizada com sucesso!');
      await loadTerm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSigning(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px', color: 'var(--color-outline)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '36px', animation: 'spin 1s linear infinite' }}>
          sync
        </span>
        <p style={{ marginTop: '12px', fontSize: '15px' }}>Carregando documento oficial...</p>
      </div>
    );
  }

  if (error && !term) {
    return (
      <div className="card" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center' }}>
        <span className="material-symbols-outlined fill" style={{ fontSize: '48px', color: 'var(--color-error)', marginBottom: '12px' }}>
          error
        </span>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-error)' }}>
          Documento não encontrado ou indisponível
        </h2>
        <p style={{ marginTop: '8px', color: 'var(--color-on-surface-variant)' }}>{error}</p>
      </div>
    );
  }

  if (!term) return null;

  const targetSig = selectedRole ? term.signatures?.find((s) => s.signer_role === selectedRole) : null;
  const isTargetSigned = targetSig?.status === 'SIGNED';
  const isTargetPending = targetSig?.status === 'PENDING';
  const isTargetLocked = targetSig?.status === 'LOCKED';
  const isCompleted = term.status === 'COMPLETED';

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Brand Header Banner */}
      <div
        className="card"
        style={{
          padding: '24px',
          marginBottom: '24px',
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-on-primary)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '22px',
                fontWeight: 700,
                fontStyle: 'italic',
              }}
            >
              dt
            </span>
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, letterSpacing: '0.02em', lineHeight: 1.2 }}>
              Portal de Assinatura Eletrônica • Dress To
            </h1>
            <p style={{ fontSize: '13px', opacity: 0.9, marginTop: '2px' }}>
              Termo <b>{term.number}</b> • Destinatário: <b>{term.employee_name}</b>
            </p>
          </div>
        </div>

        <StatusBadge status={term.status} label={term.status_display} />
      </div>

      {/* Success Notification if signed */}
      {signSuccessMessage && (
        <div
          style={{
            padding: '16px 20px',
            backgroundColor: 'var(--color-success-container)',
            color: 'var(--color-on-success-container)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <span className="material-symbols-outlined fill" style={{ fontSize: '24px', color: 'var(--color-success)' }}>
            check_circle
          </span>
          <div>
            <p style={{ fontWeight: 700, fontSize: '14px' }}>{signSuccessMessage}</p>
            <p style={{ fontSize: '12px' }}>
              Seu registro foi gravado com segurança e a trilha de auditoria foi atualizada.
            </p>
          </div>
        </div>
      )}

      {/* Target Signer Action Card */}
      {targetSig && (
        <div
          className="card"
          style={{
            padding: '24px',
            marginBottom: '28px',
            border: `2px solid ${isTargetSigned ? 'var(--color-success)' : 'var(--color-primary)'}`,
            backgroundColor: isTargetSigned ? 'var(--color-surface-container-low)' : 'var(--color-primary-fixed)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Destinado para:
              </span>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)', marginTop: '2px' }}>
                {targetSig.signer_name} ({targetSig.signer_role_display})
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                {targetSig.signer_email} {targetSig.signer_cpf ? `• CPF: ${targetSig.signer_cpf}` : ''}
              </p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: isTargetSigned ? 'var(--color-success-container)' : 'var(--color-surface-container-lowest)',
                  color: isTargetSigned ? 'var(--color-success)' : 'var(--color-primary)',
                  display: 'inline-block',
                }}
              >
                {isTargetSigned ? '✓ Assinatura Concluída' : isTargetPending ? 'Aguardando sua Assinatura' : 'Bloqueado'}
              </span>
              {isTargetSigned && targetSig.signed_at && (
                <p style={{ fontSize: '11px', color: 'var(--color-success)', marginTop: '4px' }}>
                  Assinado em {new Date(targetSig.signed_at).toLocaleString('pt-BR')}
                </p>
              )}
            </div>
          </div>

          {/* Actionable Signature Controls */}
          {isTargetPending && (
            <div
              style={{
                marginTop: '20px',
                paddingTop: '16px',
                borderTop: '1px solid var(--color-outline-variant)',
              }}
            >
              <div style={{ marginBottom: '20px' }}>
                <label className="form-label" style={{ marginBottom: '8px', fontWeight: 600 }}>
                  Desenhe sua assinatura abaixo (com mouse, caneta ou toque):
                </label>
                <SignaturePad ref={sigPadRef} height={170} />
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  cursor: 'pointer',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: 'var(--color-on-surface)',
                  marginBottom: '18px',
                }}
              >
                <input
                  type="checkbox"
                  checked={agreementChecked}
                  onChange={(e) => setAgreementChecked(e.target.checked)}
                  style={{ width: '18px', height: '18px', marginTop: '2px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                />
                <span>
                  Declaro que li atentamente e concordo integralmente com todas as cláusulas e especificações deste termo.
                </span>
              </label>

              <button
                type="button"
                onClick={() => handleDirectSign(targetSig.signer_role)}
                disabled={!agreementChecked || isSigning}
                className="btn btn-primary"
                style={{ minWidth: '220px', padding: '12px 24px', fontSize: '15px' }}
              >
                <span className="material-symbols-outlined fill" style={{ fontSize: '20px' }}>
                  verified
                </span>
                {isSigning ? 'Processando Assinatura...' : `Confirmar Assinatura como ${targetSig.signer_role_display}`}
              </button>
            </div>
          )}

          {isCompleted && (
            <div style={{ marginTop: '16px' }}>
              <a
                href={api.getPdfDownloadUrl(term.id)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  download
                </span>
                Baixar Cópia Oficial em PDF
              </a>
            </div>
          )}
        </div>
      )}

      {/* Complete Document Paper Preview */}
      <DocumentPaper
        termNumber={term.number}
        templateName={term.template_name}
        templateVersion={term.template_version}
        content={term.rendered_content_snapshot || term.template_content_snapshot || ''}
        signatures={term.signatures || []}
        documentHash={term.document_hash}
        createdAt={term.created_at}
      />

      <SignModal
        isOpen={signModalOpen}
        term={term}
        roleToSign={modalRole}
        onClose={() => setSignModalOpen(false)}
        onSuccess={() => loadTerm(false)}
      />
    </div>
  );
}

export default function StandaloneSignPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const termId = Number(resolvedParams.id);

  return (
    <Suspense fallback={<div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-outline)' }}>Carregando...</div>}>
      <StandaloneSignContent termId={termId} />
    </Suspense>
  );
}
