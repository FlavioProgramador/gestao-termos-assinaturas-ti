'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/services/api';

interface VerificationData {
  id: number;
  term_number: string;
  template_name: string;
  employee_name: string;
  employee_position?: string;
  status: string;
  status_display: string;
  document_hash: string;
  is_valid: boolean;
  completed_at?: string;
  created_at: string;
  signatures: Array<{
    role: string;
    name: string;
    email: string;
    status: string;
    signed_at?: string | null;
  }>;
}

export default function VerifyTermPage() {
  const params = useParams();
  const termId = Number(params?.id);

  const [data, setData] = useState<VerificationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!termId || isNaN(termId)) {
      setError('Identificador de termo invalido.');
      setLoading(false);
      return;
    }

    const fetchVerification = async () => {
      try {
        setLoading(true);
        const res = await api.verifyDocumentHash(termId);
        setData(res);
      } catch (err: any) {
        setError(err?.message || 'Nao foi possivel verificar este documento.');
      } finally {
        setLoading(false);
      }
    };

    fetchVerification();
  }, [termId]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-surface-container-lowest)', padding: '24px' }}>
        <div className="spinner" style={{ width: '36px', height: '36px', borderWidth: '3px' }} />
        <p style={{ marginTop: '16px', color: 'var(--color-on-surface-variant)', fontSize: '14px' }}>
          Consultando registros de autenticidade criptografica...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-surface-container-lowest)', padding: '24px' }}>
        <div className="card" style={{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '36px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--color-error-container)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-error)', fontSize: '32px' }}>
              gpp_bad
            </span>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-on-surface)', marginBottom: '8px' }}>
            Documento Nao Localizado
          </h2>
          <p style={{ color: 'var(--color-on-surface-variant)', fontSize: '14px', marginBottom: '24px' }}>
            {error || 'Nao encontramos um registro de termo correspondente a este identificador no SGTA.'}
          </p>
          <a href="/" className="btn btn-secondary" style={{ width: '100%' }}>
            Voltar ao Inicio
          </a>
        </div>
      </div>
    );
  }

  const isValid = data.is_valid;

  return (
    <main style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface-container-lowest)', padding: '40px 20px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: '680px', width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-primary-container)', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 700, marginBottom: '12px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>verified_user</span>
            SGTA • DRESS TO
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Validacao de Autenticidade Digital
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
            Certificado publico de integridade e registro eletronico de assinaturas
          </p>
        </div>

        <div className="card" style={{ padding: '28px', borderTop: `4px solid ${isValid ? 'var(--color-success)' : 'var(--color-error)'}` }}>
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: isValid ? 'var(--color-success-container)' : 'var(--color-error-container)',
              color: isValid ? 'var(--color-success)' : 'var(--color-error)',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '24px',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '32px', flexShrink: 0 }}>
              {isValid ? 'check_circle' : 'warning'}
            </span>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
                {isValid ? 'Documento Autentico e Integro' : 'Documento em Andamento / Pendente'}
              </h2>
              <p style={{ fontSize: '13px', margin: '2px 0 0', opacity: 0.9 }}>
                {isValid
                  ? 'Todas as assinaturas foram conferidas e o carimbo criptografico SHA-256 e valido.'
                  : 'Este documento ainda nao possui todas as assinaturas concluidas no sistema.'}
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--color-outline)', fontWeight: 600, textTransform: 'uppercase' }}>
                Numero do Termo
              </span>
              <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-on-surface)', marginTop: '2px' }}>
                {data.term_number}
              </p>
            </div>

            <div>
              <span style={{ fontSize: '11px', color: 'var(--color-outline)', fontWeight: 600, textTransform: 'uppercase' }}>
                Tipo / Modelo
              </span>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)', marginTop: '2px' }}>
                {data.template_name}
              </p>
            </div>

            <div>
              <span style={{ fontSize: '11px', color: 'var(--color-outline)', fontWeight: 600, textTransform: 'uppercase' }}>
                Colaborador(a)
              </span>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)', marginTop: '2px' }}>
                {data.employee_name} {data.employee_position ? `(${data.employee_position})` : ''}
              </p>
            </div>

            <div>
              <span style={{ fontSize: '11px', color: 'var(--color-outline)', fontWeight: 600, textTransform: 'uppercase' }}>
                Data de Conclusao
              </span>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)', marginTop: '2px' }}>
                {data.completed_at ? new Date(data.completed_at).toLocaleString('pt-BR') : 'Pendente'}
              </p>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-on-surface)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary)' }}>
                draw
              </span>
              Assinaturas Registradas
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {data.signatures.map((sig, idx) => {
                const isSigDone = sig.status === 'SIGNED';
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-surface-container-low)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {sig.role.toUpperCase()}
                      </span>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)', margin: '1px 0' }}>
                        {sig.name}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--color-outline)' }}>
                        {sig.email}
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isSigDone ? 'var(--color-success-container)' : 'var(--color-surface-container-high)',
                          color: isSigDone ? 'var(--color-success)' : 'var(--color-outline)',
                        }}
                      >
                        {isSigDone ? 'ASSINADO' : 'PENDENTE'}
                      </span>
                      {sig.signed_at && (
                        <p style={{ fontSize: '11px', color: 'var(--color-outline)', marginTop: '4px' }}>
                          {new Date(sig.signed_at).toLocaleString('pt-BR')}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {data.document_hash && (
            <div style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-container-high)', marginBottom: '24px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  fingerprint
                </span>
                HASH CRIPTOGRAFICO DE INTEGRIDADE (SHA-256)
              </span>
              <code style={{ fontSize: '11px', color: 'var(--color-on-surface)', wordBreak: 'break-all', display: 'block', marginTop: '4px' }}>
                {data.document_hash}
              </code>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a
              href={api.getPdfDownloadUrl(data.id)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ flex: 1, height: '44px', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                download
              </span>
              Visualizar PDF Oficial
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
