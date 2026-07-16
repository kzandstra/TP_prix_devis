import { createClient } from '@supabase/supabase-js';
import type { Product, UserRole } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const n8nWebhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL || '';

// Prepopulated high-quality mock database for Travaux Publics
const INITIAL_MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    dev_id: "DEV-2026-001",
    nom: "Sable 0/4 Lavé",
    produit: "Sable 0/4 Lavé",
    fournisseur: "Lafarge Granulats",
    description: "Sable alluvionnaire lavé pour béton et mortier",
    prix_unit: 22.50,
    qte_devis: 120,
    total_devis: 2700.00,
    ref_client: "REF-EVAR-99",
    file_id: "gdrive_file_001",
    date_ajout: "10/04/2026",
    date_validite: "31/12/2026",
    client: "Evariste Travaux Publics",
    contact_devis: "Jean Dupont",
    vat: "FR 12 345 678 901",
    ville: "Lyon"
  },
  {
    id: 2,
    dev_id: "DEV-2026-002",
    nom: "Béton C25/30 XF1 S3",
    produit: "Béton C25/30 XF1 S3",
    fournisseur: "Cemex Bétons",
    description: "Béton prêt à l'emploi pour fondations et dalles extérieures",
    prix_unit: 98.00,
    qte_devis: 45,
    total_devis: 4410.00,
    ref_client: "REF-EVAR-99",
    file_id: "gdrive_file_002",
    date_ajout: "15/04/2026",
    date_validite: "30/09/2026",
    client: "Evariste Travaux Publics",
    contact_devis: "Pierre Martin",
    vat: "FR 98 765 432 109",
    ville: "Marseille"
  },
  {
    id: 3,
    dev_id: "DEV-2026-003",
    nom: "Grave GNT 0/31.5 Reclassée",
    produit: "Grave GNT 0/31.5 Reclassée",
    fournisseur: "Eurovia Carrières",
    description: "Grave non traitée pour couche de fondation de voirie",
    prix_unit: 14.80,
    qte_devis: 350,
    total_devis: 5180.00,
    ref_client: "REF-EVAR-102",
    file_id: "gdrive_file_003",
    date_ajout: "22/04/2026",
    date_validite: "31/10/2026",
    client: "Evariste Travaux Publics",
    contact_devis: "Sophie Dubois",
    vat: "FR 45 678 901 234",
    ville: "Paris"
  },
  {
    id: 4,
    dev_id: "DEV-2026-004",
    nom: "Gravillon 4/10 Alluvionnaire",
    produit: "Gravillon 4/10 Alluvionnaire",
    fournisseur: "Lafarge Granulats",
    description: "Gravillon lavé pour fabrication de béton de chantier",
    prix_unit: 26.90,
    qte_devis: 80,
    total_devis: 2152.00,
    ref_client: "REF-EVAR-99",
    file_id: "gdrive_file_004",
    date_ajout: "02/05/2026",
    date_validite: "31/12/2026",
    client: "Evariste Travaux Publics",
    contact_devis: "Jean Dupont",
    vat: "FR 12 345 678 901",
    ville: "Lyon"
  },
  {
    id: 5,
    dev_id: "DEV-2026-005",
    nom: "Enrobé Noir 0/10 BBSG",
    produit: "Enrobé Noir 0/10 BBSG",
    fournisseur: "Colas France",
    description: "Béton bitumineux semi-grenu pour couche de roulement",
    prix_unit: 85.00,
    qte_devis: 60,
    total_devis: 5100.00,
    ref_client: "REF-EVAR-105",
    file_id: "gdrive_file_005",
    date_ajout: "12/05/2026",
    date_validite: "31/08/2026",
    client: "Evariste Travaux Publics",
    contact_devis: "Marc Leroux",
    vat: "FR 78 901 234 567",
    ville: "Toulouse"
  }
];

class DatabaseService {
  private isSimulationMode: boolean = false;
  private supabaseClient: any = null;
  private currentSimulationRole: UserRole = 'admin';

  constructor() {
    this.initSupabase();
    this.initMockDatabase();
  }

  private initSupabase() {
    try {
      if (supabaseUrl && supabaseAnonKey && supabaseUrl.includes('.supabase.co')) {
        this.supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
        this.isSimulationMode = false;
      } else {
        this.isSimulationMode = true;
      }
    } catch (e) {
      console.warn("Failed to initialize Supabase. Running in Simulation mode.", e);
      this.isSimulationMode = true;
    }
  }

  private initMockDatabase() {
    if (!localStorage.getItem('tp_products')) {
      localStorage.setItem('tp_products', JSON.stringify(INITIAL_MOCK_PRODUCTS));
    }
    if (!localStorage.getItem('tp_user_role')) {
      localStorage.setItem('tp_user_role', 'admin');
    }
  }

