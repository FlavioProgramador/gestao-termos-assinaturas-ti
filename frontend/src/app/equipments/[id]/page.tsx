'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/services/api';
import { EquipmentLineageResponse } from '@/types';

export default function EquipmentLineagePage() {
  const { id } = useParams();
  const [data, setData] = useState<EquipmentLineageResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        if (id) {
          const result = await api.getEquipmentLineage(Number(id));
          setData(result);
        }
      } catch (err) {
        console.error('Error loading equipment lineage:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Carregando histórico...</div>;
  }

  if (!data || !data.equipment) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Equipamento não encontrado.</div>;
  }

  const { equipment, lineage } = data;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return { bg: '#ECFDF5', text: '#10B981', icon: 'check_circle' };
      case 'IN_USE': return { bg: '#EFF6FF', text: '#3B82F6', icon: 'person' };
      case 'MAINTENANCE': return { bg: '#FEF3C7', text: '#F59E0B', icon: 'build' };
      case 'DECOMMISSIONED': return { bg: '#FEF2F2', text: '#EF4444', icon: 'delete' };
      default: return { bg: '#F1F5F9', text: '#64748B', icon: 'help' };
    }
  };
  const eqStatus = getStatusColor(equipment.status);

  return (
    <div style={{ paddingBottom: '64px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Link href="/equipments" style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }}>
              <span className="material-symbols-outlined">arrow_back</span>
            </Link>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-on-surface)' }}>
              Linha do Tempo
            </h1>
          </div>
          <p style={{ fontSize: '15px', color: 'var(--color-on-surface-variant)', marginLeft: '36px' }}>
            Acompanhe todo o histórico de alocação deste ativo.
          </p>
        </div>
      </div>

      {/* Equipment Card */}
      <div className="card soft-lift" style={{ padding: '24px', marginBottom: '40px', display: 'flex', gap: '24px', alignItems: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '16px', backgroundColor: 'var(--color-surface-container-highest)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '40px', color: 'var(--color-on-surface-variant)' }}>laptop_mac</span>
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-on-surface)' }}>{equipment.name}</h2>
          <div style={{ display: 'flex', gap: '24px', marginTop: '12px' }}>
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>Nº SÉRIE</p>
              <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-on-surface)', fontFamily: 'monospace' }}>{equipment.serial_number}</p>
            </div>
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>PATRIMÔNIO</p>
              <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--color-on-surface)' }}>{equipment.asset_tag || '-'}</p>
            </div>
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>STATUS ATUAL</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: eqStatus.text, marginTop: '2px', fontWeight: 600 }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{eqStatus.icon}</span>
                {equipment.status_display}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)', marginBottom: '24px', marginLeft: '16px' }}>Histórico de Alocações</h3>
      
      <div style={{ paddingLeft: '24px', position: 'relative' }}>
        {/* Vertical line connecting timeline dots */}
        <div style={{ position: 'absolute', top: '10px', bottom: '20px', left: '33px', width: '2px', backgroundColor: 'var(--color-outline-variant)' }} />

        {lineage.length === 0 ? (
          <p style={{ color: 'var(--color-on-surface-variant)', fontStyle: 'italic', marginLeft: '40px' }}>
            Nenhum termo vinculado a este equipamento ainda.
          </p>
        ) : (
          lineage.map((item, index) => {
            const isFirst = index === 0;
            const termStatus = item.status;
            
            // Define dot color based on term status
            let dotColor = 'var(--color-outline)';
            if (termStatus === 'COMPLETED') dotColor = '#10B981';
            else if (termStatus === 'CANCELLED') dotColor = '#EF4444';
            else dotColor = '#F59E0B'; // Pending

            return (
              <div key={item.id} style={{ display: 'flex', gap: '24px', marginBottom: '32px', position: 'relative' }}>
                
                {/* Timeline Dot */}
                <div style={{ 
                  width: '20px', height: '20px', borderRadius: '50%', 
                  backgroundColor: 'var(--color-surface)', border: `4px solid ${dotColor}`,
                  zIndex: 1, marginTop: '4px'
                }} />
                
                {/* Timeline Content */}
                <div className="card soft-lift" style={{ flex: 1, padding: '20px', border: isFirst ? `1px solid ${dotColor}` : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
                          {item.employee_name}
                        </h4>
                        <span style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '12px', backgroundColor: 'var(--color-surface-container-highest)', color: 'var(--color-on-surface-variant)', fontWeight: 600 }}>
                          {item.number}
                        </span>
                      </div>
                      <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
                        {item.employee_position || 'Cargo não informado'}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>
                        CRIADO EM
                      </p>
                      <p style={{ fontSize: '14px', color: 'var(--color-on-surface)' }}>
                        {new Date(item.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed var(--color-outline-variant)', display: 'flex', gap: '32px' }}>
                    <div>
                      <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>STATUS DO TERMO</p>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: dotColor, marginTop: '4px' }}>{item.status_display}</p>
                    </div>
                    {item.completed_at && (
                      <div>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>ASSINADO EM</p>
                        <p style={{ fontSize: '13px', color: 'var(--color-on-surface)', marginTop: '4px' }}>{new Date(item.completed_at).toLocaleDateString('pt-BR')}</p>
                      </div>
                    )}
                    {item.cancelled_at && (
                      <div>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-on-surface-variant)', letterSpacing: '0.5px' }}>CANCELADO EM</p>
                        <p style={{ fontSize: '13px', color: 'var(--color-error)', marginTop: '4px' }}>{new Date(item.cancelled_at).toLocaleDateString('pt-BR')}</p>
                      </div>
                    )}
                  </div>
                  
                  <div style={{ marginTop: '16px' }}>
                    <Link href={`/terms/${item.id}`} style={{ fontSize: '13px', color: 'var(--color-primary)', fontWeight: 600 }}>
                      Ver Detalhes do Termo &rarr;
                    </Link>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
