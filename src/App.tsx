import React, { useState, useEffect } from 'react';
import { dbService } from './lib/supabase';
import { Auth } from './components/Auth';
import { Chat } from './components/Chat';
import { HardHat } from 'lucide-react';

export const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check initial session
    const currentUser = dbService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const handleAuthSuccess = (authenticatedUser: any) => {
    setUser(authenticatedUser);
  };

  const handleLogout = async () => {
    await dbService.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #0b1329 0%, #1e293b 100%)',
        color: 'var(--color-primary)'
      }}>
        <HardHat size={48} style={{ animation: 'pulse-border 2s infinite', color: 'var(--color-accent)' }} />
        <p style={{ marginTop: '1rem', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem' }}>
          Chargement de l'assistant...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app-container">
      <header className="glass-panel app-header">
        <div className="logo-section">
          <HardHat size={28} className="logo-icon" />
          <div>
            <h1 className="logo-text">Assistant Devis TP</h1>
            <p className="logo-subtitle">Evariste Travaux Publics</p>
          </div>
        </div>
        <div className="header-controls">
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
            Session connectée : <strong style={{ color: 'var(--color-text-primary)' }}>{user.email}</strong>
          </div>
        </div>
      </header>

      <Chat user={user} onLogout={handleLogout} />
    </div>
  );
};

export default App;
