import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import CustomerBilling from './CustomerBilling';
import type { CustomerInvoice } from '../domain/models';

afterEach(cleanup);

const invoices: CustomerInvoice[] = [
  { id: 'a1', kind: 'akonto', number: '100', date: '2026-01-01', amountCents: 250_000 },
  { id: 'final', kind: 'schlussrechnung', number: '200', date: '2026-02-01', amountCents: 500_000 },
];

describe('Kundenabrechnung', () => {
  it('zeigt vereinbarten Betrag, Fakturierung und sperrt weitere Rechnungen nach Schlussrechnung', () => {
    render(<CustomerBilling contractCents={1_000_000} invoices={invoices} onChange={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Vereinbart und fakturiert' })).toBeTruthy();
    expect(screen.getByText(/7['’]500/)).toBeTruthy();
    expect((screen.getByRole('button', { name: '+ Schlussrechnung' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: '+ Akonto 2' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('fügt eine weitere Akontorechnung hinzu, solange keine Schlussrechnung erfasst ist', () => {
    const onChange = vi.fn();
    const firstInvoice = invoices[0];
    if (!firstInvoice) throw new Error('Test-Rechnung fehlt.');
    render(<CustomerBilling contractCents={1_000_000} invoices={[firstInvoice]} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: '+ Akonto 2' }));
    expect(onChange).toHaveBeenCalledWith(1_000_000, expect.arrayContaining([
      expect.objectContaining({ kind: 'akonto', amountCents: 0 }),
    ]));
  });
});
