import { useState } from 'react';
import { getBkpCostSummary, getProjectCostSummary } from '../domain/calculations';
import { centsToInput, formatChf, parseChfInput } from '../domain/money';
import type { CostInvoice, Offer, ProjectBkp } from '../domain/models';

interface CostMatrixProps {
  items: ProjectBkp[];
  onChange: (items: ProjectBkp[]) => void;
}

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `item-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function MoneyInput({
  label,
  cents,
  onChange,
}: {
  label: string;
  cents: number | null | undefined;
  onChange: (value: number | null) => void;
}) {
  return (
    <input
      aria-label={label}
      className="money-input"
      type="text"
      inputMode="decimal"
      value={centsToInput(cents)}
      placeholder="–"
      onChange={(event) => onChange(parseChfInput(event.target.value))}
    />
  );
}

function InvoiceEditor({
  item,
  onChange,
}: {
  item: ProjectBkp;
  onChange: (invoices: CostInvoice[]) => void;
}) {
  const updateInvoice = (id: string, change: Partial<CostInvoice>) => {
    onChange(item.invoices.map((invoice) => invoice.id === id ? { ...invoice, ...change } : invoice));
  };

  const addInvoice = () => {
    onChange([
      ...item.invoices,
      { id: createId(), number: '', date: new Date().toISOString().slice(0, 10), amountCents: 0, paid: false },
    ]);
  };

  return (
    <div className="invoice-editor">
      <div className="invoice-editor-head">
        <strong>Rechnungen · BKP {item.bkpNumber}</strong>
        <button className="button button-small" type="button" onClick={addInvoice}>+ Rechnung</button>
      </div>
      {item.invoices.length === 0 ? <p className="muted small">Noch keine Rechnungen erfasst.</p> : (
        <div className="invoice-list">
          {item.invoices.map((invoice) => (
            <div className="invoice-line" key={invoice.id}>
              <label>Nummer<input value={invoice.number} onChange={(event) => updateInvoice(invoice.id, { number: event.target.value })} /></label>
              <label>Datum<input type="date" value={invoice.date} onChange={(event) => updateInvoice(invoice.id, { date: event.target.value })} /></label>
              <label>Betrag inkl. MWST<MoneyInput label={`Rechnungsbetrag ${invoice.number || ''}`} cents={invoice.amountCents} onChange={(amountCents) => amountCents !== null && updateInvoice(invoice.id, { amountCents })} /></label>
              <label className="checkbox-label"><input type="checkbox" checked={invoice.paid} onChange={(event) => updateInvoice(invoice.id, { paid: event.target.checked, paidDate: event.target.checked ? new Date().toISOString().slice(0, 10) : undefined })} /> Bezahlt</label>
              {invoice.paid && <label>Zahlungsdatum<input type="date" value={invoice.paidDate ?? ''} onChange={(event) => updateInvoice(invoice.id, { paidDate: event.target.value || undefined })} /></label>}
              <button className="icon-button danger-text" type="button" aria-label={`Rechnung ${invoice.number || 'ohne Nummer'} löschen`} onClick={() => onChange(item.invoices.filter((row) => row.id !== invoice.id))}>Entfernen</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CostMatrix({ items, onChange }: CostMatrixProps) {
  const [showAll, setShowAll] = useState(false);
  const [invoiceRow, setInvoiceRow] = useState<string | null>(null);
  const visibleItems = [...items]
    .sort((a, b) => a.bkpNumber.localeCompare(b.bkpNumber, 'de-CH', { numeric: true }))
    .filter((item) => showAll || getBkpCostSummary(item).visibleByDefault);
  const projectSummary = getProjectCostSummary(items);

  const updateItem = (bkpNumber: string, transform: (item: ProjectBkp) => ProjectBkp) => {
    onChange(items.map((item) => item.bkpNumber === bkpNumber ? transform(item) : item));
  };

  const updateOffer = (item: ProjectBkp, slot: number, amountCents: number | null) => {
    const offers: Offer[] = [...item.offers];
    while (offers.length < 4) offers.push({ id: `${item.bkpNumber}-offer-${offers.length + 1}` });
    const current = offers[slot] ?? { id: `${item.bkpNumber}-offer-${slot + 1}` };
    offers[slot] = { ...current, amountCents: amountCents ?? undefined };
    updateItem(item.bkpNumber, (row) => ({ ...row, offers }));
  };

  return (
    <section className="panel cost-panel" aria-labelledby="cost-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Kostenkontrolle</p>
          <h2 id="cost-heading">BKP-Kostenübersicht</h2>
        </div>
        <label className="toggle-label"><input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} /> Alle BKP anzeigen</label>
      </div>
      <div className="summary-strip">
        <div><span>KV</span><strong>{formatChf(projectSummary.kvCents)}</strong></div>
        <div><span>Vergaben</span><strong>{formatChf(projectSummary.awardedCents)}</strong></div>
        <div><span>Diff. KV / Vergabe</span><strong className={projectSummary.kvDifferenceCents < 0 ? 'negative' : ''}>{formatChf(projectSummary.kvDifferenceCents)}</strong></div>
        <div><span>Bezahlt</span><strong>{formatChf(projectSummary.paidInvoicesCents)}</strong></div>
        <div><span>Noch offen</span><strong>{formatChf(projectSummary.openAgainstAwardCents)}</strong></div>
      </div>
      {visibleItems.length === 0 ? (
        <div className="empty-inline"><strong>Keine BKP mit erfassten Werten.</strong><span>Aktiviere «Alle BKP anzeigen», um BKP-Zeilen einzutragen.</span></div>
      ) : (
        <div className="table-scroll">
          <table className="cost-table">
            <thead>
              <tr>
                <th>BKP / Bezeichnung</th><th>KV</th><th>Offerte 1</th><th>Offerte 2</th><th>Offerte 3</th><th>Offerte 4</th><th>Angenommen</th><th>Bezahlt</th><th>Noch offen</th><th>Diff. KV</th><th>Abgerechnet</th><th>Rechnungen</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => {
                const summary = getBkpCostSummary(item);
                const offers = [...item.offers];
                while (offers.length < 4) offers.push({ id: `${item.bkpNumber}-offer-${offers.length + 1}` });
                return (
                  <FragmentRows
                    key={item.bkpNumber}
                    item={item}
                    offers={offers}
                    summary={summary}
                    invoiceRow={invoiceRow}
                    setInvoiceRow={setInvoiceRow}
                    onUpdateItem={updateItem}
                    onUpdateOffer={updateOffer}
                  />
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th>Gesamtsumme</th>
                <td>{formatChf(projectSummary.kvCents)}</td>
                <td colSpan={5} className="muted">Angenommene Offerten</td>
                <td>{formatChf(projectSummary.paidInvoicesCents)}</td>
                <td>{formatChf(projectSummary.openAgainstAwardCents)}</td>
                <td>{formatChf(projectSummary.kvDifferenceCents)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}

function FragmentRows({
  item,
  offers,
  summary,
  invoiceRow,
  setInvoiceRow,
  onUpdateItem,
  onUpdateOffer,
}: {
  item: ProjectBkp;
  offers: Offer[];
  summary: ReturnType<typeof getBkpCostSummary>;
  invoiceRow: string | null;
  setInvoiceRow: (bkpNumber: string | null) => void;
  onUpdateItem: (bkpNumber: string, transform: (item: ProjectBkp) => ProjectBkp) => void;
  onUpdateOffer: (item: ProjectBkp, slot: number, amountCents: number | null) => void;
}) {
  const isOpen = invoiceRow === item.bkpNumber;
  return (
    <>
      <tr>
        <th className="bkp-label"><span>{item.bkpNumber}</span><small>{item.description}</small></th>
        <td><MoneyInput label={`KV BKP ${item.bkpNumber}`} cents={item.kvCents} onChange={(kvCents) => onUpdateItem(item.bkpNumber, (row) => ({ ...row, kvCents }))} /></td>
        {offers.slice(0, 4).map((offer, index) => (
          <td key={offer.id}><MoneyInput label={`Offerte ${index + 1} BKP ${item.bkpNumber}`} cents={offer.amountCents} onChange={(amount) => onUpdateOffer(item, index, amount)} /></td>
        ))}
        <td>
          <select aria-label={`Angenommene Offerte BKP ${item.bkpNumber}`} value={item.acceptedOfferId ?? ''} onChange={(event) => onUpdateItem(item.bkpNumber, (row) => ({ ...row, acceptedOfferId: event.target.value || null }))}>
            <option value="">Keine</option>
            {offers.slice(0, 4).map((offer, index) => <option key={offer.id} value={offer.id} disabled={offer.amountCents === undefined}>Offerte {index + 1}</option>)}
          </select>
        </td>
        <td className="numeric-cell">{formatChf(summary.paidInvoicesCents)}</td>
        <td className={`numeric-cell ${summary.openAgainstAwardCents < 0 ? 'negative' : ''}`}>{formatChf(summary.openAgainstAwardCents)}</td>
        <td className={`numeric-cell ${summary.kvDifferenceCents !== null && summary.kvDifferenceCents < 0 ? 'negative' : ''}`}>{formatChf(summary.kvDifferenceCents)}</td>
        <td className="center-cell"><input aria-label={`BKP ${item.bkpNumber} abgerechnet`} type="checkbox" checked={item.settled} onChange={(event) => onUpdateItem(item.bkpNumber, (row) => ({ ...row, settled: event.target.checked }))} /></td>
        <td><button className="button button-small" type="button" aria-expanded={isOpen} onClick={() => setInvoiceRow(isOpen ? null : item.bkpNumber)}>Rechnungen ({item.invoices.length})</button></td>
      </tr>
      {isOpen && <tr className="invoice-detail-row"><td colSpan={12}><InvoiceEditor item={item} onChange={(invoices) => onUpdateItem(item.bkpNumber, (row) => ({ ...row, invoices }))} /></td></tr>}
    </>
  );
}
