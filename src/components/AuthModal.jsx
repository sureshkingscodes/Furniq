import React, { useState, useEffect } from 'react';
import { X, Lock, Mail, UserPlus, LogIn, ShieldCheck, AlertCircle, KeyRound, ArrowRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, onAdminAuthSuccess, initialAdminMode = false }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(initialAdminMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync state whenever modal opens or initialAdminMode changes
  useEffect(() => {
    if (isOpen) {
      setIsAdminMode(initialAdminMode);
      setErrorMsg('');
    }
  }, [isOpen, initialAdminMode]);

  if (!isOpen) return null;

  // Configured or Default Admin Credentials
  const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@furniq.com';
  const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const trimmedEmail = email.trim().toLowerCase();
    const targetAdminEmail = ADMIN_EMAIL.trim().toLowerCase();

    // Auto-detect Admin credentials in both Admin Mode AND Customer mode
    if (isAdminMode || (trimmedEmail === targetAdminEmail && password === ADMIN_PASSWORD)) {
      setTimeout(() => {
        setLoading(false);
        if (trimmedEmail === targetAdminEmail && password === ADMIN_PASSWORD) {
          const adminUser = {
            id: 'admin_master_01',
            email: ADMIN_EMAIL,
            role: 'admin'
          };
          onAdminAuthSuccess(adminUser);
          onClose();
        } else {
          setErrorMsg('Invalid Admin User ID or Password. Correct credentials: admin@furniq.com / admin123');
        }
      }, 400);
      return;
    }

    if (isSupabaseConfigured && supabase) {
      try {
        if (isSignUp) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password
          });
          if (error) throw error;
          alert('Registration successful! Please check your email to verify account.');
          onAuthSuccess(data.user);
          onClose();
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
          });
          if (error) throw error;
          onAuthSuccess(data.user);
          onClose();
        }
      } catch (err) {
        setErrorMsg(err.message || 'Authentication failed');
      } finally {
        setLoading(false);
      }
    } else {
      // Local fallback customer auth session
      setTimeout(() => {
        setLoading(false);
        const mockUser = {
          id: 'usr_' + Math.floor(Math.random() * 10000),
          email: email
        };
        onAuthSuccess(mockUser);
        onClose();
      }, 400);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', padding: '2.25rem' }}>
        <button className="close-modal-btn" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Mode Selector Header Pill */}
        <div style={{ display: 'flex', background: 'var(--bg-surface)', padding: '0.3rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--border-medium)' }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '0.6rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: '700',
              fontSize: '0.85rem',
              background: !isAdminMode ? 'white' : 'transparent',
              color: !isAdminMode ? 'var(--primary-red)' : 'var(--text-muted)',
              boxShadow: !isAdminMode ? 'var(--shadow-subtle)' : 'none',
              transition: 'var(--transition-fast)'
            }}
            onClick={() => { setIsAdminMode(false); setErrorMsg(''); }}
          >
            Customer Sign In
          </button>

          <button
            type="button"
            style={{
              flex: 1,
              padding: '0.6rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: '700',
              fontSize: '0.85rem',
              background: isAdminMode ? 'var(--primary-red)' : 'transparent',
              color: isAdminMode ? 'white' : 'var(--text-muted)',
              boxShadow: isAdminMode ? 'var(--shadow-red)' : 'none',
              transition: 'var(--transition-fast)'
            }}
            onClick={() => { setIsAdminMode(true); setErrorMsg(''); }}
          >
            🛡️ Admin Portal
          </button>
        </div>

        {/* Dedicated Admin Portal Mode */}
        {isAdminMode ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div style={{ width: '54px', height: '54px', background: 'var(--primary-red)', color: 'white', borderRadius: 'var(--radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem', boxShadow: 'var(--shadow-red)' }}>
                <ShieldCheck size={28} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                Admin Portal Login
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Store Management & Financial Analytics Dashboard
              </p>
            </div>

            {/* Admin Credentials Quick Hint */}
            <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.85rem', color: '#1E40AF' }}>
              <div style={{ fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                <KeyRound size={16} /> Admin Login Credentials:
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                <span>User ID:</span>
                <code style={{ background: '#DBEAFE', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: '700' }}>admin@furniq.com</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Password:</span>
                <code style={{ background: '#DBEAFE', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: '700' }}>admin123</code>
              </div>
            </div>

            {errorMsg && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', display: 'block', marginBottom: '0.35rem', color: 'var(--text-heading)' }}>
                  Admin User ID / Email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    required
                    placeholder="admin@furniq.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '700', display: 'block', marginBottom: '0.35rem', color: 'var(--text-heading)' }}>
                  Admin Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', padding: '0.85rem', fontSize: '0.95rem', opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Authenticating Admin...' : 'Log In to Admin Dashboard'}
              </button>
            </form>
          </div>
        ) : (
          /* Customer Login / Register Mode */
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div style={{ width: '52px', height: '52px', background: 'var(--primary-red-light)', color: 'var(--primary-red)', borderRadius: 'var(--radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
                {isSignUp ? <UserPlus size={24} /> : <LogIn size={24} />}
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                {isSignUp ? 'Create Customer Account' : 'Customer Sign In'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {isSignUp ? 'Sign up to track orders & save preferences' : 'Log in to your Furniq customer account'}
              </p>
            </div>

            {!isSupabaseConfigured && (
              <div style={{ background: '#FFFBEB', border: '1px solid #FCD34D', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.8rem', color: '#92400E', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Supabase credentials not set in `.env` yet. Running in local preview mode.</span>
              </div>
            )}

            {errorMsg && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '600' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.75rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.75rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem', opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Authenticating...' : isSignUp ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
              </span>
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                style={{ color: 'var(--primary-red)', fontWeight: '700', textDecoration: 'underline' }}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
