'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardStats, Term } from '@/types';
import { api } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCharts, setShowCharts] = useState(false);
  const { currentUser } = useAuth();

  const loadStats = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    const interval = setInterval(() => {
      loadStats(true);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const isTIAdmin = !currentUser || currentUser.role === 'TI_ADMIN';

  return (
    <div>
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Dashboard Geral
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
            Visão consolidada de termos de responsabilidade e status de assinaturas corporativas.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowCharts(!showCharts)}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              {showCharts ? 'visibility_off' : 'bar_chart'}
            </span>
            {showCharts ? 'Ocultar Gráficos' : 'Ver Gráficos'}
          </button>

          {isTIAdmin && (
            <Link href="/terms/new" className="btn btn-primary">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                add_circle
              </span>
              Emitir Novo Termo
            </Link>
          )}
        </div>
      </div>

      {/* Bento Grid KPI Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '32px',
        }}
      >
        {/* Total */}
        <div className="card soft-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total Termos
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-container)',
                color: 'var(--color-on-primary-container)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="material-symbols-outlined fill">folder</span>
            </div>
          </div>
          <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-primary)', lineHeight: 1 }}>
            {loading ? '-' : stats?.total ?? 0}
          </p>
        </div>

        {/* Drafts */}
        <div className="card soft-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Rascunhos
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-container-highest)',
                color: 'var(--color-on-surface-variant)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="material-symbols-outlined">edit_document</span>
            </div>
          </div>
          <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-on-surface)', lineHeight: 1 }}>
            {loading ? '-' : stats?.drafts ?? 0}
          </p>
        </div>

        {/* Pending Signatures */}
        <div className="card soft-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Aguardando Assinaturas
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-warning-container)',
                color: 'var(--color-warning)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="material-symbols-outlined fill">hourglass_top</span>
            </div>
          </div>
          <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-warning)', lineHeight: 1 }}>
            {loading ? '-' : stats?.pending_signatures ?? 0}
          </p>
        </div>

        {/* Pending IT */}
        <div className="card soft-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Aguardando TI
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-fixed)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="material-symbols-outlined fill">lock_open</span>
            </div>
          </div>
          <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-primary)', lineHeight: 1 }}>
            {loading ? '-' : stats?.pending_it ?? 0}
          </p>
        </div>

        {/* Completed */}
        <div className="card soft-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Concluídos
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-success-container)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="material-symbols-outlined fill">verified</span>
            </div>
          </div>
          <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-success)', lineHeight: 1 }}>
            {loading ? '-' : stats?.completed ?? 0}
          </p>
        </div>
      </div>

      {/* SharePoint Alert Banner if failed */}
      {stats && stats.sharepoint_failed > 0 && (
        <div
          style={{
            padding: '16px 20px',
            backgroundColor: 'var(--color-error-container)',
            color: 'var(--color-on-error-container)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="material-symbols-outlined fill" style={{ fontSize: '24px' }}>
              warning
            </span>
            <div>
              <p style={{ fontWeight: 700, fontSize: '14px' }}>
                Atenção: Existem {stats.sharepoint_failed} envio(s) pendente(s) com erro no SharePoint
              </p>
              <p style={{ fontSize: '12px', opacity: 0.9 }}>
                Os documentos continuam salvos e válidos com segurança no sistema SGTA.
              </p>
            </div>
          </div>
          <Link href="/terms" className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
            Verificar Termos
          </Link>
        </div>
      )}

      {/* Metrics Section */}
      {showCharts && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
        {/* Termos por Mês (Bar Chart) */}
        <div className="card" style={{ padding: '24px', height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Volume por Mês</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_month && stats.terms_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.terms_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="signed" name="Assinados" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pendentes" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Pendências por Departamento (Pie Chart) */}
        <div className="card" style={{ padding: '24px', height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Pendências por Cargo</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.pending_by_position && stats.pending_by_position.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.pending_by_position}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="position"
                  >
                    {stats.pending_by_position.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'][index % 5]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)' }}>Sem dados</div>
            )}
          </div>
        </div>
        
        {/* Status dos Termos (Pie Chart) */}
        <div className="card" style={{ padding: '24px', height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Status dos Termos</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_status && stats.terms_by_status.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.terms_by_status}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="status"
                  >
                    {stats.terms_by_status.map((entry, index) => {
                      const colors: Record<string, string> = {
                        'COMPLETED': 'var(--color-success)',
                        'PENDING_SIGNATURES': 'var(--color-warning)',
                        'PENDING_IT_SIGNATURE': 'var(--color-primary)',
                        'DRAFT': 'var(--color-surface-container-highest)',
                        'CANCELLED': 'var(--color-error)'
                      };
                      return <Cell key={`cell-${index}`} fill={colors[entry.status] || '#8884d8'} />;
                    })}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Termos por Template (Bar Chart) */}
        <div className="card" style={{ padding: '24px', height: '350px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Termos por Template</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_template && stats.terms_by_template.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.terms_by_template} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis dataKey="template" type="category" width={100} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" name="Quantidade" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Average Signature Time */}
        <div className="card soft-lift" style={{ padding: '24px', height: '350px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary-container)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '48px', color: 'var(--color-on-primary-container)', marginBottom: '16px' }}>timer</span>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-on-primary-container)', marginBottom: '8px' }}>Tempo Médio</h3>
          <p style={{ fontSize: '32px', fontWeight: 700, color: 'var(--color-primary)' }}>
            {loading ? '-' : stats?.avg_signature_time || 'N/A'}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-on-primary-container)', opacity: 0.8, marginTop: '8px', textAlign: 'center' }}>
            Tempo entre emissão do termo e assinatura final
          </p>
        </div>
      </div>
      )}

      {/* Recent Terms Section */}
      <div className="card" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              Termos Recentes
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
              Últimos documentos emitidos no sistema
            </p>
          </div>
          <Link href="/terms" className="btn btn-ghost btn-sm">
            Ver Todos os Termos
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Colaborador</th>
                <th>Modelo de Termo</th>
                <th>Status</th>
                <th>Assinaturas</th>
                <th>Data</th>
                <th style={{ textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--color-outline)' }}>
                    Carregando termos...
                  </td>
                </tr>
              ) : !stats?.recent_terms || stats.recent_terms.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--color-outline)' }}>
                    Nenhum termo cadastrado ainda.
                  </td>
                </tr>
              ) : (
                stats.recent_terms.map((term) => {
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
                      </td>
                      <td>
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{term.employee_name}</p>
                          <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                            {term.employee_position || 'Não informado'}
                          </p>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                          {term.template_name}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={term.status} label={term.status_display} />
                      </td>
                      <td>
                        {/* Compact Signature Progress Indicator */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            title={`Colaborador: ${empSig?.status_display || 'Pendente'}`}
                            className={`material-symbols-outlined ${empSig?.status === 'SIGNED' ? 'fill' : ''}`}
                            style={{
                              fontSize: '18px',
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
                              fontSize: '18px',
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
                              fontSize: '18px',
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
                        <span style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                          {new Date(term.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link href={`/terms/${term.id}`} className="btn btn-secondary btn-sm">
                          Ver Detalhes
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
