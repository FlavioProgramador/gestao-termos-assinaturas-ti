'use client';

import React, { useState } from 'react';
import { Term } from '@/types';

interface ShareLinksCardProps {
  term: Term;
}

export const ShareLinksCard: React.FC<ShareLinksCardProps> = ({ term }) => {
  const [copiedRole, setCopiedRole] = useState<string | null>(null);

  if (term.status === 'DRAFT' || term.status === 'CANCELLED') {
    return null;
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const empLink = `${origin}/sign/${term.id}?role=EMPLOYEE`;
  const mgrLink = `${origin}/sign/${term.id}?role=MANAGER`;
  const generalLink = `${origin}/sign/${term.id}`;

  const copyToClipboard = (link: string, roleKey: string) => {
    navigator.clipboard.writeText(link);
    setCopiedRole(roleKey);
    setTimeout(() => setCopiedRole(null), 3000);
  };

  const getWhatsAppLink = (recipientName: string, link: string) => {
    const text = `Olá, ${recipientName}! Segue o link para assinatura eletrônica do termo ${term.number} (Dress To): ${link}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  };

  const getEmailLink = (recipientEmail: string, recipientName: string, link: string) => {
    const subject = `Assinatura do Termo ${term.number} - Dress To`;
    const body = `Olá, ${recipientName},\n\nPor favor, acesse o link abaixo para assinar digitalmente o termo corporativo ${term.number}:\n\n${link}\n\nAtenciosamente,\nEquipe de TI - Dress To`;
    return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const empSig = term.signatures?.find((s) => s.signer_role === 'EMPLOYEE');
  const mgrSig = term.signatures?.find((s) => s.signer_role === 'MANAGER');

  return (
    <section className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
          share
        </span>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
          Links para Envio de Assinatura
        </h3>
      </div>

      <p style={{ fontSize: '12.5px', color: 'var(--color-on-surface-variant)', marginBottom: '16px' }}>
        Copie e envie o link direto para o colaborador e o gestor assinarem digitalmente de qualquer dispositivo.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Colaborador Link Box */}
        <div
          style={{
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: empSig?.status === 'SIGNED' ? 'var(--color-surface-container-low)' : 'var(--color-primary-fixed)',
            border: '1px solid var(--color-outline-variant)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              👤 Link do Colaborador ({term.employee_name})
            </span>
            {empSig?.status === 'SIGNED' ? (
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-success)' }}>
                ✓ Já assinou
              </span>
            ) : (
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-warning)' }}>
                Pendente
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => copyToClipboard(empLink, 'EMPLOYEE')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                {copiedRole === 'EMPLOYEE' ? 'check' : 'content_copy'}
              </span>
              {copiedRole === 'EMPLOYEE' ? 'Link Copiado!' : 'Copiar Link'}
            </button>

            <a
              href={getWhatsAppLink(term.employee_name, empLink)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              title="Compartilhar via WhatsApp"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#25D366' }}>
                chat
              </span>
            </a>

            {term.employee_email && (
              <a
                href={getEmailLink(term.employee_email, term.employee_name, empLink)}
                className="btn btn-secondary btn-sm"
                title="Enviar por E-mail"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  mail
                </span>
              </a>
            )}
          </div>
        </div>

        {/* Gestor Link Box */}
        <div
          style={{
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: mgrSig?.status === 'SIGNED' ? 'var(--color-surface-container-low)' : 'var(--color-primary-fixed)',
            border: '1px solid var(--color-outline-variant)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              👔 Link do Gestor ({term.manager_name || 'Gestor Responsável'})
            </span>
            {mgrSig?.status === 'SIGNED' ? (
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-success)' }}>
                ✓ Já assinou
              </span>
            ) : (
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-warning)' }}>
                Pendente
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => copyToClipboard(mgrLink, 'MANAGER')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                {copiedRole === 'MANAGER' ? 'check' : 'content_copy'}
              </span>
              {copiedRole === 'MANAGER' ? 'Link Copiado!' : 'Copiar Link'}
            </button>

            <a
              href={getWhatsAppLink(term.manager_name || 'Gestor', mgrLink)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              title="Compartilhar via WhatsApp"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#25D366' }}>
                chat
              </span>
            </a>

            {term.manager_email && (
              <a
                href={getEmailLink(term.manager_email, term.manager_name || 'Gestor', mgrLink)}
                className="btn btn-secondary btn-sm"
                title="Enviar por E-mail"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                  mail
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
