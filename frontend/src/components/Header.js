import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const Header = ({ pageTitle, toggleSidebar, ws }) => {
  const { user, logout } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const bellRef = useRef(null);
  const panelRef = useRef(null);

  const roleColors = { admin: 'bg-red-500/20 text-red-400', manager: 'bg-blue-500/20 text-blue-400', employee: 'bg-green-500/20 text-green-400' };

  // Close panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (
        showNotifs &&
        bellRef.current && !bellRef.current.contains(e.target) &&
        panelRef.current && !panelRef.current.contains(e.target)
      ) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('click', handler, true);
    return () => document.removeEventListener('click', handler, true);
  }, [showNotifs]);

  const handleBellClick = (e) => {
    e.stopPropagation();
    const next = !showNotifs;
    setShowNotifs(next);
    if (next && ws) ws.markAllRead();
  };

  return (
    <div className="px-8 py-5 flex justify-between items-center relative" style={{ background: '#111118', borderBottom: '1px solid rgba(255,255,255,0.06)', zIndex: 30 }}>
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="lg:hidden text-2xl text-gray-400" data-testid="mobile-menu-toggle">☰</button>
        <h2 className="text-xl font-bold text-white" data-testid="page-title">{pageTitle}</h2>
      </div>
      <div className="flex items-center gap-5">
        {/* Notification Bell */}
        <div className="relative">
          <button ref={bellRef} onClick={handleBellClick} data-testid="notification-btn"
            className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all hover:scale-110"
            style={{ background: showNotifs ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.05)', cursor: 'pointer' }}>
            🔔
            {ws && ws.unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full min-w-[22px] h-[22px] flex items-center justify-center text-[11px] font-bold px-1 animate-pulse shadow-lg shadow-red-500/30">
                {ws.unreadCount > 99 ? '99+' : ws.unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div ref={panelRef} className="absolute right-0 top-14 w-[400px] max-h-[420px] rounded-2xl overflow-hidden shadow-2xl"
              style={{ background: '#14141e', border: '1px solid rgba(102,126,234,0.2)', boxShadow: '0 25px 70px rgba(0,0,0,0.6), 0 0 30px rgba(102,126,234,0.1)', zIndex: 9999 }}>
              <div className="p-4 flex justify-between items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(102,126,234,0.05)' }}>
                <h4 className="font-bold text-white text-sm">Notifications</h4>
                <div className="flex gap-3">
                  {ws && ws.notifications.length > 0 && (
                    <button onClick={(e) => { e.stopPropagation(); ws.clearNotifications(); }} className="text-xs text-purple-400 hover:text-purple-300 font-medium">Clear All</button>
                  )}
                </div>
              </div>
              <div className="overflow-y-auto max-h-[340px]">
                {(!ws || ws.notifications.length === 0) ? (
                  <div className="p-10 text-center">
                    <div className="text-4xl mb-3 opacity-30">🔔</div>
                    <p className="text-gray-500 text-sm">No notifications yet</p>
                    <p className="text-gray-600 text-xs mt-1">Real-time updates appear here when tickets are created or updated</p>
                  </div>
                ) : (
                  ws.notifications.map(n => (
                    <div key={n.id} className="px-4 py-3.5 transition-all hover:bg-white/[0.02]" style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      background: n.read ? 'transparent' : 'rgba(102,126,234,0.06)'
                    }}>
                      <div className="flex items-start gap-3">
                        <div className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${n.type === 'ticket_created' ? 'bg-green-400 shadow-lg shadow-green-400/30' : 'bg-blue-400 shadow-lg shadow-blue-400/30'}`}></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-200 leading-relaxed">{n.message}</p>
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
