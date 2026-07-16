import React, { useState, useEffect, useRef } from 'react';
import { dbService } from '../lib/supabase';
import type { Product, ChatMessage, UserRole } from '../types';
import { ProductCard } from './ProductCard';
import { UploadModal } from './UploadModal';
import { 
  Send, 
  Upload, 
  LogOut, 
  User, 
  Shield, 
  Sparkles,
  Wifi,
  WifiOff,
  Settings,
  Check
} from 'lucide-react';

interface ChatProps {
  user: any;
  onLogout: () => void;
}

export const Chat: React.FC<ChatProps> = ({ user, onLogout }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [role, setRole] = useState<UserRole>('readonly');
  const [isSimulation, setIsSimulation] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Default suggestions for rapid queries
  const SUGGESTIONS = [
    { label: "Sable 0/4", query: "Sable 0/4" },
    { label: "Béton C25/30", query: "Béton C25/30" },
    { label: "Grave GNT", query: "Grave" },
    { label: "Enrobés", query: "Enrobé" }
  ];

  useEffect(() => {
    // Initial welcome message from the assistant
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: `Bonjour ! Je suis votre assistant Evariste Tarifs TP.

Je peux vous aider à retrouver rapidement le prix des matériaux (sable, béton, grave, enrobés...) saisis dans nos bases.

Vous pouvez :
• Taper votre recherche ci-dessous (ex. "Sable Lafarge" ou "Béton")
• Cliquer sur une suggestion rapide
• Téléverser un devis PDF pour extraire automatiquement de nouveaux tarifs (bouton en bas à droite)`,
        timestamp: new Date()
      }
    ]);

    // Check simulation state & initial role
    setIsSimulation(dbService.isSimulation());
    updateActiveRole();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const updateActiveRole = async () => {
    const activeRole = await dbService.getUserRole();
    setRole(activeRole);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRoleChange = (newRole: UserRole) => {
    dbService.setSimulationRole(newRole);
    setRole(newRole);
    
    // Inject a system notification in chat to inform user
    const systemMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      role: 'assistant',
      text: `🔧 Rôle système mis à jour en : **${newRole.toUpperCase()}**.${
        newRole === 'readonly' 
          ? " L'upload de devis est maintenant désactivé (Lecture seule)." 
          : " Vous disposez maintenant des droits pour téléverser et extraire des devis."
      }`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, systemMsg]);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // Setup loading assistant message
    const assistantMsgId = `assist-${Date.now()}`;
    const loadingMessage: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      timestamp: new Date(),
      isLoading: true
    };
    setMessages(prev => [...prev, loadingMessage]);

    // Query database
    await new Promise(r => setTimeout(r, 800)); // Minor thinking delay for AI feel
    const results = await dbService.getProducts(textToSend);

    setMessages(prev => {
      return prev.map(msg => {
        if (msg.id === assistantMsgId) {
          if (results.length > 0) {
            return {
              ...msg,
              text: `J'ai trouvé ${results.length} tarif(s) correspondant à votre recherche :`,
              products: results,
              isLoading: false
            };
          } else {
            // Friendly error matching fallback - list close suggestions instead of failing
            return {
              ...msg,
              text: `Je n'ai trouvé aucun tarif correspondant exactement à "${textToSend}".

Voici quelques mots-clés recommandés :
• **Sable** (sable 0/4 lavé...)
• **Béton** (Béton C25/30, C30/37...)
• **Grave** (Grave GNT 0/31.5...)
• **Enrobé** (Enrobé Noir 0/10...)`,
              isLoading: false
            };
          }
        }
        return msg;
      });
    });
  };

  const handleUploadSuccess = (newProduct: Product) => {
    // Post notification message in chat showing the new product
    const extractionMsg: ChatMessage = {
      id: `extract-${Date.now()}`,
      role: 'assistant',
      text: `🎉 **Nouveau devis extrait avec succès !**
L'intelligence artificielle a analysé le document et ajouté la fiche suivante :`,
      products: [newProduct],
      timestamp: new Date()
    };
    setMessages(prev => [...prev, extractionMsg]);
  };

  return (
    <div className="chat-workspace">
      {/* Sidebar Panel for Profile & Developer settings */}
      <aside className="glass-panel sidebar-panel">
        <div className="sidebar-section" style={{ borderBottom: '1px solid rgba(56, 189, 248, 0.08)' }}>
          <div className="sidebar-title">
            <User size={16} /> Profil Actuel
          </div>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{user?.email}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
            <Shield size={12} style={{ color: 'var(--color-primary)' }} />
            <span>Rôle : <strong>{role.toUpperCase()}</strong></span>
          </div>
        </div>

        <div className="sidebar-section" style={{ borderBottom: '1px solid rgba(56, 189, 248, 0.08)' }}>
          <div className="sidebar-title">
            <Sparkles size={16} /> Mode de Connexion
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className={`status-badge ${isSimulation ? 'simulation' : ''}`}>
              {isSimulation ? (
                <>
                  <WifiOff size={12} /> Mode Simulation
                </>
              ) : (
                <>
                  <Wifi size={12} /> Connecté Supabase
                </>
              )}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              {isSimulation 
                ? "L'application fonctionne hors-ligne avec une base simulée en mémoire locale." 
                : "L'application est connectée directement à votre base PostgreSQL Supabase."}
            </p>
          </div>
        </div>

        <div className="sidebar-section" style={{ flex: 1 }}>
          <div className="sidebar-title">
            <Settings size={16} style={{ color: 'var(--color-accent)' }} /> Options Simulateur
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
            Basculez entre les rôles de sécurité pour tester les restrictions de téléversement (RBAC) :
          </p>
          <div className="role-switcher-container">
            <button 
              className={`role-btn ${role === 'readonly' ? 'active' : ''}`}
              onClick={() => handleRoleChange('readonly')}
            >
              <span>Lecture seule (Read-Only)</span>
              {role === 'readonly' && <Check size={14} style={{ color: 'var(--color-primary)' }} />}
            </button>
            <button 
              className={`role-btn ${role === 'user' ? 'active' : ''}`}
              onClick={() => handleRoleChange('user')}
            >
              <span>Utilisateur standard</span>
              {role === 'user' && <Check size={14} style={{ color: 'var(--color-primary)' }} />}
            </button>
            <button 
              className={`role-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => handleRoleChange('admin')}
            >
              <span>Administrateur</span>
              {role === 'admin' && <Check size={14} style={{ color: 'var(--color-primary)' }} />}
            </button>
          </div>
        </div>

        <div className="sidebar-section" style={{ borderTop: '1px solid rgba(56, 189, 248, 0.08)' }}>
          <button onClick={onLogout} className="btn-secondary" style={{ color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
            <LogOut size={16} /> Se déconnecter
          </button>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <main className="glass-panel chat-panel">
        {/* Messages List Area */}
        <div className="chat-messages-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-bubble ${msg.role}`}>
              <div className="message-meta">
                {msg.role === 'user' ? 'Vous' : 'Assistant Prix TP'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="message-content">
                {msg.isLoading ? (
                  <span className="loading-dots">Analyse de la demande<span>.</span><span>.</span><span>.</span></span>
                ) : (
                  <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>
                )}

                {msg.products && msg.products.length > 0 && (
                  <div className="cards-grid">
                    {msg.products.map(prod => (
                      <ProductCard key={prod.id} product={prod} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="chips-container">
          {SUGGESTIONS.map((chip, idx) => (
            <button 
              key={idx} 
              className="suggestion-chip"
              onClick={() => handleSendMessage(chip.query)}
            >
              <span>🔍</span> {chip.label}
            </button>
          ))}
        </div>

        {/* Action input bar */}
        <div className="chat-input-bar">
          <button 
            className="action-btn-upload" 
            onClick={() => setIsUploadOpen(true)}
            disabled={role === 'readonly'}
            title={role === 'readonly' ? "Le profil en lecture seule ne peut pas téléverser" : "Téléverser un devis"}
          >
            <Upload size={16} />
            <span className="upload-btn-text">Extraire un Devis</span>
          </button>

          <div className="chat-input-wrapper">
            <input
              type="text"
              className="chat-input"
              placeholder="Rechercher un prix (ex: Béton, Sable)..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage(inputText);
              }}
            />
            <button className="chat-send-btn" onClick={() => handleSendMessage(inputText)}>
              <Send size={16} />
            </button>
          </div>
        </div>
      </main>

      {/* Upload File Modal Overlay */}
      {isUploadOpen && (
        <UploadModal 
          onClose={() => setIsUploadOpen(false)} 
          onUploadSuccess={handleUploadSuccess} 
        />
      )}
    </div>
  );
};
