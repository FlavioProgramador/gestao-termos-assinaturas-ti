'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardStats } from '@/types';
import { api } from '@/services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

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

      {/* KPI Cards Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card soft-lift" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>TOTAL TERMOS</p>
            <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary)', marginTop: '8px' }}>{loading ? '-' : stats?.total || 0}</p>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--color-primary)' }}>folder</span>
        </div>
        <div className="card soft-lift" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>CONCLUÍDOS</p>
            <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-success)', marginTop: '8px' }}>{loading ? '-' : stats?.completed || 0}</p>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--color-success)' }}>check_circle</span>
        </div>
        <div className="card soft-lift" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>CANCELADOS</p>
            <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-error)', marginTop: '8px' }}>{loading ? '-' : stats?.cancelled || 0}</p>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--color-error)' }}>cancel</span>
        </div>
        <div className="card soft-lift" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>RASCUNHOS</p>
            <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface-variant)', marginTop: '8px' }}>{loading ? '-' : stats?.drafts || 0}</p>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--color-on-surface-variant)' }}>draft</span>
        </div>
      </div>

      {/* Average Signature Time Banner (Highlight) */}
      <div className="card soft-lift" style={{ padding: '24px', marginBottom: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, var(--color-primary) 0%, #FF8C42 100%)', textAlign: 'center', color: '#FFFFFF', border: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#FFFFFF', opacity: 0.9 }}>timer</span>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#FFFFFF', opacity: 0.9 }}>Tempo Médio de Assinatura</h3>
        </div>
        <p style={{ fontSize: '42px', fontWeight: 800, color: '#FFFFFF', marginTop: '8px', textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          {loading ? '-' : stats?.avg_signature_time || 'N/A'}
        </p>
      </div>

      {/* Metrics Section (4x2 Grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
        
        {/* Termos por Mês (Bar Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Volume por Mês</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_month && stats.terms_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.terms_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                  <Bar dataKey="signed" name="Assinados" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pendentes" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Status dos Termos (Pie Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Status Geral</h3>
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
                    innerRadius={40}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="status"
                    label={{ fontSize: 10, fill: "var(--color-on-surface)", fontWeight: 600 }}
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
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Pendências por Departamento (Pie Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Pendências por Cargo</h3>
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
                    innerRadius={40}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="position"
                    label={{ fontSize: 10, fill: "var(--color-on-surface)", fontWeight: 600 }}
                  >
                    {stats.pending_by_position.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'][index % 5]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Termos por Template (Bar Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Tipos de Termo</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_template && stats.terms_by_template.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.terms_by_template} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis dataKey="template" type="category" width={90} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" name="Quantidade" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>
        
        {/* Total por Cargo (Bar Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Total por Cargo</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.total_by_position && stats.total_by_position.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.total_by_position} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis dataKey="position" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" name="Total" fill="var(--color-secondary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>
        
        {/* Cancelamentos por Mês (Bar Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Cancelamentos</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.cancelled_by_month && stats.cancelled_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.cancelled_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" name="Cancelados" fill="var(--color-error)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Evolução do Tempo Médio (Line/Bar Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Evolução Tempo Médio (h)</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.avg_time_by_month && stats.avg_time_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.avg_time_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="hours" name="Horas" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Top Gestores com Gargalos (Bar Chart) */}
        <div className="card" style={{ padding: '20px', height: '260px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px' }}>Top Gestores c/ Pendências</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.pending_by_manager && stats.pending_by_manager.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.pending_by_manager} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="var(--color-outline-variant)" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--color-on-surface-variant)' }} />
                  <YAxis dataKey="manager" type="category" width={80} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'var(--color-on-surface-variant)' }} />
                  <RechartsTooltip cursor={{ fill: 'var(--color-surface-container-highest)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" name="Pendências" fill="var(--color-warning)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--color-outline)', fontSize: '12px' }}>Nenhuma pendência</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
