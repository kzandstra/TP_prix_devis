export interface Product {
  id: string | number;
  dev_id: string;
  nom: string;
  fournisseur: string;
  description: string | null;
  prix_unit: number;
  produit: string;
  qte_devis: number;
  total_devis: number;
  ref_client: string | null;
  file_id: string | null;
  date_ajout: string | null;
  date_validite: string | null;
  client: string | null;
  contact_devis: string | null;
  vat: string | null;
  ville: string | null; // Location of the supplier (e.g. "Paris", "Lyon")
}

export type UserRole = 'admin' | 'user' | 'readonly';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  products?: Product[];
  isLoading?: boolean;
}
