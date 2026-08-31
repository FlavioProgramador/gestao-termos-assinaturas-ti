import React from 'react';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '@/components/ui/StatusBadge';

describe('StatusBadge', () => {
  it('renders DRAFT status correctly', () => {
    render(<StatusBadge status="DRAFT" text="Rascunho" />);
    const badge = screen.getByText('Rascunho');
    expect(badge).toBeInTheDocument();
  });

  it('renders COMPLETED status correctly', () => {
    render(<StatusBadge status="COMPLETED" text="Concluído" />);
    const badge = screen.getByText('Concluído');
    expect(badge).toBeInTheDocument();
  });
});
