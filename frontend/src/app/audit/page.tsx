'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TermHistoryItem } from '@/types';
import { api } from '@/services/api';

export default function AuditHistoryPage() {
  const [history, setHistory] = useState<TermHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await api.getAuditHistory();
        setHistory(data);
      } catch (err) {
        console.error('Error loading audit logs:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
          Trilha de Auditoria & Histórico Geral
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
          Registro cronológico imutável de todas as ações, assinaturas e eventos do sistema.
        </p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Data & Hora</th>
                <th>Termo</th>
                <th>Ação</th>
                <th>Descrição do Evento</th>
                <th>Responsável</th>
                <th style={{ textAlign: 'right' }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--color-outline)' }}>
                    Carregando trilha de auditoria...
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--color-outline)' }}>
                    Nenhum evento registrado.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span style={{ fontSize: '12px', color: 'var(--color-on-surface)' }}>
                        {new Date(item.created_at).toLocaleString('pt-BR')}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/terms/${item.term}`}
                        style={{
                          fontFamily: 'var(--font-family-mono)',
                          fontWeight: 600,
                          color: 'var(--color-primary)',
                        }}
                      >
                        {item.term_number || `#${item.term}`}
                      </Link>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: 'var(--color-surface-container-high)',
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-full)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        {item.action_display}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '13px', color: 'var(--color-on-surface)' }}>
                        {item.description}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                        {item.performed_by_name || 'Sistema'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link href={`/terms/${item.term}`} className="btn btn-secondary btn-sm">
                        Ver Termo
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
