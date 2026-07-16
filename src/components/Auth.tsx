import React, { useState } from 'react';
import { dbService } from '../lib/supabase';
import { HardHat, Mail, Lock, ArrowRight, Chrome } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (user: any) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Veuillez saisir votre email et votre mot de passe.");
      return;
    }

    setLoading(true);
    setError('');

    const res = await dbService.login(email, password);
    setLoading(false);

    if (res.success) {
      onAuthSuccess(res.user);
    } else {
      setError(res.error || "Identifiants incorrects.");
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const res = await dbService.loginWithGoogle();
    setLoading(false);
    
    if (res.success) {
      const user = dbService.getCurrentUser();
      onAuthSuccess(user);
    } else {
      setError(res.error || "Erreur de connexion avec Google.");
    }
  };

  const handleDemoAccess = async () => {
    setEmail('acheteur@evariste-tp.fr');
    setPassword('evariste2026');
    setLoading(true);
    
    // Tiny delay for visual feel
    await new Promise(r => setTimeout(r, 600));
    
    const res = await dbService.login('acheteur@evariste-tp.fr', 'evariste2026');
    setLoading(false);
    if (res.success) {
      onAuthSuccess(res.user);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <HardHat size={36} className="logo-icon" />
          </div>
          <h1 className="logo-text">Assistant Devis TP</h1>
          <p className="logo-subtitle">Evariste Price Assistant</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#fca5a5',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Mail size={14} /> Adresse Email
              </span>
            </label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="votre.nom@evariste.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Lock size={14} /> Mot de passe
              </span>
            </label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1.5rem' }}>
            {loading ? (
              <span className="loading-dots">Connexion en cours<span>.</span><span>.</span><span>.</span></span>
            ) : (
              <>
                Se connecter <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="auth-divider">OU</div>

        <button 
          onClick={handleGoogleLogin} 
          className="btn-secondary" 
          disabled={loading}
          style={{ marginBottom: '0.75rem' }}
        >
          <Chrome size={18} /> Se connecter avec Google
        </button>

        <button 
          onClick={handleDemoAccess} 
          className="btn-secondary" 
          disabled={loading}
          style={{ 
            borderColor: 'var(--color-accent)', 
            color: 'var(--color-accent)',
            background: 'rgba(249, 115, 22, 0.05)'
          }}
        >
          <HardHat size={18} /> Accès Démo Instantané
        </button>
      </div>
    </div>
  );
};
