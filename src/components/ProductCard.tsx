import React from 'react';
import type { Product } from '../types';
import { MapPin, Calendar, FileText, User } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  // Format dates nicely
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'N/A';
    return dateStr;
  };

  // Determine standard units based on product name/description
  const getUnitSymbol = (p: Product) => {
    const text = (p.nom + ' ' + (p.description || '')).toLowerCase();
    if (text.includes('béton') || text.includes('bpe') || text.includes('m3') || text.includes('m³')) {
      return 'm³';
    }
    if (text.includes('sable') || text.includes('grave') || text.includes('gnt') || text.includes('enrob') || text.includes('t') || text.includes('tonne')) {
      return 't';
    }
    return 'u';
  };

  const unit = getUnitSymbol(product);

  return (
    <div className="glass-panel glass-panel-interactive product-card">
      <div>
        <div className="card-header">
          <span className="supplier-badge">{product.fournisseur}</span>
          <div className="price-display">
            <span className="price-amount">{product.prix_unit.toFixed(2)} €</span>
            <span className="price-unit"> / {unit}</span>
          </div>
        </div>

        <h3 className="product-title">{product.nom}</h3>
        {product.description && <p className="product-desc">{product.description}</p>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
            <FileText size={12} style={{ color: 'var(--color-primary)' }} />
            <span>Devis: <strong>{product.dev_id}</strong> ({product.qte_devis} {unit} commandés)</span>
          </div>
          {product.contact_devis && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              <User size={12} style={{ color: 'var(--color-primary)' }} />
              <span>Contact: {product.contact_devis}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
            <Calendar size={12} style={{ color: 'var(--color-primary)' }} />
            <span>Validité: {formatDate(product.date_validite)}</span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <div className="city-indicator">
          <MapPin size={12} style={{ color: 'var(--color-accent)' }} />
          <span>{product.ville || 'Localisation non spécifiée'}</span>
        </div>
        <span style={{ fontSize: '0.65rem' }}>Ajouté le {formatDate(product.date_ajout)}</span>
      </div>
    </div>
  );
};