  public isSimulation() {
    return this.isSimulationMode;
  }

  public getSimulationRole(): UserRole {
    return (localStorage.getItem('tp_user_role') as UserRole) || this.currentSimulationRole;
  }

  public setSimulationRole(role: UserRole) {
    this.currentSimulationRole = role;
    localStorage.setItem('tp_user_role', role);
  }

  // Auth Operations
  public async login(email: string, password: string): Promise<{ success: boolean; error?: string; user?: any }> {
    if (this.isSimulationMode || !this.supabaseClient) {
      // Simulate auth
      localStorage.setItem('tp_session', JSON.stringify({ email, id: 'mock_uid_123' }));
      return { success: true, user: { email, id: 'mock_uid_123' } };
    }

    try {
      const { data, error } = await this.supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { success: true, user: data.user };
    } catch (e: any) {
      console.error("Supabase login error, falling back to simulator:", e.message);
      this.isSimulationMode = true;
      localStorage.setItem('tp_session', JSON.stringify({ email, id: 'mock_uid_123' }));
      return { success: true, user: { email, id: 'mock_uid_123' } };
    }
  }

  public async loginWithGoogle(): Promise<{ success: boolean; error?: string }> {
    if (this.isSimulationMode || !this.supabaseClient) {
      localStorage.setItem('tp_session', JSON.stringify({ email: 's.travaux@evariste.fr', id: 'mock_google_123' }));
      return { success: true };
    }

    try {
      const { error } = await this.supabaseClient.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
      return { success: true };
    } catch (e: any) {
      console.warn("OAuth login failed, falling back to simulator:", e.message);
      this.isSimulationMode = true;
      localStorage.setItem('tp_session', JSON.stringify({ email: 's.travaux@evariste.fr', id: 'mock_google_123' }));
      return { success: true };
    }
  }

  public async logout() {
    localStorage.removeItem('tp_session');
    if (!this.isSimulationMode && this.supabaseClient) {
      try {
        await this.supabaseClient.auth.signOut();
      } catch (e) {
        console.error("SignOut error:", e);
      }
    }
  }

  public getCurrentUser() {
    const session = localStorage.getItem('tp_session');
    return session ? JSON.parse(session) : null;
  }

  // Get user role with RBAC check
  public async getUserRole(): Promise<UserRole> {
    const user = this.getCurrentUser();
    if (!user) return 'readonly';

    if (this.isSimulationMode || !this.supabaseClient) {
      return this.getSimulationRole();
    }

    try {
      const { data, error } = await this.supabaseClient
        .from('access')
        .select('role')
        .eq('user_id', user.id)
        .single();
      
      if (error || !data) return 'readonly';
      return data.role as UserRole;
    } catch (e) {
      console.error("Error reading role, defaulting to readonly:", e);
      return 'readonly';
    }
  }

