import type { CustomerInvoice, ProjectBkp } from './models';

export interface BkpCostSummary {
  kvCents: number | null;
  awardedCents: number;
  kvDifferenceCents: number | null;
  paidInvoicesCents: number;
  unpaidInvoicesCents: number;
  allInvoicesCents: number;
  openAgainstAwardCents: number;
  visibleByDefault: boolean;
}

export interface ProjectCostSummary {
  kvCents: number;
  awardedCents: number;
  kvDifferenceCents: number;
  paidInvoicesCents: number;
  unpaidInvoicesCents: number;
  allInvoicesCents: number;
  openAgainstAwardCents: number;
}

export interface CustomerBillingSummary {
  contractCents: number | null;
  invoicedCents: number;
  remainingToInvoiceCents: number | null;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function hasEnteredValue(value: number | null | undefined): boolean {
  return value !== null && value !== undefined;
}

export function getBkpCostSummary(item: ProjectBkp): BkpCostSummary {
  const acceptedOffer = item.offers.find((offer) => offer.id === item.acceptedOfferId);
  const awardedCents = acceptedOffer?.amountCents ?? 0;
  const paidInvoicesCents = sum(
    item.invoices.filter((invoice) => invoice.paid).map((invoice) => invoice.amountCents),
  );
  const unpaidInvoicesCents = sum(
    item.invoices.filter((invoice) => !invoice.paid).map((invoice) => invoice.amountCents),
  );
  const kvCents = item.kvCents;
  const hasOfferValue = item.offers.some((offer) => hasEnteredValue(offer.amountCents));

  return {
    kvCents,
    awardedCents,
    kvDifferenceCents: kvCents === null ? null : kvCents - awardedCents,
    paidInvoicesCents,
    unpaidInvoicesCents,
    allInvoicesCents: paidInvoicesCents + unpaidInvoicesCents,
    openAgainstAwardCents: awardedCents - paidInvoicesCents,
    visibleByDefault:
      item.forceVisible ||
      hasEnteredValue(kvCents) ||
      hasOfferValue ||
      item.invoices.length > 0,
  };
}

export function getProjectCostSummary(items: readonly ProjectBkp[]): ProjectCostSummary {
  const summaries = items.map(getBkpCostSummary);
  const kvCents = sum(
    items.flatMap((item) => (item.kvCents === null ? [] : [item.kvCents])),
  );
  const awardedCents = sum(summaries.map((summary) => summary.awardedCents));
  const paidInvoicesCents = sum(summaries.map((summary) => summary.paidInvoicesCents));
  const unpaidInvoicesCents = sum(summaries.map((summary) => summary.unpaidInvoicesCents));

  return {
    kvCents,
    awardedCents,
    kvDifferenceCents: kvCents - awardedCents,
    paidInvoicesCents,
    unpaidInvoicesCents,
    allInvoicesCents: paidInvoicesCents + unpaidInvoicesCents,
    openAgainstAwardCents: awardedCents - paidInvoicesCents,
  };
}

export function getCustomerBillingSummary(
  contractCents: number | null,
  invoices: readonly CustomerInvoice[],
): CustomerBillingSummary {
  const invoicedCents = sum(invoices.map((invoice) => invoice.amountCents));

  return {
    contractCents,
    invoicedCents,
    remainingToInvoiceCents:
      contractCents === null ? null : contractCents - invoicedCents,
  };
}
