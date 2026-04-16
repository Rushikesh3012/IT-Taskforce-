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

  // Check URL for reset token
  useState(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset_token');
    if (token) {
      setResetToken(token);
      setShowResetForm(true);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try { await login(email, password); }
    catch (err) {
      const d = err.response?.data?.detail;
      setError(typeof d === 'string' ? d : 'Invalid credentials.');
    } finally { setSubmitting(false); }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API}/auth/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });
      setResetMsg('If the email exists, a reset link has been sent.');
    } catch { setResetMsg('Something went wrong.'); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/auth/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, new_password: newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setResetSuccess('Password reset successfully! You can now login.');
        setShowResetForm(false);
        window.history.replaceState({}, '', window.location.pathname);
      } else {
        setError(data.detail || 'Reset failed.');
      }
    } catch { setError('Something went wrong.'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* 3D Grid Floor */}
      <div className="absolute bottom-0 left-0 right-0 h-[400px] overflow-hidden opacity-30" style={{
        backgroundImage: 'linear-gradient(rgba(102,126,234,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(102,126,234,0.3) 1px, transparent 1px)',
        backgroundSize: '50px 50px',
        transform: 'perspective(500px) rotateX(60deg)',
        transformOrigin: 'bottom'
      }}></div>

      {/* Floating 3D Shapes */}
      <div className="absolute top-20 left-20 w-20 h-20 rounded-xl opacity-60 animate-float" style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        transform: 'rotateX(10deg) rotateY(-10deg)',
        boxShadow: '0 20px 60px rgba(102,126,234,0.4)'
      }}></div>
      <div className="absolute top-32 right-32 w-14 h-14 rounded-full opacity-40 animate-floatSlow" style={{
        background: 'linear-gradient(135deg, #f39c12, #e74c3c)',
        boxShadow: '0 15px 40px rgba(243,156,18,0.3)',
        animationDelay: '1s'
      }}></div>
      <div className="absolute bottom-40 left-1/4 w-16 h-16 rounded-lg opacity-50 animate-floatSlow" style={{
        background: 'linear-gradient(135deg, #27ae60, #2ecc71)',
        transform: 'rotate(45deg)',
        boxShadow: '0 15px 40px rgba(39,174,96,0.3)',
        animationDelay: '2s'
      }}></div>
      <div className="absolute top-1/3 right-1/4 w-10 h-10 rounded-lg opacity-30 animate-float" style={{
        background: 'linear-gradient(135deg, #3498db, #2980b9)',
        boxShadow: '0 10px 30px rgba(52,152,219,0.3)',
        animationDelay: '3s'
      }}></div>
      <div className="absolute bottom-32 right-20 w-24 h-24 rounded-2xl opacity-20" style={{
        border: '2px solid rgba(102,126,234,0.5)',
        animation: 'rotateSlow 20s linear infinite'
      }}></div>

      {/* Glow orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10" style={{
        background: 'radial-gradient(circle, rgba(102,126,234,0.4) 0%, transparent 70%)'
      }}></div>

      {/* Login Card with 3D effect */}
      <div className="relative z-10 w-full max-w-md px-4">
        {showResetForm ? (
          <div className="p-10 rounded-2xl animate-slideUp animate-pulse3d" style={{
            background: 'rgba(20,20,30,0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(102,126,234,0.2)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 40px rgba(102,126,234,0.1)'
          }}>
            <h2 className="text-2xl font-bold text-white mb-4">Reset Password</h2>
            {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">{error}</div>}
            <form onSubmit={handleResetPassword}>
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-400 text-sm">New Password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required
                  className="w-full px-4 py-3 rounded-lg text-sm text-white transition-all focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(102,126,234,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
              <button type="submit" className="w-full py-3 text-white font-semibold rounded-lg" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                Reset Password
              </button>
            </form>
          </div>
        ) : showForgotPassword ? (
          <div className="p-10 rounded-2xl animate-slideUp animate-pulse3d" style={{
            background: 'rgba(20,20,30,0.9)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(102,126,234,0.2)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'
          }}>
            <h2 className="text-2xl font-bold text-white mb-2">Forgot Password</h2>
            <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link</p>
            {resetMsg && <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">{resetMsg}</div>}
            <form onSubmit={handleForgotPassword}>
              <div className="mb-6">
                <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="Enter your email" required
                  className="w-full px-4 py-3 rounded-lg text-sm text-white focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
              <button type="submit" className="w-full py-3 text-white font-semibold rounded-lg mb-3" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Send Reset Link</button>
              <button type="button" onClick={() => setShowForgotPassword(false)} className="w-full py-2 text-gray-500 text-sm hover:text-white">Back to Login</button>
            </form>
          </div>
        ) : (
          <div className="p-10 rounded-2xl animate-slideUp animate-pulse3d" data-testid="login-form" style={{
            background: 'rgba(20,20,30,0.9)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(102,126,234,0.2)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 40px rgba(102,126,234,0.1)'
          }}>
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-xl flex items-center justify-center text-white text-3xl font-bold animate-floatSlow" style={{
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                boxShadow: '0 10px 40px rgba(102,126,234,0.4)'
              }}>IT</div>
              <h1 className="text-3xl font-bold text-white mb-2">IT TaskForce</h1>
              <p className="text-gray-500 text-sm">Professional Ticketing System</p>
            </div>

            {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm" data-testid="login-error">{error}</div>}
            {resetSuccess && <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">{resetSuccess}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="block mb-2 font-semibold text-gray-400 text-sm">Email</label>
                <input data-testid="login-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com" required
                  className="w-full px-4 py-3 rounded-lg text-sm text-white transition-all focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(102,126,234,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
              <div className="mb-3">
                <label className="block mb-2 font-semibold text-gray-400 text-sm">Password</label>
                <input data-testid="login-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password" required
                  className="w-full px-4 py-3 rounded-lg text-sm text-white transition-all focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(102,126,234,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
              <div className="text-right mb-5">
                <button type="button" onClick={() => setShowForgotPassword(true)} className="text-purple-400 text-xs hover:text-purple-300">Forgot Password?</button>
              </div>
              <button data-testid="login-submit-btn" type="submit" disabled={submitting}
                className="w-full py-3 text-white font-semibold rounded-lg transition-all hover:-translate-y-1 hover:shadow-2xl disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', boxShadow: '0 10px 30px rgba(102,126,234,0.3)' }}>
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
