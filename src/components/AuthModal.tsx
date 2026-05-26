import React, { useState } from 'react';
import { Sparkles, Mail, Lock, User as UserIcon, LogIn, Key, HelpCircle, ShieldAlert, X, AlertCircle } from 'lucide-react';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (provider: string) => void;
  onGoogleSignIn: () => Promise<void>;
  googleError: string | null;
  isLocalFallbackMode: boolean;
  onToggleLocalFallbackMode: (enabled: boolean) => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  onGoogleSignIn,
  googleError,
  isLocalFallbackMode,
  onToggleLocalFallbackMode
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'demo' | 'email' | 'google'>('demo');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Basic client validation
    if (!email || !password) {
      setError('Please provide both email and password.');
      setLoading(false);
      return;
    }
    if (isSignUp && !name) {
      setError('Please provide your full display name.');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    if (isLocalFallbackMode) {
      // Create or log in local user perfectly offline!
      const dummyUser = {
        name: isSignUp ? name : email.split('@')[0],
        email: email,
        isPremium: true,
        avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=150&auto=format&fit=crop&q=80`,
        uid: `local_${email.replace(/[^a-zA-Z0-9]/g, '')}`
      };
      localStorage.setItem('eventpulse_local_user', JSON.stringify(dummyUser));
      onSuccess(isSignUp ? 'Offline Sign-Up' : 'Offline Sign-In');
      onClose();
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        // Register new Firebase Account
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(res.user, {
          displayName: name,
          photoURL: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=150&auto=format&fit=crop&q=80`
        });
        onSuccess('Email Sign-Up');
      } else {
        // Sign into existing Firebase Account
        await signInWithEmailAndPassword(auth, email, password);
        onSuccess('Email Sign-In');
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || 'An unexpected error occurred during email auth.';
      if (err.code === 'auth/user-not-found') errMsg = 'No account found with this email. Try switching to Sign Up!';
      if (err.code === 'auth/wrong-password') errMsg = 'Incorrect password. Please try again.';
      if (err.code === 'auth/email-already-in-use') errMsg = 'An account with this email already exists. Try Signing In!';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxBypass = async (role: 'attendee' | 'admin') => {
    setLoading(true);
    try {
      if (isLocalFallbackMode) {
        const dummyUser = {
          name: role === 'admin' ? 'Lead Organizer Admin' : 'Creative Sandbox Attendee',
          email: `${role}-sandbox@eventpulse.test`,
          isPremium: true,
          avatar: role === 'admin' 
            ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          uid: `${role}-sandbox-id`
        };
        localStorage.setItem('eventpulse_local_user', JSON.stringify(dummyUser));
        onSuccess(`Sandbox Local ${role === 'admin' ? 'Admin' : 'Attendee'}`);
        onClose();
        return;
      }

      // Create a simulated auth experience or sign in locally
      const testEmail = `${role}-sandbox@eventpulse.test`;
      const testPass = 'sandbox1234';
      
      try {
        await signInWithEmailAndPassword(auth, testEmail, testPass);
      } catch (signInErr: any) {
        // If test credentials don't exist in their fresh Firebase, register them on the fly!
        if (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential') {
          const res = await createUserWithEmailAndPassword(auth, testEmail, testPass);
          await updateProfile(res.user, {
            displayName: role === 'admin' ? 'Lead Organizer Admin' : 'Creative Sandbox Attendee',
            photoURL: role === 'admin' 
              ? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
          });
        } else {
          throw signInErr;
        }
      }
      onSuccess(`Sandbox ${role === 'admin' ? 'Admin' : 'Attendee'}`);
      onClose();
    } catch (err: any) {
      console.error("Sandbox authentication failed:", err);
      setError('Sandbox auth failed: ' + (err.message || String(err)) + '. Tip: Enable "Local Database Fallback" above to sign-in instantly without network dependencies.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[150] flex items-center justify-center p-4 overflow-y-auto" id="auth-modal-overlay">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md border border-slate-100 shadow-2xl overflow-hidden flex flex-col hover:scale-[1.005] transition-transform duration-300">
        
        {/* Decorative Top Hub */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 px-6 py-7 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-indigo-200 hover:text-white p-2 hover:bg-white/10 rounded-full transition-colors focus:outline-none"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-200 fill-indigo-300 animate-pulse" />
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-200">Session Portal</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white leading-tight">Access EventPulse</h2>
          <p className="text-indigo-100 text-xs mt-1.5 leading-relaxed">
            Choose your preferred sign-in channel. Standard Email login operates anywhere without custom domain settings.
          </p>
        </div>

        {/* Action Tabs Selector */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 p-1">
          <button
            onClick={() => { setActiveTab('demo'); setError(null); }}
            className={`flex-1 py-3 text-xs font-bold transition-all rounded-xl focus:outline-none flex items-center justify-center gap-1.5 ${
              activeTab === 'demo'
                ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                : 'text-slate-500 hover:text-indigo-600'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            Instant Sandbox
          </button>
          <button
            onClick={() => { setActiveTab('email'); setError(null); }}
            className={`flex-1 py-3 text-xs font-bold transition-all rounded-xl focus:outline-none flex items-center justify-center gap-1.5 ${
              activeTab === 'email'
                ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                : 'text-slate-500 hover:text-indigo-600'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            Email/Pass
          </button>
          <button
            onClick={() => { setActiveTab('google'); setError(null); }}
            className={`flex-1 py-3 text-xs font-bold transition-all rounded-xl focus:outline-none flex items-center justify-center gap-1.5 ${
              activeTab === 'google'
                ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                : 'text-slate-500 hover:text-indigo-600'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Google OAuth
          </button>
        </div>

        {/* Dynamic Database Strategy Switch Bar */}
        <div className="bg-slate-50/70 border-b border-slate-100 px-6 py-3.5 flex items-center justify-between text-xs transition-all">
          <div className="flex items-center gap-2">
            <span className={`relative flex h-2 w-2`}>
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isLocalFallbackMode ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isLocalFallbackMode ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </span>
            <div>
              <p className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wide leading-none">
                {isLocalFallbackMode ? 'Local Database Strategy' : 'Live Cloud Strategy'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
                {isLocalFallbackMode ? 'No server/OAuth configuration required' : 'Requires standard domain rules'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onToggleLocalFallbackMode(!isLocalFallbackMode)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all focus:outline-none border shadow-sm ${
              isLocalFallbackMode 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-500/10' 
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            {isLocalFallbackMode ? 'Connect Cloud' : 'Enable Fallback'}
          </button>
        </div>

        {/* Dynamic Panel Frame */}
        <div className="p-6">
          
          {/* Universal Header Error Bar */}
          {(error || googleError) && (
            <div className="mb-4.5 bg-red-50 border border-red-100 text-red-800 p-3.5 rounded-2xl flex gap-2.5 items-start text-xs leading-relaxed animate-shake">
              <AlertCircle className="w-4.5 h-4.5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Authorization Halt</p>
                <p className="text-red-700/90 mt-0.5">{error || googleError}</p>
              </div>
            </div>
          )}

          {/* Tab 1: Demo Sandbox Login (Best for quick previews!) */}
          {activeTab === 'demo' && (
            <div className="space-y-4 animate-fade-in" id="auth-panel-demo">
              <div className="bg-indigo-50/50 border border-indigo-100/60 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed">
                <HelpCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-indigo-950">Zero-Config Safe Access</p>
                  <p className="text-indigo-900/70 mt-0.5">
                    Click an instant testing profile below to write and secure real entries in your Firestore database. Requires no domain domain rules.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2">
                <button
                  onClick={() => handleSandboxBypass('attendee')}
                  disabled={loading}
                  className="group flex items-center justify-between p-4 bg-white hover:bg-indigo-50/20 border border-slate-100 hover:border-indigo-100 rounded-2xl transition-all shadow-sm font-bold text-left focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                      👤
                    </div>
                    <div>
                      <p className="text-slate-800 text-xs">Test as Attendee</p>
                      <p className="text-[10px] text-slate-400 font-normal">Registers a sandbox attendee profile</p>
                    </div>
                  </div>
                  <span className="text-indigo-600 group-hover:translate-x-1 transition-transform text-xs">Join &rarr;</span>
                </button>

                <button
                  onClick={() => handleSandboxBypass('admin')}
                  disabled={loading}
                  className="group flex items-center justify-between p-4 bg-white hover:bg-emerald-50/20 border border-slate-100 hover:border-emerald-100 rounded-2xl transition-all shadow-sm font-bold text-left focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold">
                      🔑
                    </div>
                    <div>
                      <p className="text-slate-800 text-xs">Test as Administrator</p>
                      <p className="text-[10px] text-slate-400 font-normal">Superuser console to seed mock events</p>
                    </div>
                  </div>
                  <span className="text-emerald-600 group-hover:translate-x-1 transition-transform text-xs">Admin &rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Standard Email Password (Universal bypass) */}
          {activeTab === 'email' && (
            <form onSubmit={handleEmailAuth} className="space-y-4 animate-fade-in" id="auth-panel-email">
              {isSignUp && (
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Full Display Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 focus:bg-white border border-slate-100 focus:border-indigo-300 rounded-2xl text-xs font-medium focus:outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 focus:bg-white border border-slate-100 focus:border-indigo-300 rounded-2xl text-xs font-medium focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Secure Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 focus:bg-white border border-slate-100 focus:border-indigo-300 rounded-2xl text-xs font-medium focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-indigo-100 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? 'Authenticating System...' : (isSignUp ? 'Create Fresh Account' : 'Authenticate Session')}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                  className="text-xs text-indigo-600 hover:underline font-bold"
                >
                  {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                </button>
              </div>
            </form>
          )}

          {/* Tab 3: Google Auth (Direct with warnings) */}
          {activeTab === 'google' && (
            <div className="space-y-5 animate-fade-in" id="auth-panel-google">
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-amber-950">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">OAuth Authorized Domains Mandatory</p>
                  <p className="text-amber-900/70 mt-0.5">
                    For Google Authentication to succeed with your custom Firebase project, you must first register your hosting sandbox domains under the "Authorized domains" section of your Firebase Authentication settings in the Firebase Console.
                  </p>
                </div>
              </div>

              <button
                onClick={onGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 py-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider rounded-2xl transition-all active:scale-[0.98] focus:outline-none"
              >
                <img 
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                  alt="Google" 
                  className="w-4 h-4"
                />
                Connect with Google Identity
              </button>

              {googleError && (
                <p className="text-[11px] text-center text-red-500 font-medium">
                  Currently failing with authorization blocks. Please consider utilizing the instant "Email/Pass" or "Instant Sandbox" tabs above to bypass configurations!
                </p>
              )}
            </div>
          )}

        </div>

        {/* Footer info box */}
        <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span>Active Endpoint: Realtime Cloud</span>
          <span>Bypass mode available</span>
        </div>

      </div>
    </div>
  );
}
