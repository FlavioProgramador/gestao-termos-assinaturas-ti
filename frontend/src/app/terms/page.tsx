'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Term, Template, TermStatus } from '@/types';
import { api } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';

function TermsListContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [terms, setTerms] = useState<Term[]>([]);
  const [totalTerms, setTotalTerms] = useState(0);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [templateFilter, setTemplateFilter] = useState<string>('');
  const [managerFilter, setManagerFilter] = useState<string>('');

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { currentUser } = useAuth();
  const isTIAdmin = !currentUser || currentUser.role === 'TI_ADMIN';

  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const params: Record<string, string | number> = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter && statusFilter !== 'ALL') params.status = statusFilter;
      if (templateFilter) params.template_id = templateFilter;
      if (managerFilter.trim()) params.manager = managerFilter.trim();
      
      params.page = currentPage;
      params.page_size = pageSize;

      const [termsData, templatesData] = await Promise.all([
        api.getTerms(params),
        api.getTemplates(),
      ]);

      setTerms(termsData.results);
      setTotalTerms(termsData.count);
      setTemplates(templatesData);
    } catch (err) {
      console.error('Error loading terms:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [statusFilter, templateFilter, currentPage, pageSize]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadData();
  };

  const totalPages = Math.max(1, Math.ceil(totalTerms / pageSize));

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Termos de Responsabilidade
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
            Gerenciamento e rastreamento de documentos e assinaturas corporativas.
          </p>
        </div>

        {isTIAdmin && (
          <Link href="/terms/new" className="btn btn-primary">
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              add_circle
            </span>
            Emitir Novo Termo
          </Link>
        )}
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: '24px', padding: '20px' }}>
        <form
          onSubmit={handleSearchSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            alignItems: 'flex-end',
          }}
        >
          {/* Search Input */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Pesquisa Livre</label>
            <div style={{ position: 'relative' }}>
              <span
                className="material-symbols-outlined"
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-outline)',
                  fontSize: '18px',
                }}
              >
                search
              </span>
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '38px' }}
                placeholder="Número, Colaborador, CPF..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="ALL">Todos os Status</option>
              <option value="DRAFT">Rascunho</option>
              <option value="PENDING_SIGNATURES">Aguardando Assinaturas</option>
              <option value="PENDING_IT_SIGNATURE">Aguardando Assinatura TI</option>
              <option value="COMPLETED">Concluído</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </div>

          {/* Template Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Modelo de Termo</label>
            <select
              className="form-select"
              value={templateFilter}
              onChange={(e) => {
                setTemplateFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">Todos os Modelos</option>
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="btn btn-secondary" style={{ flex: 1 }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                filter_list
              </span>
              Filtrar
            </button>
            {(search || statusFilter !== 'ALL' || templateFilter || managerFilter) && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                  setTemplateFilter('');
                  setManagerFilter('');
                  setCurrentPage(1);
                  setTimeout(loadData, 50);
                }}
              >
                Limpar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Terms Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Colaborador</th>
                <th>Gestor Imediato</th>
                <th>Modelo</th>
                <th>Status</th>
                <th>Progresso</th>
                <th>SharePoint</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'var(--color-outline)' }}>
                    Carregando termos...
                  </td>
                </tr>
              ) : terms.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '48px', color: 'var(--color-outline)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '40px', marginBottom: '8px', display: 'block' }}>
                      search_off
                    </span>
                    Nenhum termo encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                terms.map((term) => {
                  const empSig = term.signatures?.find((s) => s.signer_role === 'EMPLOYEE');
                  const mgrSig = term.signatures?.find((s) => s.signer_role === 'MANAGER');
                  const itSig = term.signatures?.find((s) => s.signer_role === 'IT');

                  return (
                    <tr key={term.id}>
                      <td>
                        <span
                          style={{
                            fontFamily: 'var(--font-family-mono)',
                            fontWeight: 600,
                            color: 'var(--color-primary)',
                            fontSize: '13px',
                          }}
                        >
                          {term.number}
                        </span>
                        <p style={{ fontSize: '11px', color: 'var(--color-outline)' }}>
                          {new Date(term.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </td>
                      <td>
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{term.employee_name}</p>
                          <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                            {term.employee_cpf ? `CPF: ${term.employee_cpf}` : ''}
                            {term.employee_position ? ` • ${term.employee_position}` : ''}
                          </p>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '13px', color: 'var(--color-on-surface)' }}>
                          {term.manager_name || '-'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                          {term.template_name}
                        </span>
                        <p style={{ fontSize: '11px', color: 'var(--color-outline)' }}>v{term.template_version}</p>
                      </td>
                      <td>
                        <StatusBadge status={term.status} label={term.status_display} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            title={`Colaborador: ${empSig?.status_display || 'Pendente'}`}
                            className={`material-symbols-outlined ${empSig?.status === 'SIGNED' ? 'fill' : ''}`}
                            style={{
                              fontSize: '20px',
                              color:
                                empSig?.status === 'SIGNED'
                                  ? 'var(--color-success)'
                                  : empSig?.status === 'PENDING'
                                  ? 'var(--color-primary)'
                                  : 'var(--color-outline)',
                            }}
                          >
                            person
                          </span>
                          <span
                            title={`Gestor: ${mgrSig?.status_display || 'Pendente'}`}
                            className={`material-symbols-outlined ${mgrSig?.status === 'SIGNED' ? 'fill' : ''}`}
                            style={{
                              fontSize: '20px',
                              color:
                                mgrSig?.status === 'SIGNED'
                                  ? 'var(--color-success)'
                                  : mgrSig?.status === 'PENDING'
                                  ? 'var(--color-primary)'
                                  : 'var(--color-outline)',
                            }}
                          >
                            supervisor_account
                          </span>
                          <span
                            title={`TI: ${itSig?.status_display || 'Bloqueado'}`}
                            className={`material-symbols-outlined ${itSig?.status === 'SIGNED' ? 'fill' : ''}`}
                            style={{
                              fontSize: '20px',
                              color:
                                itSig?.status === 'SIGNED'
                                  ? 'var(--color-success)'
                                  : itSig?.status === 'PENDING'
                                  ? 'var(--color-primary)'
                                  : 'var(--color-outline)',
                            }}
                          >
                            shield
                          </span>
                        </div>
                      </td>
                      <td>
                        {term.status === 'COMPLETED' ? (
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 600,
                              color:
                                term.sharepoint_status === 'SUCCESS'
                                  ? 'var(--color-success)'
                                  : term.sharepoint_status === 'FAILED'
                                  ? 'var(--color-error)'
                                  : 'var(--color-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                              {term.sharepoint_status === 'SUCCESS'
                                ? 'cloud_done'
                                : term.sharepoint_status === 'FAILED'
                                ? 'cloud_off'
                                : 'cloud_upload'}
                            </span>
                            {term.sharepoint_status === 'SUCCESS'
                              ? 'Enviado'
                              : term.sharepoint_status === 'FAILED'
                              ? 'Falha'
                              : 'Pendente'}
                          </span>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--color-outline)' }}>-</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          <Link href={`/terms/${term.id}`} className="btn btn-secondary btn-sm">
                            Detalhes
                          </Link>
                          {term.status === 'COMPLETED' && (
                            <a
                              href={api.getPdfDownloadUrl(term.id)}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-ghost btn-sm"
                              title="Baixar PDF do Termo"
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                                download
                              </span>
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalTerms > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderTop: '1px solid var(--color-surface-container-highest)', backgroundColor: 'var(--color-surface)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>Itens por página:</span>
              <select 
                className="form-select" 
                style={{ padding: '4px 24px 4px 8px', fontSize: '13px', minHeight: '32px', width: 'auto' }}
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5 termos</option>
                <option value={10}>10 termos</option>
                <option value={20}>20 termos</option>
              </select>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button 
                className="btn btn-ghost btn-sm" 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                Anterior
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={`btn btn-sm ${currentPage === page ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ minWidth: '32px', padding: '0 8px' }}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              
              <button 
                className="btn btn-ghost btn-sm" 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TermsListPage() {
  return (
    <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-outline)' }}>Carregando termos...</div>}>
      <TermsListContent />
    </Suspense>
  );
}

