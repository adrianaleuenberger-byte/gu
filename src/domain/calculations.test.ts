import { describe, expect, it } from 'vitest';
import { getBkpCostSummary, getCustomerBillingSummary, getProjectCostSummary } from './calculations';
import type { CustomerInvoice, ProjectBkp } from './models';

const baseBkp: ProjectBkp = {
  bkpNumber: '211',
  description: 'Baumeisterarbeiten',
  kvCents: 1_000_000,
  offers: [
    { id: 'offer-a', amountCents: 900_000 },
    { id: 'offer-b', amountCents: 850_000 },
  ],
  acceptedOfferId: 'offer-a',
  invoices: [
    { id: 'bill-paid', number: 'R-01', date: '2026-01-15', amountCents: 300_000, paid: true },
    { id: 'bill-open', number: 'R-02', date: '2026-02-15', amountCents: 100_000, paid: false },
  ],
  settled: false,
  forceVisible: false,
};

describe('BKP-Kostenberechnung', () => {
  it('vergleicht KV mit nur der angenommenen Offerte und berechnet den offenen Betrag', () => {
    expect(getBkpCostSummary(baseBkp)).toEqual({
      kvCents: 1_000_000,
      awardedCents: 900_000,
      kvDifferenceCents: 100_000,
      paidInvoicesCents: 300_000,
      unpaidInvoicesCents: 100_000,
      allInvoicesCents: 400_000,
      openAgainstAwardCents: 600_000,
      visibleByDefault: true,
    });
  });

  it('zeigt eine Überzahlung als negativen offenen Betrag', () => {
    const overpaid = {
      ...baseBkp,
      invoices: [{ id: 'bill', number: '1', date: '2026-01-01', amountCents: 950_000, paid: true }],
    };

    expect(getBkpCostSummary(overpaid).openAgainstAwardCents).toBe(-50_000);
  });

  it('zählt einen Betrag von null als erfassten Wert und respektiert manuelles Anzeigen', () => {
    const empty = { ...baseBkp, kvCents: null, offers: [], invoices: [], acceptedOfferId: null };
    expect(getBkpCostSummary(empty).visibleByDefault).toBe(false);
    expect(getBkpCostSummary({ ...empty, offers: [{ id: 'zero', amountCents: 0 }] }).visibleByDefault).toBe(true);
    expect(getBkpCostSummary({ ...empty, forceVisible: true }).visibleByDefault).toBe(true);
  });

  it('summiert Projektwerte über BKPs und zählt keine nicht angenommene Offerte als Vergabe', () => {
    const second: ProjectBkp = {
      ...baseBkp,
      bkpNumber: '221',
      kvCents: 500_000,
      acceptedOfferId: 'offer-b',
      invoices: [],
    };

    expect(getProjectCostSummary([baseBkp, second])).toEqual({
      kvCents: 1_500_000,
      awardedCents: 1_750_000,
      kvDifferenceCents: -250_000,
      paidInvoicesCents: 300_000,
      unpaidInvoicesCents: 100_000,
      allInvoicesCents: 400_000,
      openAgainstAwardCents: 1_450_000,
    });
  });
});

describe('Kundenabrechnung', () => {
  it('summiert Akontos und Schlussrechnung gegen den vereinbarten Betrag', () => {
    const invoices: CustomerInvoice[] = [
      { id: 'a1', kind: 'akonto', number: '100', date: '2026-01-01', amountCents: 250_000 },
      { id: 'a2', kind: 'akonto', number: '120', date: '2026-02-01', amountCents: 250_000 },
      { id: 'final', kind: 'schlussrechnung', number: '150', date: '2026-03-01', amountCents: 400_000 },
    ];

    expect(getCustomerBillingSummary(1_000_000, invoices)).toEqual({
      contractCents: 1_000_000,
      invoicedCents: 900_000,
      remainingToInvoiceCents: 100_000,
    });
  });

  it('lässt die Differenz offen, wenn noch kein Vertragsbetrag erfasst ist', () => {
    expect(getCustomerBillingSummary(null, [])).toEqual({
      contractCents: null,
      invoicedCents: 0,
      remainingToInvoiceCents: null,
    });
  });
});
