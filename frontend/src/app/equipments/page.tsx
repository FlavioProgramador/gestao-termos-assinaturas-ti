'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/services/api';
import { Equipment } from '@/types';

export default function EquipmentsPage() {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEquipments = async () => {
    try {
      setLoading(true);
      const data = await api.getEquipments();
      setEquipments(data);
    } catch (err) {
      console.error('Error loading equipments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipments();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return { bg: '#ECFDF5', text: '#10B981', icon: 'check_circle' };
      case 'IN_USE': return { bg: '#EFF6FF', text: '#3B82F6', icon: 'person' };
      case 'MAINTENANCE': return { bg: '#FEF3C7', text: '#F59E0B', icon: 'build' };
      case 'DECOMMISSIONED': return { bg: '#FEF2F2', text: '#EF4444', icon: 'delete' };
      default: return { bg: '#F1F5F9', text: '#64748B', icon: 'help' };
    }
  };

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-on-surface)' }}>Inventário de Equipamentos</h1>
          <p style={{ fontSize: '15px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>Gerencie o ciclo de vida e histórico dos ativos da empresa.</p>
        </div>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="material-symbols-outlined">add</span>
          Novo Equipamento
        </button>
      </div>

      <div className="card soft-lift" style={{ overflow: 'hidden', padding: 0 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-surface-container-low)', borderBottom: '1px solid var(--color-outline-variant)' }}>
              <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>ID / NOME</th>
              <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>Nº SÉRIE</th>
              <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>PATRIMÔNIO</th>
              <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>STATUS</th>
              <th style={{ padding: '16px 24px', textAlign: 'center', fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: '48px', textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>Carregando inventário...</td>
              </tr>
            ) : equipments.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '48px', textAlign: 'center', color: 'var(--color-on-surface-variant)' }}>Nenhum equipamento cadastrado.</td>
              </tr>
            ) : (
              equipments.map(eq => {
                const statusStyle = getStatusColor(eq.status);
                return (
                  <tr key={eq.id} style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'var(--color-surface-container-highest)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                           <span className="material-symbols-outlined" style={{ color: 'var(--color-on-surface-variant)' }}>laptop_mac</span>
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--color-on-surface)' }}>{eq.name}</p>
                          <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>Cadastrado em {new Date(eq.created_at).toLocaleDateString('pt-BR')}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', color: 'var(--color-on-surface)' }}>
                      <span style={{ fontFamily: 'monospace', backgroundColor: 'var(--color-surface-container)', padding: '4px 8px', borderRadius: '4px' }}>{eq.serial_number}</span>
                    </td>
                    <td style={{ padding: '16px 24px', color: 'var(--color-on-surface)' }}>{eq.asset_tag || '-'}</td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ 
                        display: 'inline-flex', alignItems: 'center', gap: '6px', 
                        padding: '6px 12px', borderRadius: '24px', 
                        backgroundColor: statusStyle.bg, color: statusStyle.text, 
                        fontSize: '12px', fontWeight: 600 
                      }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{statusStyle.icon}</span>
                        {eq.status_display}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <Link href={`/equipments/${eq.id}`} className="btn btn-secondary" style={{ padding: '6px 16px', fontSize: '13px' }}>
                        Ver Histórico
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
  );
}
