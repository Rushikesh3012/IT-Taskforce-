import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const Header = ({ pageTitle, toggleSidebar, ws }) => {
  const { user, logout } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const panelRef = useRef(null);

  const roleColors = { admin: 'bg-red-500/20 text-red-400', manager: 'bg-blue-500/20 text-blue-400', employee: 'bg-green-500/20 text-green-400' };

  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setShowNotifs(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const toggleNotifs = () => {
    setShowNotifs(!showNotifs);
    if (!showNotifs && ws) ws.markAllRead();
  };

  return (
    <div className="px-8 py-5 flex justify-between items-center" style={{ background: '#111118', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="lg:hidden text-2xl text-gray-400" data-testid="mobile-menu-toggle">☰</button>
        <h2 className="text-xl font-bold text-white" data-testid="page-title">{pageTitle}</h2>
      </div>
      <div className="flex items-center gap-5">
        {/* Notification Bell */}
        <div className="relative" ref={panelRef}>
          <button onClick={toggleNotifs} data-testid="notification-btn"
            className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all hover:scale-105"
            style={{ background: 'rgba(255,255,255,0.05)' }}>
            🔔
            {ws && ws.unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full min-w-[20px] h-5 flex items-center justify-center text-xs font-bold px-1 animate-pulse">
                {ws.unreadCount > 99 ? '99+' : ws.unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-96 max-h-96 rounded-xl overflow-hidden z-50 animate-slideUp"
              style={{ background: '#14141e', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
              <div className="p-4 flex justify-between items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h4 className="font-bold text-white text-sm">Notifications</h4>
                {ws && ws.notifications.length > 0 && (
                  <button onClick={() => ws.clearNotifications()} className="text-xs text-gray-500 hover:text-gray-300">Clear All</button>
                )}
              </div>
              <div className="overflow-y-auto max-h-72">
                {(!ws || ws.notifications.length === 0) ? (
                  <div className="p-8 text-center text-gray-600 text-sm">No notifications yet. Real-time updates will appear here.</div>
                ) : (
                  ws.notifications.map(n => (
                    <div key={n.id} className="px-4 py-3 transition-colors" style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      background: n.read ? 'transparent' : 'rgba(102,126,234,0.05)'
                    }}>
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${n.type === 'ticket_created' ? 'bg-green-400' : 'bg-blue-400'}`}></div>
                        <div>
                          <p className="text-sm text-gray-300">{n.message}</p>
                          <p className="text-xs text-gray-600 mt-1">{n.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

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
