import React, { useState } from 'react';
import { X, Lock, Mail, UserPlus, LogIn, ShieldCheck, AlertCircle, KeyRound } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, onAdminAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  // Configured or Default Admin Credentials
  const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@furniq.com';
  const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (isAdminMode) {
      // Validate Admin Credentials
      setTimeout(() => {
        setLoading(false);
        const trimmedEmail = email.trim().toLowerCase();
        const targetEmail = ADMIN_EMAIL.trim().toLowerCase();

        if (trimmedEmail === targetEmail && password === ADMIN_PASSWORD) {
          const adminUser = {
            id: 'admin_master_01',
            email: ADMIN_EMAIL,
            role: 'admin'
          };
          onAdminAuthSuccess(adminUser);
          onClose();
        } else {
          setErrorMsg('Invalid Admin User ID or Password. Please enter the correct admin credentials.');
        }
      }, 500);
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
      }, 500);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', padding: '2rem' }}>
        <button className="close-modal-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div style={{ width: '52px', height: '52px', background: isAdminMode ? 'var(--primary-red)' : 'var(--primary-red-light)', color: isAdminMode ? 'white' : 'var(--primary-red)', borderRadius: 'var(--radius-full)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem', boxShadow: isAdminMode ? 'var(--shadow-red)' : 'none' }}>
            {isAdminMode ? <ShieldCheck size={28} /> : isSignUp ? <UserPlus size={24} /> : <LogIn size={24} />}
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>
            {isAdminMode ? 'Furniq Admin Portal' : isSignUp ? 'Create Furniq Account' : 'Customer Sign In'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            {isAdminMode ? 'Enter store administrator User ID & Password' : isSignUp ? 'Sign up to track orders & save preferences' : 'Log in to your customer account'}
          </p>
        </div>

        {/* Mode Selector Tab */}
        <div style={{ display: 'flex', background: 'var(--bg-surface)', padding: '0.3rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
          <button
            type="button"
            style={{ flex: 1, padding: '0.55rem', borderRadius: 'var(--radius-sm)', fontWeight: '700', fontSize: '0.85rem', background: !isAdminMode ? 'white' : 'transparent', color: !isAdminMode ? 'var(--primary-red)' : 'var(--text-muted)', boxShadow: !isAdminMode ? 'var(--shadow-subtle)' : 'none' }}
            onClick={() => { setIsAdminMode(false); setErrorMsg(''); }}
          >
            Customer Account
          </button>
          <button
            type="button"
            style={{ flex: 1, padding: '0.55rem', borderRadius: 'var(--radius-sm)', fontWeight: '700', fontSize: '0.85rem', background: isAdminMode ? 'var(--primary-red)' : 'transparent', color: isAdminMode ? 'white' : 'var(--text-muted)', boxShadow: isAdminMode ? 'var(--shadow-red)' : 'none' }}
            onClick={() => { setIsAdminMode(true); setErrorMsg(''); }}
          >
            Admin Portal
          </button>
        </div>

        {/* Admin Credentials Info Box */}
        {isAdminMode && (
          <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.825rem', color: '#1E40AF' }}>
            <div style={{ fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
              <KeyRound size={15} /> Store Admin Login Credentials:
            </div>
            <div><strong>User ID:</strong> <code style={{ background: '#DBEAFE', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>admin@furniq.com</code></div>
            <div><strong>Password:</strong> <code style={{ background: '#DBEAFE', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>admin123</code></div>
          </div>
        )}

        {!isSupabaseConfigured && !isAdminMode && (
          <div style={{ background: '#FFFBEB', border: '1px solid #FCD34D', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.8rem', color: '#92400E', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>Supabase credentials not set in `.env` yet. Running in local preview mode.</span>
          </div>
        )}

        {errorMsg && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>
              {isAdminMode ? 'Admin User ID / Email' : 'Email Address'}
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                required
                placeholder={isAdminMode ? "admin@furniq.com" : "name@example.com"}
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
            {loading ? 'Authenticating...' : isAdminMode ? 'Log In to Admin Dashboard' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {!isAdminMode && (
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
        )}
      </div>
    </div>
  );
}
