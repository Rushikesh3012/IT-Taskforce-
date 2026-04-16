import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

  useState(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset_token');
    if (token) { setResetToken(token); setShowResetForm(true); }
  });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSubmitting(true);
    try { await login(email, password); }
    catch (err) { const d = err.response?.data?.detail; setError(typeof d === 'string' ? d : 'Invalid credentials.'); }
    finally { setSubmitting(false); }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try { await fetch(`${API}/auth/forgot-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: resetEmail }) }); setResetMsg('If the email exists, a reset link has been sent.'); } catch { setResetMsg('Something went wrong.'); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/auth/reset-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: resetToken, new_password: newPassword }) });
      const data = await res.json();
      if (res.ok) { setResetSuccess('Password reset successfully!'); setShowResetForm(false); window.history.replaceState({}, '', window.location.pathname); }
      else { setError(data.detail || 'Reset failed.'); }
    } catch { setError('Something went wrong.'); }
  };

  const formContent = showResetForm ? (
    <>
      <h2 className="text-2xl font-bold text-white mb-4">Reset Password</h2>
      {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">{error}</div>}
      <form onSubmit={handleResetPassword}>
        <div className="mb-6">
          <label className="block mb-2 font-semibold text-gray-400 text-sm">New Password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full px-4 py-3 rounded-lg text-sm text-white focus:outline-none" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
        </div>
        <button type="submit" className="w-full py-3 text-white font-semibold rounded-lg" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Reset Password</button>
      </form>
    </>
  ) : showForgotPassword ? (
    <>
      <h2 className="text-2xl font-bold text-white mb-2">Forgot Password</h2>
      <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link</p>
      {resetMsg && <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">{resetMsg}</div>}
      <form onSubmit={handleForgotPassword}>
        <div className="mb-6"><input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="Enter your email" required className="w-full px-4 py-3 rounded-lg text-sm text-white focus:outline-none" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} /></div>
        <button type="submit" className="w-full py-3 text-white font-semibold rounded-lg mb-3" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Send Reset Link</button>
        <button type="button" onClick={() => setShowForgotPassword(false)} className="w-full py-2 text-gray-500 text-sm hover:text-white">Back to Login</button>
      </form>
    </>
  ) : (
    <>
      <div className="text-center mb-8">
        {/* IT Support Shield Logo */}
        <div className="relative mx-auto mb-5 w-24 h-24">
          <svg viewBox="0 0 100 100" className="w-full h-full animate-floatSlow">
            <defs>
              <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#667eea" />
                <stop offset="100%" stopColor="#764ba2" />
              </linearGradient>
              <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <path d="M50 5 L90 25 L90 55 C90 75 70 90 50 95 C30 90 10 75 10 55 L10 25 Z" fill="url(#shieldGrad)" filter="url(#glow)" opacity="0.9" />
            <path d="M50 15 L80 30 L80 55 C80 70 65 82 50 87 C35 82 20 70 20 55 L20 30 Z" fill="rgba(255,255,255,0.1)" />
            {/* Wrench + gear icon */}
            <circle cx="42" cy="48" r="10" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
            <circle cx="42" cy="48" r="3" fill="rgba(255,255,255,0.9)" />
            <line x1="49" y1="41" x2="52" y2="38" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
            <line x1="49" y1="55" x2="52" y2="58" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
            <line x1="35" y1="41" x2="32" y2="38" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
            <line x1="35" y1="55" x2="32" y2="58" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
            {/* Wrench */}
            <line x1="55" y1="45" x2="70" y2="60" stroke="rgba(255,255,255,0.8)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="72" cy="62" r="4" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
          </svg>
          <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(102,126,234,0.3) 0%, transparent 70%)' }}></div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">IT TaskForce</h1>
        <p className="text-gray-500 text-sm">Professional IT Support & Ticketing</p>
      </div>

      {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm" data-testid="login-error">{error}</div>}
      {resetSuccess && <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">{resetSuccess}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-5">
          <label className="block mb-2 font-semibold text-gray-400 text-sm">Email</label>
          <input data-testid="login-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@company.com" required className="w-full px-4 py-3 rounded-lg text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/30" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
        </div>
        <div className="mb-3">
          <label className="block mb-2 font-semibold text-gray-400 text-sm">Password</label>
          <input data-testid="login-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required className="w-full px-4 py-3 rounded-lg text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/30" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
        </div>
        <div className="text-right mb-5"><button type="button" onClick={() => setShowForgotPassword(true)} className="text-purple-400 text-xs hover:text-purple-300">Forgot Password?</button></div>
        <button data-testid="login-submit-btn" type="submit" disabled={submitting} className="w-full py-3 text-white font-semibold rounded-lg transition-all hover:-translate-y-1 hover:shadow-2xl disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', boxShadow: '0 10px 30px rgba(102,126,234,0.3)' }}>
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </>
  );

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* 3D Perspective Grid Floor */}
      <div className="absolute bottom-0 left-0 right-0 h-[400px] overflow-hidden opacity-20" style={{
        backgroundImage: 'linear-gradient(rgba(102,126,234,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(102,126,234,0.4) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        transform: 'perspective(500px) rotateX(60deg)',
        transformOrigin: 'bottom'
      }}></div>

      {/* IT Support Themed 3D Floating Elements */}
      {/* Server Rack */}
      <div className="absolute top-16 left-16 animate-float opacity-50" style={{ animationDelay: '0s' }}>
        <svg width="60" height="80" viewBox="0 0 60 80">
          <rect x="5" y="5" width="50" height="70" rx="4" fill="rgba(102,126,234,0.15)" stroke="rgba(102,126,234,0.4)" strokeWidth="1.5" />
          <rect x="12" y="12" width="36" height="12" rx="2" fill="rgba(102,126,234,0.2)" stroke="rgba(102,126,234,0.3)" strokeWidth="1" />
          <rect x="12" y="30" width="36" height="12" rx="2" fill="rgba(118,75,162,0.2)" stroke="rgba(118,75,162,0.3)" strokeWidth="1" />
          <rect x="12" y="48" width="36" height="12" rx="2" fill="rgba(102,126,234,0.2)" stroke="rgba(102,126,234,0.3)" strokeWidth="1" />
          <circle cx="18" cy="18" r="2" fill="#22c55e" opacity="0.8" /><circle cx="24" cy="18" r="2" fill="#22c55e" opacity="0.6" />
          <circle cx="18" cy="36" r="2" fill="#f97316" opacity="0.8" /><circle cx="24" cy="36" r="2" fill="#22c55e" opacity="0.6" />
          <circle cx="18" cy="54" r="2" fill="#22c55e" opacity="0.8" /><circle cx="24" cy="54" r="2" fill="#22c55e" opacity="0.6" />
        </svg>
      </div>

      {/* Monitor with code */}
      <div className="absolute top-28 right-24 animate-floatSlow opacity-40" style={{ animationDelay: '1.5s' }}>
        <svg width="70" height="60" viewBox="0 0 70 60">
          <rect x="5" y="2" width="60" height="42" rx="4" fill="rgba(20,20,30,0.9)" stroke="rgba(102,126,234,0.4)" strokeWidth="1.5" />
          <rect x="25" y="46" width="20" height="4" rx="1" fill="rgba(102,126,234,0.3)" />
          <rect x="15" y="52" width="40" height="3" rx="1.5" fill="rgba(102,126,234,0.2)" />
          <text x="12" y="18" fill="#22c55e" fontSize="7" fontFamily="monospace" opacity="0.8">&gt; fix_bug()</text>
          <text x="12" y="28" fill="#667eea" fontSize="7" fontFamily="monospace" opacity="0.6">resolving...</text>
          <text x="12" y="38" fill="#f97316" fontSize="7" fontFamily="monospace" opacity="0.5">done ✓</text>
        </svg>
      </div>

      {/* WiFi signal */}
      <div className="absolute bottom-48 left-1/4 animate-floatSlow opacity-30" style={{ animationDelay: '2.5s' }}>
        <svg width="50" height="50" viewBox="0 0 50 50">
          <path d="M25 40 L25 35" stroke="rgba(34,197,94,0.8)" strokeWidth="3" strokeLinecap="round" />
          <path d="M15 30 Q25 20 35 30" fill="none" stroke="rgba(34,197,94,0.6)" strokeWidth="2" strokeLinecap="round" />
          <path d="M8 24 Q25 8 42 24" fill="none" stroke="rgba(34,197,94,0.4)" strokeWidth="2" strokeLinecap="round" />
          <path d="M2 18 Q25 -2 48 18" fill="none" stroke="rgba(34,197,94,0.2)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="25" cy="42" r="3" fill="rgba(34,197,94,0.8)" />
        </svg>
      </div>

      {/* Ticket icon */}
      <div className="absolute bottom-36 right-28 animate-float opacity-35" style={{ animationDelay: '3s' }}>
        <svg width="55" height="55" viewBox="0 0 55 55">
          <rect x="5" y="8" width="45" height="38" rx="5" fill="rgba(249,115,22,0.1)" stroke="rgba(249,115,22,0.4)" strokeWidth="1.5" />
          <line x1="5" y1="20" x2="50" y2="20" stroke="rgba(249,115,22,0.3)" strokeWidth="1" strokeDasharray="3 3" />
          <text x="14" y="16" fill="rgba(249,115,22,0.7)" fontSize="8" fontFamily="monospace">TKT-001</text>
          <rect x="12" y="26" width="20" height="3" rx="1" fill="rgba(249,115,22,0.3)" />
          <rect x="12" y="33" width="30" height="3" rx="1" fill="rgba(249,115,22,0.2)" />
          <circle cx="42" cy="14" r="5" fill="rgba(239,68,68,0.6)" /><text x="39.5" y="17" fill="white" fontSize="8" fontWeight="bold">!</text>
        </svg>
      </div>

      {/* Rotating wireframe cube */}
      <div className="absolute bottom-24 right-1/3 w-20 h-20 opacity-15" style={{ border: '1.5px solid rgba(102,126,234,0.5)', animation: 'rotateSlow 25s linear infinite', borderRadius: '4px' }}></div>

      {/* Glow orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full opacity-8" style={{
        background: 'radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 60%)'
      }}></div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="p-10 rounded-2xl animate-slideUp animate-pulse3d" data-testid="login-form" style={{
          background: 'rgba(16,16,24,0.92)', backdropFilter: 'blur(24px)',
          border: '1px solid rgba(102,126,234,0.15)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(102,126,234,0.08)'
        }}>
          {formContent}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
