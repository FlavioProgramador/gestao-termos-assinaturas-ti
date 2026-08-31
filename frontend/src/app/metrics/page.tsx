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

  // Cores Premium
  const colors = {
    primary: 'var(--color-primary)',
    success: '#10B981', // Verde esmeralda moderno
    warning: '#F59E0B', // Laranja ambar
    error: '#EF4444', // Vermelho suave
    info: '#3B82F6', // Azul claro
    purple: '#8B5CF6',
    surface: 'var(--color-surface)',
    text: 'var(--color-on-surface)',
    textMuted: 'var(--color-on-surface-variant)',
    border: 'var(--color-outline-variant)'
  };

  const premiumCardStyle = {
    padding: '24px',
    borderRadius: '24px', // Bordas mais arredondadas (estilo Apple/Stripe)
    border: `1px solid ${colors.border}`,
    boxShadow: '0 4px 24px -6px rgba(0,0,0,0.04)',
    backgroundColor: colors.surface,
    display: 'flex',
    flexDirection: 'column' as const,
    position: 'relative' as const,
    overflow: 'hidden' as const,
  };

  return (
    <div style={{ paddingBottom: '64px' }}>
      {/* Cabeçalho */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: colors.text, letterSpacing: '-0.5px' }}>
            Analytics
          </h1>
          <p style={{ fontSize: '15px', color: colors.textMuted, marginTop: '6px' }}>
            Métricas estratégicas e volume de emissão de termos
          </p>
        </div>
        <Link href="/" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '12px', padding: '10px 20px', fontWeight: 600 }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>dashboard</span>
          Ir para Dashboard
        </Link>
      </div>

      {/* Grid Superior: KPIs e Banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px', marginBottom: '24px' }}>
        
        {/* Banner Tempo Médio - 4 colunas */}
        <div style={{ 
          ...premiumCardStyle, 
          gridColumn: 'span 4',
          background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)', // Dark modern gradient
          color: '#FFFFFF',
          justifyContent: 'center',
          alignItems: 'center',
          border: 'none',
          boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.5)'
        }}>
          <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: '180px' }}>timer</span>
          </div>
          <div style={{ zIndex: 1, textAlign: 'center' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Tempo Médio Global</h3>
            <p style={{ fontSize: '48px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1 }}>
              {loading ? '-' : stats?.avg_signature_time || 'N/A'}
            </p>
          </div>
        </div>

        {/* Mini KPIs - 8 colunas (Grid 2x2 interno) */}
        <div style={{ gridColumn: 'span 8', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
          
          <div style={{ ...premiumCardStyle, padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total de Termos</p>
                <p style={{ fontSize: '36px', fontWeight: 800, color: colors.text, marginTop: '8px' }}>{loading ? '-' : stats?.total || 0}</p>
              </div>
              <div style={{ background: '#EFF6FF', padding: '12px', borderRadius: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '28px', color: colors.info }}>folder_open</span>
              </div>
            </div>
          </div>

          <div style={{ ...premiumCardStyle, padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Concluídos</p>
                <p style={{ fontSize: '36px', fontWeight: 800, color: colors.text, marginTop: '8px' }}>{loading ? '-' : stats?.completed || 0}</p>
              </div>
              <div style={{ background: '#ECFDF5', padding: '12px', borderRadius: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '28px', color: colors.success }}>check_circle</span>
              </div>
            </div>
          </div>

          <div style={{ ...premiumCardStyle, padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Aguardando</p>
                <p style={{ fontSize: '36px', fontWeight: 800, color: colors.text, marginTop: '8px' }}>{loading ? '-' : ((stats?.pending_signatures || 0) + (stats?.pending_it || 0))}</p>
              </div>
              <div style={{ background: '#FEF3C7', padding: '12px', borderRadius: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '28px', color: colors.warning }}>pending_actions</span>
              </div>
            </div>
          </div>

          <div style={{ ...premiumCardStyle, padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Cancelados</p>
                <p style={{ fontSize: '36px', fontWeight: 800, color: colors.text, marginTop: '8px' }}>{loading ? '-' : stats?.cancelled || 0}</p>
              </div>
              <div style={{ background: '#FEF2F2', padding: '12px', borderRadius: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '28px', color: colors.error }}>cancel</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Grid Principal de Gráficos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '24px' }}>
        
        {/* Row 1: Volume e Evolução (50/50) */}
        <div style={{ ...premiumCardStyle, gridColumn: 'span 6', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Volume Mensal de Termos</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_month && stats.terms_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.terms_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="signed" name="Assinados" fill={colors.success} radius={[6, 6, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="pending" name="Pendentes" fill={colors.warning} radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Sem dados</div>
            )}
          </div>
        </div>

        <div style={{ ...premiumCardStyle, gridColumn: 'span 6', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Evolução do Tempo Médio</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.avg_time_by_month && stats.avg_time_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.avg_time_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors.purple} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={colors.purple} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                  <RechartsTooltip cursor={{ stroke: colors.purple, strokeWidth: 1, strokeDasharray: '4 4', fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Area type="monotone" dataKey="hours" name="Horas" stroke={colors.purple} strokeWidth={4} fillOpacity={1} fill="url(#colorHours)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Sem dados</div>
            )}
          </div>
        </div>

        {/* Row 2: Status, Top Gestores */}
        <div style={{ ...premiumCardStyle, gridColumn: 'span 4', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Distribuição de Status</h3>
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
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="count"
                    nameKey="status"
                  >
                    {stats.terms_by_status.map((entry, index) => {
                      const pieColors: Record<string, string> = {
                        'COMPLETED': colors.success,
                        'PENDING_SIGNATURES': colors.warning,
                        'PENDING_IT_SIGNATURE': colors.info,
                        'DRAFT': '#94A3B8',
                        'CANCELLED': colors.error
                      };
                      return <Cell key={`cell-${index}`} fill={pieColors[entry.status] || '#8884d8'} stroke="transparent" />;
                    })}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Sem dados</div>
            )}
          </div>
        </div>

        <div style={{ ...premiumCardStyle, gridColumn: 'span 8', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Gargalos: Top Gestores</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.pending_by_manager && stats.pending_by_manager.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.pending_by_manager} layout="vertical" margin={{ top: 0, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={colors.border} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                  <YAxis dataKey="manager" type="category" width={110} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.text, fontWeight: 500 }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Bar dataKey="count" name="Pendências" fill={colors.error} radius={[0, 6, 6, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Nenhuma pendência</div>
            )}
          </div>
        </div>

        {/* Row 3: Tipos de Termo, Total por Cargo, Pendências por cargo */}
        <div style={{ ...premiumCardStyle, gridColumn: 'span 4', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Tipos de Termo (Templates)</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.terms_by_template && stats.terms_by_template.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.terms_by_template} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={colors.border} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                  <YAxis dataKey="template" type="category" width={100} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: colors.textMuted }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Bar dataKey="count" name="Quantidade" fill={colors.info} radius={[0, 6, 6, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Sem dados</div>
            )}
          </div>
        </div>

        <div style={{ ...premiumCardStyle, gridColumn: 'span 4', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Total por Cargo</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.total_by_position && stats.total_by_position.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.total_by_position} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                  <XAxis dataKey="position" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: colors.textMuted }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Bar dataKey="count" name="Total" fill={colors.primary} radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Sem dados</div>
            )}
          </div>
        </div>
        
        <div style={{ ...premiumCardStyle, gridColumn: 'span 4', height: '320px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '24px', color: colors.text }}>Cancelamentos por Mês</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {loading ? (
               <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>Carregando...</div>
            ) : (stats?.cancelled_by_month && stats.cancelled_by_month.length > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.cancelled_by_month} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: colors.textMuted }} />
                  <RechartsTooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                  <Bar dataKey="count" name="Cancelados" fill="#F43F5E" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: '14px' }}>Sem dados</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