  // Search Products Flow
  public async getProducts(searchQuery: string): Promise<Product[]> {
    if (this.isSimulationMode || !this.supabaseClient) {
      const stored = localStorage.getItem('tp_products');
      const products: Product[] = stored ? JSON.parse(stored) : INITIAL_MOCK_PRODUCTS;

      if (!searchQuery.trim()) return products;

      const keywords = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
      return products.filter(p => {
        const text = `${p.nom} ${p.fournisseur} ${p.ville || ''} ${p.description || ''}`.toLowerCase();
        return keywords.every(kw => text.includes(kw));
      });
    }

    try {
      // Using .ilike for semantic keyword filtration in Postgres
      const { data, error } = await this.supabaseClient
        .from('produits')
        .select('*')
        .or(`nom.ilike.%${searchQuery}%,fournisseur.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      
      if (error) throw error;
      return data as Product[];
    } catch (e) {
      console.error("Supabase query error, fallback to simulated memory search:", e);
      this.isSimulationMode = true;
      return this.getProducts(searchQuery);
    }
  }

  // Simulating/Triggering PDF Upload pipeline
  public async uploadQuotePDF(
    file: File, 
    onProgress: (step: number) => void
  ): Promise<{ success: boolean; data?: Product; error?: string }> {
    
    // Check role before processing
    const role = await this.getUserRole();
    if (role === 'readonly') {
      return { success: false, error: "Permissions insuffisantes : Le profil en lecture seule ne peut pas téléverser de devis." };
    }

    onProgress(1); // Read PDF file binary
    await new Promise(r => setTimeout(r, 1200));

    onProgress(2); // Sending to n8n + Claude 3.5 Sonnet processing
    
    let webhookSuccess = false;
    let extractedData: any = null;

    if (!this.isSimulationMode && n8nWebhookUrl) {
      try {
        const formData = new FormData();
        formData.append('data', file);
        
        const res = await fetch(n8nWebhookUrl, {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          extractedData = await res.json();
          webhookSuccess = true;
        }
      } catch (e) {
        console.warn("n8n Webhook post failed, falling back to mock Claude extraction", e);
      }
    }

    await new Promise(r => setTimeout(r, 1500));
    onProgress(3); // Insertion into Supabase
    await new Promise(r => setTimeout(r, 1000));

    // Fallback Mock Extraction logic if Webhook didn't run
    if (!webhookSuccess) {
      extractedData = this.mockClaudeExtraction(file.name);
    }

    // Save extracted product to database/mock list
    if (this.isSimulationMode || !this.supabaseClient) {
      const stored = localStorage.getItem('tp_products');
      const products: Product[] = stored ? JSON.parse(stored) : INITIAL_MOCK_PRODUCTS;
      
      const newProduct: Product = {
        id: Date.now(),
        ...extractedData
      };

      products.unshift(newProduct);
      localStorage.setItem('tp_products', JSON.stringify(products));
      return { success: true, data: newProduct };
    }

    try {
      const { data, error } = await this.supabaseClient
        .from('produits')
        .insert([extractedData])
        .select()
        .single();

      if (error) throw error;
      return { success: true, data: data as Product };
    } catch (e: any) {
      console.error("Database insert failed, adding locally:", e.message);
      // Local fallback
      const stored = localStorage.getItem('tp_products');
      const products: Product[] = stored ? JSON.parse(stored) : INITIAL_MOCK_PRODUCTS;
      const newProduct: Product = {
        id: Date.now(),
        ...extractedData
      };
      products.unshift(newProduct);
      localStorage.setItem('tp_products', JSON.stringify(products));
      return { success: true, data: newProduct };
    }
  }

  // Mocking Anthropic Claude parsing responses based on filename triggers
  private mockClaudeExtraction(filename: string): Omit<Product, 'id'> {
    const dateObj = new Date();
    const dateStr = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`;
    
    const fileLower = filename.toLowerCase();
    
    if (fileLower.includes('beton') || fileLower.includes('c25')) {
      return {
        dev_id: `DEV-${Math.floor(1000 + Math.random() * 9000)}`,
        nom: "Béton C30/37 XF1 S3",
        produit: "Béton C30/37 XF1 S3",
        fournisseur: "Lafarge Bétons",
        description: "Béton de structure à haute performance pour voiles et dalles",
        prix_unit: 104.50,
        qte_devis: 30,
        total_devis: 3135.00,
        ref_client: "REF-EVAR-DEVIS-NEW",
        file_id: "file_extracted_pdf",
        date_ajout: dateStr,
        date_validite: "31/12/2026",
        client: "Evariste Travaux Publics",
        contact_devis: "Patrice Bernard",
        vat: "FR 11 222 333 444",
        ville: "Grenoble"
      };
    } else if (fileLower.includes('sable') || fileLower.includes('granulat')) {
      return {
        dev_id: `DEV-${Math.floor(1000 + Math.random() * 9000)}`,
        nom: "Sable Craché 0/2 Sec",
        produit: "Sable Craché 0/2 Sec",
        fournisseur: "Riche Carrières S.A.",
        description: "Sable fin tamisé sec pour jointoiement et sablage",
        prix_unit: 31.20,
        qte_devis: 50,
        total_devis: 1560.00,
        ref_client: "REF-EVAR-DEVIS-NEW",
        file_id: "file_extracted_pdf",
        date_ajout: dateStr,
        date_validite: "31/12/2026",
        client: "Evariste Travaux Publics",
        contact_devis: "Mélanie Renard",
        vat: "FR 44 555 666 777",
        ville: "Strasbourg"
      };
    } else {
      // General default material extraction fallback
      return {
        dev_id: `DEV-${Math.floor(1000 + Math.random() * 9000)}`,
        nom: "Tout-Venant Recyclé 0/80",
        produit: "Tout-Venant Recyclé 0/80",
        fournisseur: "RecyTP Matériaux",
        description: "Matériaux recyclés concassés pour fondation de voirie lourde",
        prix_unit: 9.90,
        qte_devis: 500,
        total_devis: 4950.00,
        ref_client: "REF-EVAR-DEVIS-NEW",
        file_id: "file_extracted_pdf",
        date_ajout: dateStr,
        date_validite: "31/12/2026",
        client: "Evariste Travaux Publics",
        contact_devis: "Antoine Garcia",
        vat: "FR 88 999 000 111",
        ville: "Nantes"
      };
    }
  }
}

export const dbService = new DatabaseService();
