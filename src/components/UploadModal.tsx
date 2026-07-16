import React, { useState, useEffect, useRef } from 'react';
import { dbService } from '../lib/supabase';
import type { Product } from '../types';
import { X, Upload, Check, AlertCircle } from 'lucide-react';

interface UploadModalProps {
  onClose: () => void;
  onUploadSuccess: (newProduct: Product) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0); // 0: Idle, 1: Reading, 2: AI OCR, 3: Saving, 4: Done
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'user' | 'readonly'>('readonly');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchRole = async () => {
      const activeRole = await dbService.getUserRole();
      setRole(activeRole);
      if (activeRole === 'readonly') {
        setError("Accès limité : Les profils en lecture seule ne sont pas autorisés à importer de nouveaux devis.");
      }
    };
    fetchRole();
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (role === 'readonly') return;

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (role === 'readonly') return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError('');
      } else {
        setError("Veuillez sélectionner uniquement des fichiers au format PDF.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        setError('');
      } else {
        setError("Veuillez sélectionner uniquement des fichiers au format PDF.");
      }
    }
  };

  const triggerFileInput = () => {
    if (role !== 'readonly' && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUploadSubmit = async () => {
    if (!file || role === 'readonly') return;

    setLoading(true);
    setError('');
    
    const res = await dbService.uploadQuotePDF(file, (currentStep) => {
      setStep(currentStep);
    });

    setLoading(false);

    if (res.success && res.data) {
      setStep(4);
      onUploadSuccess(res.data);
      // Wait a moment so user sees success and then close
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setError(res.error || "Une erreur s'est produite lors de l'extraction du devis.");
      setStep(0);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content">
        <button className="modal-close" onClick={onClose} disabled={loading}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-primary)' }}>
          Importer un Devis PDF
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
          Notre pipeline d'IA va extraire automatiquement les prix unitaires, les quantités, le fournisseur et les dates de validité.
        </p>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#fca5a5',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            fontSize: '0.8rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {step === 0 ? (
          <>
            <div 
              className={`drag-drop-area ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              style={{ opacity: role === 'readonly' ? 0.5 : 1, cursor: role === 'readonly' ? 'not-allowed' : 'pointer' }}
            >
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                accept=".pdf"
                onChange={handleFileChange}
                disabled={role === 'readonly'}
              />
              <Upload size={36} className="upload-icon" />
              {file ? (
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{file.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB • Prêt pour l'extraction
                  </p>
                </div>
              ) : (
                <div>
                  <p style={{ fontWeight: 600 }}>Déposez votre fichier PDF ici</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                    Ou cliquez pour parcourir vos documents
                  </p>
                </div>
              )}
            </div>

            {file && role !== 'readonly' && (
              <button 
                onClick={handleUploadSubmit} 
                className="btn-primary" 
                style={{ marginTop: '1.5rem' }}
              >
                Lancer l'analyse par l'IA
              </button>
            )}
          </>
        ) : (
          <div className="upload-progress-container">
            <div className="progress-step">
              <div className={`step-icon ${step === 1 ? 'active' : step > 1 ? 'completed' : 'pending'}`}>
                {step > 1 ? <Check size={10} /> : '1'}
              </div>
              <span style={{ fontWeight: step === 1 ? 600 : 400, color: step >= 1 ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                Lecture du fichier binaire PDF...
              </span>
            </div>

            <div className="progress-step">
              <div className={`step-icon ${step === 2 ? 'active' : step > 2 ? 'completed' : 'pending'}`}>
                {step > 2 ? <Check size={10} /> : '2'}
              </div>
              <span style={{ fontWeight: step === 2 ? 600 : 400, color: step >= 2 ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                Analyse sémantique (Claude 3.5 Sonnet)...
              </span>
            </div>

            <div className="progress-step">
              <div className={`step-icon ${step === 3 ? 'active' : step > 3 ? 'completed' : 'pending'}`}>
                {step > 3 ? <Check size={10} /> : '3'}
              </div>
              <span style={{ fontWeight: step === 3 ? 600 : 400, color: step >= 3 ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                Sauvegarde des tarifs extraits...
              </span>
            </div>

            {step === 4 && (
              <div style={{ 
                marginTop: '1.5rem', 
                padding: '0.75rem', 
                background: 'rgba(16, 185, 129, 0.1)', 
                border: '1px solid rgba(16, 185, 129, 0.2)',
                color: 'var(--color-success)',
                borderRadius: 'var(--border-radius-sm)',
                textAlign: 'center',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}>
                <Check size={16} /> Extraction réussie ! Tarifs ajoutés au catalogue.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
