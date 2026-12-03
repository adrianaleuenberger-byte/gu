import { useEffect, useState } from 'react';
import { getCustomerBillingSummary } from '../domain/calculations';
import { centsToInput, formatChf, parseChfInput } from '../domain/money';
import type { CustomerInvoice, CustomerInvoiceKind } from '../domain/models';

interface CustomerBillingProps {
  contractCents: number | null;
  invoices: CustomerInvoice[];
  onChange: (contractCents: number | null, invoices: CustomerInvoice[]) => void;
}

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `invoice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function BillingMoneyInput({ value, onChange }: { value: number | null; onChange: (value: number | null) => void }) {
  const [draft, setDraft] = useState(centsToInput(value));
  useEffect(() => setDraft(centsToInput(value)), [value]);
  return <input aria-label="Vereinbarter Kundenbetrag inkl. MWST" type="text" inputMode="decimal" value={draft} placeholder="–" onChange={(event) => setDraft(event.target.value)} onBlur={() => {
    const parsed = parseChfInput(draft);
    if (!draft.trim()) { onChange(null); setDraft(''); }
    else if (parsed !== null) { onChange(parsed); setDraft(centsToInput(parsed)); }
    else setDraft(centsToInput(value));
  }} />;
}

export default function CustomerBilling({ contractCents, invoices, onChange }: CustomerBillingProps) {
  const summary = getCustomerBillingSummary(contractCents, invoices);
  const updateInvoice = (id: string, change: Partial<CustomerInvoice>) => {
    onChange(contractCents, invoices.map((invoice) => invoice.id === id ? { ...invoice, ...change } : invoice));
  };
  const addInvoice = (kind: CustomerInvoiceKind) => {
    onChange(contractCents, [...invoices, {
      id: createId(),
      kind,
      number: '',
      date: new Date().toISOString().slice(0, 10),
      amountCents: 0,
    }]);
  };
  const addAkontoCount = invoices.filter((invoice) => invoice.kind === 'akonto').length;
  const hasFinalInvoice = invoices.some((invoice) => invoice.kind === 'schlussrechnung');

  return (
    <section className="panel billing-panel" aria-labelledby="billing-heading">
      <div className="panel-heading"><div><p className="eyebrow">Kundenabrechnung</p><h2 id="billing-heading">Vereinbart und fakturiert</h2></div><div className="button-row"><button className="button button-secondary" type="button" onClick={() => addInvoice('akonto')}>+ Akonto {addAkontoCount + 1}</button><button className="button button-secondary" type="button" disabled={hasFinalInvoice} onClick={() => addInvoice('schlussrechnung')}>+ Schlussrechnung</button></div></div>
      <div className="billing-summary">
        <label>Vereinbarter Betrag inkl. MWST<BillingMoneyInput value={contractCents} onChange={(value) => onChange(value, invoices)} /></label>
        <div><span>In Rechnung gestellt</span><strong>{formatChf(summary.invoicedCents)}</strong></div>
        <div><span>{summary.remainingToInvoiceCents !== null && summary.remainingToInvoiceCents < 0 ? 'Über Vertrag fakturiert' : 'Noch zu fakturieren'}</span><strong className={summary.remainingToInvoiceCents !== null && summary.remainingToInvoiceCents < 0 ? 'negative' : ''}>{formatChf(summary.remainingToInvoiceCents)}</strong></div>
      </div>
      {invoices.length === 0 ? <div className="empty-inline"><strong>Noch keine Kundenrechnungen erfasst.</strong><span>Erfasse Akonto- und Schlussrechnungen mit Rechnungsnummer, Datum und Betrag.</span></div> : (
        <div className="table-scroll"><table className="billing-table"><thead><tr><th>Typ</th><th>Rechnungsnummer</th><th>Datum</th><th>Betrag inkl. MWST</th><th /></tr></thead><tbody>
          {invoices.map((invoice, index) => <tr key={invoice.id}>
            <td>{invoice.kind === 'schlussrechnung' ? 'Schlussrechnung' : `Akonto ${invoices.filter((row, rowIndex) => row.kind === 'akonto' && rowIndex <= index).length}`}</td>
            <td><input aria-label={`${invoice.kind} Rechnungsnummer`} value={invoice.number} onChange={(event) => updateInvoice(invoice.id, { number: event.target.value })} /></td>
            <td><input aria-label={`${invoice.kind} Datum`} type="date" value={invoice.date} onChange={(event) => updateInvoice(invoice.id, { date: event.target.value })} /></td>
            <td><input aria-label={`${invoice.kind} Betrag inkl. MWST`} type="text" inputMode="decimal" defaultValue={centsToInput(invoice.amountCents)} key={`${invoice.id}-${invoice.amountCents}`} onBlur={(event) => { const value = parseChfInput(event.target.value); if (value !== null) updateInvoice(invoice.id, { amountCents: value }); }} /></td>
            <td><button className="icon-button danger-text" type="button" aria-label={`${invoice.kind} löschen`} onClick={() => onChange(contractCents, invoices.filter((row) => row.id !== invoice.id))}>Entfernen</button></td>
          </tr>)}
        </tbody></table></div>
      )}
    </section>
  );
}
