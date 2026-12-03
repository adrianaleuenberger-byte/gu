import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import CostMatrix from './CostMatrix';
import type { ProjectBkp } from '../domain/models';

afterEach(cleanup);

const item: ProjectBkp = {
  bkpNumber: '211',
  description: 'Baumeisterarbeiten',
  kvCents: null,
  offers: [],
  acceptedOfferId: null,
  invoices: [],
  settled: false,
  forceVisible: false,
};

describe('BKP-Kostenübersicht', () => {
  it('zeigt leere BKP erst nach Aktivierung von Alle BKP anzeigen', () => {
    render(<CostMatrix items={[item]} onChange={vi.fn()} />);
    expect(screen.queryByText('Baumeisterarbeiten')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Alle BKP anzeigen' }));
    expect(screen.getByText('Baumeisterarbeiten')).toBeTruthy();
  });

  it('übernimmt KV-Beträge in Rappen beim Verlassen des Felds', () => {
    const onChange = vi.fn();
    render(<CostMatrix items={[item]} onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Alle BKP anzeigen' }));
    const field = screen.getByRole('textbox', { name: 'KV BKP 211' });
    fireEvent.change(field, { target: { value: '1234.56' } });
    fireEvent.blur(field);

    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ bkpNumber: '211', kvCents: 123456 }),
    ]);
  });
});
