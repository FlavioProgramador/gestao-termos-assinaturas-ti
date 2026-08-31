'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardStats } from '@/types';
import { api } from '@/services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function MetricsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Gráficos e Métricas Avançadas
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
            Visão detalhada do volume, status e tempo médio das assinaturas.
          </p>
        </div>
        <Link href="/" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>
          Voltar para Dashboard
        </Link>
      </div>

      {/* Average Signature Time Banner (Highlight) */}
      <div className="card soft-lift" style={{ padding: '32px', marginBottom: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary-container)', textAlign: 'center' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '48px', color: 'var(--color-on-primary-container)', marginBottom: '16px' }}>timer</span>
        <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--color-on-primary-container)', marginBottom: '8px' }}>Tempo Médio de Assinatura</h3>
        <p style={{ fontSize: '42px', fontWeight: 700, color: 'var(--color-primary)' }}>
          {loading ? '-' : stats?.avg_signature_time || 'N/A'}
        </p>
        <p style={{ fontSize: '14px', color: 'var(--color-on-primary-container)', opacity: 0.8, marginTop: '8px' }}>
          Tempo médio decorrido entre a emissão do termo (rascunho) e a assinatura final (TI).
        </p>
      </div>

      {/* Metrics Section (2x2 Grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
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
      </div>
    </div>
  );
}
