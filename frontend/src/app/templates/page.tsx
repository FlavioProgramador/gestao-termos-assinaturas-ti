'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Template } from '@/types';
import { api } from '@/services/api';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await api.getTemplates();
        setTemplates(data);
        if (data.length > 0) {
          setSelectedTemplate(data[0]);
        }
      } catch (err) {
        console.error('Error loading templates:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '24px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Modelos de Termos Corporativos
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
            Templates padronizados e versionados com tags dinâmicas para geração de termos.
          </p>
        </div>
        <Link href="/terms/new" className="btn btn-primary">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
            add_circle
          </span>
          Emitir com Modelo
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px', alignItems: 'start' }}>
        {/* Left Column: Template List */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {loading ? (
            <p style={{ color: 'var(--color-outline)' }}>Carregando templates...</p>
          ) : (
            templates.map((tpl) => {
              const isSelected = selectedTemplate?.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl)}
                  className="card soft-lift"
                  style={{
                    padding: '20px',
                    cursor: 'pointer',
                    border: `2px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-outline-variant)'}`,
                    backgroundColor: isSelected ? 'rgba(220, 225, 255, 0.3)' : 'var(--color-surface-container-lowest)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {tpl.name}
                    </h3>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        backgroundColor: 'var(--color-surface-container-high)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      v{tpl.version}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>{tpl.description}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Template Content Preview */}
        <div style={{ gridColumn: 'span 7' }}>
          {selectedTemplate ? (
            <div className="card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--color-outline-variant)', paddingBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {selectedTemplate.name}
                  </h2>
                  <p style={{ fontSize: '12px', color: 'var(--color-outline)' }}>
                    Versão atual: v{selectedTemplate.version} • Status: {selectedTemplate.is_active ? 'Ativo' : 'Inativo'}
                  </p>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--color-surface-container-low)',
                  border: '1px solid var(--color-outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  fontFamily: 'var(--font-family-mono)',
                  fontSize: '13px',
                  lineHeight: '1.7',
                  whiteSpace: 'pre-wrap',
                  color: 'var(--color-on-surface)',
                  maxHeight: '520px',
                  overflowY: 'auto',
                }}
              >
                {selectedTemplate.content}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
