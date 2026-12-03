export type Cents = number;
export type ProjectId = string;
export type EntityId = string;

export interface BkpCatalogEntry {
  id: EntityId;
  number: string;
  description: string;
  sortOrder: number;
}

export interface Offer {
  id: EntityId;
  amountCents?: Cents;
  supplier?: string;
  note?: string;
}

export interface CostInvoice {
  id: EntityId;
  number: string;
  date: string;
  amountCents: Cents;
  paid: boolean;
  paidDate?: string;
}

export interface ProjectBkp {
  bkpNumber: string;
  description: string;
  kvCents: Cents | null;
  offers: Offer[];
  acceptedOfferId: EntityId | null;
  invoices: CostInvoice[];
  settled: boolean;
  forceVisible: boolean;
}

export type CustomerInvoiceKind = 'akonto' | 'schlussrechnung';

export interface CustomerInvoice {
  id: EntityId;
  kind: CustomerInvoiceKind;
  number: string;
  date: string;
  amountCents: Cents;
}

export interface ProjectData {
  schemaVersion: 1;
  id: ProjectId;
  name: string;
  projectNumber?: string;
  customer?: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  catalogSnapshot: BkpCatalogEntry[];
  bkpItems: ProjectBkp[];
  customerContractCents: Cents | null;
  customerInvoices: CustomerInvoice[];
}
