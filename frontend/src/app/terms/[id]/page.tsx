'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Term, SignerRole } from '@/types';
import { api } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DocumentPaper } from '@/components/terms/DocumentPaper';
import { SignatureProgressCard } from '@/components/terms/SignatureProgressCard';
import { ShareLinksCard } from '@/components/terms/ShareLinksCard';
import { TimelineCard } from '@/components/terms/TimelineCard';
import { SharepointStatusCard } from '@/components/terms/SharepointStatusCard';
import { SignModal } from '@/components/terms/SignModal';
import { CancelTermModal } from '@/components/terms/CancelTermModal';
import { useAuth } from '@/context/AuthContext';

export default function TermDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const termId = Number(resolvedParams.id);

  const [term, setTerm] = useState<Term | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());

  // Modal States
  const [signModalOpen, setSignModalOpen] = useState(false);
  const [roleToSign, setRoleToSign] = useState<SignerRole | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const { currentUser } = useAuth();

  const loadTerm = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);
      const data = await api.getTerm(termId);
      setTerm(data);
      setLastRefreshedAt(new Date());
    } catch (err) {
      if (!silent) setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadTerm();
  }, [termId]);

  // Real-time automatic polling when term is awaiting signatures
  useEffect(() => {
    if (!term || term.status === 'COMPLETED' || term.status === 'CANCELLED') {
      return;
    }

    const interval = setInterval(() => {
      loadTerm(true); // silent background refresh
    }, 3500);

    return () => clearInterval(interval);
  }, [term?.status, termId]);

  const handleOpenSign = (role: SignerRole) => {
    setRoleToSign(role);
    setSignModalOpen(true);
  };

  const handleSendForSignatures = async () => {
    if (!term) return;
    try {
      setIsSending(true);
      await api.sendForSignatures(term.id);
      await loadTerm();
    } catch (err) {
      alert(`Erro ao enviar termo: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--color-outline)' }}>
        <p>Carregando detalhes do termo...</p>
      </div>
    );
  }

  if (error || !term) {
    return (
      <div className="card" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center' }}>
        <span className="material-symbols-outlined fill" style={{ fontSize: '48px', color: 'var(--color-error)', marginBottom: '16px' }}>
          error
        </span>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Não foi possível carregar o termo</h2>
        <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginBottom: '24px' }}>{error || 'Termo não encontrado.'}</p>
        <Link href="/terms" className="btn btn-secondary">
          Voltar para a Listagem
        </Link>
      </div>
    );
  }

  const isDraft = term.status === 'DRAFT';
  const isCompleted = term.status === 'COMPLETED';
  const isCancelled = term.status === 'CANCELLED';
  const isTIAdmin = !currentUser || currentUser.role === 'TI_ADMIN';
  const isAutoUpdating = !isCompleted && !isCancelled;

  return (
    <div>
      {/* Breadcrumb & Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
          <Link href="/terms" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              arrow_back
            </span>
            Termos
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{term.number}</span>
        </div>

        {isAutoUpdating && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: 'var(--color-success)',
              backgroundColor: 'var(--color-success-container)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
                display: 'inline-block',
                animation: 'pulse 1.5s infinite',
              }}
            />
            Atualização automática em tempo real
          </div>
        )}
      </div>

      {/* Top Header & Actions Bar */}
      <div
        className="card"
        style={{
          padding: '24px',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              {term.number}
            </h1>
            <StatusBadge status={term.status} label={term.status_display} />
          </div>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)' }}>
            Colaborador: <b>{term.employee_name}</b> • Modelo: {term.template_name} (v{term.template_version})
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isDraft && isTIAdmin && (
            <button
              onClick={handleSendForSignatures}
              disabled={isSending}
              className="btn btn-primary"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                send
              </span>
              {isSending ? 'Enviando...' : 'Enviar para Assinaturas'}
            </button>
          )}

          {isCompleted && (
            <a
              href={api.getPdfDownloadUrl(term.id)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                download
              </span>
              Baixar PDF Oficial
            </a>
          )}

          <button onClick={() => loadTerm(false)} className="btn btn-secondary btn-sm" title="Atualizar dados agora">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              refresh
            </span>
          </button>

          {!isCompleted && !isCancelled && isTIAdmin && (
            <button onClick={() => setCancelModalOpen(true)} className="btn btn-ghost" style={{ color: 'var(--color-error)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                cancel
              </span>
              Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gap: '28px',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Official Document Paper */}
        <div style={{ gridColumn: 'span 8' }}>
          <DocumentPaper
            termNumber={term.number}
            templateName={term.template_name}
            templateVersion={term.template_version}
            content={term.rendered_content_snapshot || term.template_content_snapshot || ''}
            signatures={term.signatures || []}
            documentHash={term.document_hash}
            createdAt={term.created_at}
          />
        </div>

        {/* Right Column: Contextual Cards */}
        <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Share Links Card (WhatsApp, Email, Copy Link) */}
          <ShareLinksCard term={term} />

          {/* Signatures Progress Card */}
          <SignatureProgressCard
            signatures={term.signatures || []}
            currentUser={currentUser}
            onOpenSignModal={handleOpenSign}
            isTermCancelled={isCancelled}
          />

          {/* SharePoint Sync Card if Completed */}
          {term.sharepoint_sync && (
            <SharepointStatusCard syncRecord={term.sharepoint_sync} onRefresh={() => loadTerm(false)} />
          )}

          {/* Audit History Timeline Card */}
          <TimelineCard history={term.history || []} />
        </div>
      </div>

      {/* Modals */}
      <SignModal
        isOpen={signModalOpen}
        term={term}
        roleToSign={roleToSign}
        onClose={() => setSignModalOpen(false)}
        onSuccess={() => loadTerm(false)}
      />

      <CancelTermModal
        isOpen={cancelModalOpen}
        term={term}
        onClose={() => setCancelModalOpen(false)}
        onSuccess={() => loadTerm(false)}
      />
    </div>
  );
}
