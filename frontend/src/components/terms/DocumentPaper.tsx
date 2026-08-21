'use client';

import React from 'react';
import { Term, TermSignature } from '@/types';

interface DocumentPaperProps {
  termNumber?: string;
  templateName?: string;
  templateVersion?: string;
  content: string;
  signatures?: TermSignature[];
  documentHash?: string;
  createdAt?: string;
}

export const DocumentPaper: React.FC<DocumentPaperProps> = ({
  termNumber = 'TERMO_NOVO',
  templateName = 'Termo de Responsabilidade',
  templateVersion = '1.0',
  content,
  signatures = [],
  documentHash,
  createdAt,
}) => {
  const paragraphs = content.split('\n');

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface-container-lowest)',
        border: '1px solid var(--color-outline-variant)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        padding: '48px',
        maxWidth: '850px',
        margin: '0 auto',
        position: 'relative',
      }}
    >
      {/* Paper Header */}
      <div
        style={{
          borderBottom: '2px solid var(--color-primary)',
          paddingBottom: '20px',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              backgroundColor: 'var(--color-primary)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-on-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '18px',
                fontWeight: 700,
                fontStyle: 'italic',
              }}
            >
              dt
            </span>
          </div>
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-family-brand)',
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--color-primary)',
                letterSpacing: '0.03em',
              }}
            >
              dress to
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
              Gestão de Termos e Assinaturas Corporativas
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span
            style={{
              fontFamily: 'var(--font-family-mono)',
              fontSize: '13px',
              fontWeight: 700,
              backgroundColor: 'var(--color-primary-fixed)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-primary)',
            }}
          >
            {termNumber}
          </span>
          <p style={{ fontSize: '11px', color: 'var(--color-outline)', marginTop: '4px' }}>
            Versão: {templateVersion}
          </p>
        </div>
      </div>

      {/* Document Content - Pure Black text on Pure White */}
      <div
        style={{
          fontSize: '14.5px',
          lineHeight: '1.8',
          color: '#111111',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          textAlign: 'justify',
        }}
      >
        {paragraphs.map((para, idx) => {
          const clean = para.trim();
          if (!clean) return <div key={idx} style={{ height: '8px' }} />;

          const isHeader =
            clean.startsWith('TERMO DE') ||
            clean.startsWith('1.') ||
            clean.startsWith('2.') ||
            clean.startsWith('3.') ||
            clean.startsWith('4.');

          if (isHeader) {
            return (
              <h3
                key={idx}
                style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#000000',
                  marginTop: '16px',
                  marginBottom: '4px',
                  letterSpacing: '0.02em',
                }}
              >
                {clean}
              </h3>
            );
          }

          return (
            <p key={idx} style={{ color: '#111111' }}>
              {clean}
            </p>
          );
        })}
      </div>

      {/* Signatures Container */}
      {signatures.length > 0 && (
        <div
          style={{
            marginTop: '40px',
            paddingTop: '24px',
            borderTop: '2px solid #eeeeee',
          }}
        >
          <h4
            style={{
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#333333',
              marginBottom: '16px',
            }}
          >
            Quadro Oficial de Assinaturas
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
            }}
          >
            {signatures.map((sig) => {
              const isSigned = sig.status === 'SIGNED';
              return (
                <div
                  key={sig.id}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isSigned ? '#ffffff' : '#fbfbfb',
                    border: `1px solid ${isSigned ? '#286438' : '#e0e0e0'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                        {sig.signer_role_display}
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isSigned ? 'var(--color-success-container)' : '#f0f0f0',
                          color: isSigned ? 'var(--color-success)' : '#777777',
                        }}
                      >
                        {sig.status_display}
                      </span>
                    </div>

                    {/* Handwritten drawn signature image if available */}
                    {isSigned && sig.signature_image ? (
                      <div
                        style={{
                          height: '60px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '8px 0',
                          borderBottom: '1px solid #111111',
                          paddingBottom: '4px',
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={sig.signature_image}
                          alt={`Assinatura de ${sig.signer_name}`}
                          style={{ maxHeight: '52px', maxWidth: '100%', objectFit: 'contain' }}
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          height: '40px',
                          display: 'flex',
                          alignItems: 'flex-end',
                          margin: '8px 0',
                          borderBottom: '1px solid #999999',
                        }}
                      >
                        {isSigned && (
                          <span style={{ fontSize: '11px', fontStyle: 'italic', color: '#286438', paddingBottom: '2px' }}>
                            ✓ Assinado digitalmente
                          </span>
                        )}
                      </div>
                    )}

                    <p style={{ fontSize: '13px', fontWeight: 700, color: '#111111' }}>{sig.signer_name}</p>
                    <p style={{ fontSize: '11px', color: '#555555' }}>{sig.signer_email}</p>
                  </div>

                  {isSigned && sig.signed_at && (
                    <p style={{ fontSize: '10px', color: '#286438', marginTop: '8px', fontWeight: 600 }}>
                      {new Date(sig.signed_at).toLocaleString('pt-BR')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Integrity Hash Stamp */}
      {documentHash && (
        <div
          style={{
            marginTop: '28px',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-surface-container-low)',
            border: '1px solid var(--color-outline-variant)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span className="material-symbols-outlined" style={{ color: 'var(--color-success)', fontSize: '24px' }}>
            lock
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-on-surface)' }}>
              Documento Final Validado Eletronicamente (SHA-256)
            </p>
            <p
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-family-mono)',
                color: 'var(--color-on-surface-variant)',
                wordBreak: 'break-all',
              }}
            >
              {documentHash}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
