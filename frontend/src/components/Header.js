import { useAuth } from '@/context/AuthContext';

const Header = ({ pageTitle, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const roleColors = { admin: 'bg-red-500/20 text-red-400', manager: 'bg-blue-500/20 text-blue-400', employee: 'bg-green-500/20 text-green-400' };

  return (
    <div className="px-8 py-5 flex justify-between items-center" style={{ background: '#111118', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="lg:hidden text-2xl text-gray-400" data-testid="mobile-menu-toggle">☰</button>
        <h2 className="text-xl font-bold text-white" data-testid="page-title">{pageTitle}</h2>
      </div>
      <div className="flex items-center gap-5">
        <button className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all" style={{ background: 'rgba(255,255,255,0.05)' }}>
          🔔<span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
            {user?.initials || 'U'}
          </div>
          <div className="hidden md:block">
            <div className="font-semibold text-white text-sm" data-testid="header-user-name">{user?.name}</div>
            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${roleColors[user?.role] || ''}`} data-testid="header-user-role">{user?.role}</span>
          </div>
        </div>
        <button data-testid="header-logout-btn" onClick={logout} className="px-4 py-2 rounded-lg text-sm font-semibold text-red-400 transition-all hover:text-red-300" style={{ background: 'rgba(239,68,68,0.1)' }}>Logout</button>
      </div>
    </div>
  );
};
export default Header;
