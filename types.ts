
export type ClientType = 'B2C' | 'B2B';

export interface SaleRecord {
  date_vente: string;
  numero_facture: string;
  modele: string;
  categorie: string;
  prix_vente_ttc_dh: number;
  type_client: ClientType;
  revendeur: string;
  commercial: string;
}

export interface DashboardStats {
  totalCA: number;
  totalVolume: number;
  averageBasket: number;
  topCategory: string;
  topModel: string;
}

export interface TimeSeriesData {
  month: string;
  ca: number;
}

export interface DistributionData {
  name: string;
  value: number;
}
