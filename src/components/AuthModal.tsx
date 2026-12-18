import React, { useState } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  X,
  Lock,
  Mail,
  Sparkles,
  LogIn,
  KeyRound,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess
}) => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setSuccessMessage('Signed in with Google!');
      setTimeout(() => {
        onAuthSuccess?.();
        onClose();
      }, 450);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing.');
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Google Sign-In is not enabled in Firebase Authentication yet. Enable Google provider in Firebase Console.'
        );
      } else {
        setError(err?.message || 'Google sign-in failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (isRegisterMode) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (cred.user && !cred.user.emailVerified) {
          try {
            await sendEmailVerification(cred.user);
            setSuccessMessage(
              'Account created! Please check your inbox to verify your email, or use Google Sign-In for instant cloud saving.'
            );
          } catch {
            setSuccessMessage('Account created! Verify your email to enable cloud publishing.');
          }
        } else {
          setSuccessMessage('Account created!');
          setTimeout(() => {
            onAuthSuccess?.();
            onClose();
          }, 500);
        }
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        if (cred.user && !cred.user.emailVerified) {
          try {
            await sendEmailVerification(cred.user);
          } catch {
            // Ignore rate limits
          }
          setError(
            'Please verify your email address (check your inbox), or click "Continue with Google" above for instant verified access.'
          );
          return;
        }
        setSuccessMessage('Signed in successfully!');
        setTimeout(() => {
          onAuthSuccess?.();
          onClose();
        }, 450);
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setError(
          'Email/Password sign-in is disabled in Firebase Console. Please use "Continue with Google" above.'
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setError('Invalid email or password.');
      } else if (code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Switch to Log In instead.');
      } else if (code === 'auth/weak-password') {
        setError('Password must be at least 6 characters.');
      } else {
        setError(err?.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setError('Enter your email address above first to receive a password reset email.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMessage('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      setError(err?.message || 'Could not send reset email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <div className="glass-modal max-w-md w-full rounded-3xl p-6 sm:p-8 border border-amber-300/35 shadow-2xl text-rose-100 relative overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-rose-200 hover:text-white transition-colors"
          aria-label="Close Sign In Modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-3 mb-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-pink-500 p-0.5 shadow-xl flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
          </div>

          <h2 className="font-serif-romantic text-2xl sm:text-3xl font-bold text-white">
            {isRegisterMode ? 'Create Creator Account' : 'Sign In to Save & Publish'}
          </h2>

          <p className="font-sans-modern text-xs text-rose-200/80 max-w-xs mx-auto">
            Keep all your celebration websites, custom themes, photos, and shareable public links synced in the cloud.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-900/75 border border-rose-400/50 text-rose-100 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-900/75 border border-emerald-400/50 text-emerald-100 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Primary Google Sign-In */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full py-3 px-4 rounded-xl bg-white text-slate-900 hover:bg-rose-50 font-sans-modern font-bold text-sm shadow-lg flex items-center justify-center gap-2.5 transition-all disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="my-5 flex items-center gap-3 text-[11px] text-rose-200/50 uppercase tracking-wider">
          <div className="h-px bg-white/10 flex-1" />
          <span>or with email</span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-sans-modern font-semibold text-rose-200 flex items-center gap-1.5 mb-1">
              <Mail className="w-3.5 h-3.5 text-amber-300" />
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-300"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-sans-modern font-semibold text-rose-200 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-pink-300" />
                Password
              </label>
              {!isRegisterMode && (
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-[11px] text-amber-300/90 hover:text-amber-200 flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" />
                  Forgot password?
                </button>
              )}
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-300"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 hover:brightness-110 text-white font-sans-modern font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <span>Please wait...</span>
            ) : isRegisterMode ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Create Account</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 text-center text-xs text-rose-200/80">
          {isRegisterMode ? (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setError(null);
                }}
                className="text-amber-300 font-bold hover:underline"
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              New to Celebration Builder?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(true);
                  setError(null);
                }}
                className="text-amber-300 font-bold hover:underline"
              >
                Create Account
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
