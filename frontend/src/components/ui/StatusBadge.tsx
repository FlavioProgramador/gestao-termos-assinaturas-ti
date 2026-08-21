'use client';

import React from 'react';
import { TermStatus } from '@/types';

interface StatusBadgeProps {
  status: TermStatus;
  label?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, size = 'md' }) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'DRAFT':
        return {
          className: 'badge-draft',
          icon: 'edit_note',
          text: label || 'Rascunho',
        };
      case 'PENDING_SIGNATURES':
        return {
          className: 'badge-pending',
          icon: 'hourglass_top',
          text: label || 'Aguardando Assinaturas',
        };
      case 'PENDING_IT_SIGNATURE':
        return {
          className: 'badge-pending-it',
          icon: 'lock_open',
          text: label || 'Aguardando TI',
        };
      case 'COMPLETED':
        return {
          className: 'badge-completed',
          icon: 'check_circle',
          text: label || 'Concluído',
        };
      case 'CANCELLED':
        return {
          className: 'badge-cancelled',
          icon: 'cancel',
          text: label || 'Cancelado',
        };
      default:
        return {
          className: 'badge-draft',
          icon: 'info',
          text: label || status,
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <span
      className={`badge ${config.className}`}
      style={{
        fontSize: size === 'sm' ? '11px' : '12px',
        padding: size === 'sm' ? '2px 8px' : '4px 10px',
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: size === 'sm' ? '14px' : '16px' }}>
        {config.icon}
      </span>
      {config.text}
    </span>
  );
};
