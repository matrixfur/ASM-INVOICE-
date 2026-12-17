import React, { useEffect, useState } from 'react';
import { X, Cloud, LogIn, UserPlus, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>;
  onSignUp: (
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsEmailConfirmation?: boolean }>;
  onSignOut: () => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onSignIn,
  onSignUp,
  onSignOut,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleClose = () => {
    setError(null);
    setInfo(null);
    setPassword('');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    if (mode === 'signin') {
      const res = await onSignIn(email, password);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
      } else {
        handleClose();
      }
    } else {
      const res = await onSignUp(email, password);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
      } else if (res.needsEmailConfirmation) {
        setInfo(
          'Account created! Please check your email inbox to confirm your email, then sign in.'
        );
        setMode('signin');
      } else {
        handleClose();
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Supabase Cloud Sync"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden"
    >
      <div
        className="absolute inset-0 bg-[#16132b]/35 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative bg-white border border-[#e5e0f4] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden z-10">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ece8f7] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6d28d9] text-white flex items-center justify-center shrink-0">
              <Cloud size={18} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#16132b] leading-tight">
                Supabase Cloud Sync
              </h2>
              <p className="text-xs text-[#766f94]">
                Sync bills, products &amp; profiles across devices
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg border border-[#e5e0f4] bg-white text-[#4c4668] hover:bg-[#f5f3ff] hover:text-[#5b21b6] cursor-pointer"
            aria-label="Close cloud sync dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {user ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] p-4 flex items-start gap-3">
                <CheckCircle2 size={18} className="text-[#059669] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#065f46]">Cloud Sync Active</div>
                  <div className="text-xs text-[#047857] mt-0.5 break-all">{user.email}</div>
                  <div className="text-[11px] text-[#059669] mt-1">
                    Your invoices, product catalog, and business profiles sync automatically with
                    Supabase.
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={handleClose} className="btn-secondary">
                  Done
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onSignOut();
                    handleClose();
                  }}
                  className="btn-danger"
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#f3effe] border border-[#e5e0f4]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer border-0 transition-all ${
                    mode === 'signin'
                      ? 'bg-white text-[#5b21b6] shadow-xs'
                      : 'bg-transparent text-[#766f94]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer border-0 transition-all ${
                    mode === 'signup'
                      ? 'bg-white text-[#5b21b6] shadow-xs'
                      : 'bg-transparent text-[#766f94]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-800">
                  <AlertCircle size={15} className="text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {info && (
                <div className="rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] p-3 flex items-start gap-2 text-xs text-[#065f46]">
                  <CheckCircle2 size={15} className="text-[#059669] shrink-0 mt-0.5" />
                  <span>{info}</span>
                </div>
              )}

              <div>
                <label className="field-label">Email Address</label>
                <input
                  type="email"
                  required
                  autoFocus
                  placeholder="you@example.com"
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-primary !py-2.5"
              >
                {mode === 'signin' ? <LogIn size={15} /> : <UserPlus size={15} />}
                <span>
                  {submitting
                    ? 'Please wait...'
                    : mode === 'signin'
                      ? 'Sign In & Sync'
                      : 'Create Cloud Account'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
