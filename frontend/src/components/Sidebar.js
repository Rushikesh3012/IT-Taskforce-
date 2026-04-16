import { useAuth } from '@/context/AuthContext';

const Sidebar = ({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }) => {
  const { hasRole, logout } = useAuth();
  const allMenuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard', roles: ['admin', 'manager', 'employee'] },
    { id: 'tickets', icon: '🎫', label: 'Tickets', roles: ['admin', 'manager', 'employee'] },
    { id: 'assets', icon: '💻', label: 'TR Varday Systems', roles: ['admin'] },
    { id: 'reports', icon: '📈', label: 'Reports', roles: ['admin', 'manager'] },
    { id: 'audit', icon: '📋', label: 'Audit Logs', roles: ['admin'] },
    { id: 'settings', icon: '⚙️', label: 'Settings', roles: ['admin'] },
    { id: 'users', icon: '👥', label: 'User Management', roles: ['admin'] }
  ];
  const menuItems = allMenuItems.filter(item => hasRole(...item.roles));

  return (
    <>
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)}></div>}
      <div data-testid="sidebar" className={`fixed left-0 top-0 h-screen w-64 z-50 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}
        style={{ background: '#111118', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="p-6 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>IT</div>
          <div className="font-bold text-white text-lg">TaskForce</div>
        </div>
        <div className="flex-1 p-4 overflow-y-auto">
          {menuItems.map(item => (
            <div key={item.id} data-testid={`sidebar-${item.id}`}
              onClick={() => { setActiveTab(item.id); if (window.innerWidth < 1024) setSidebarOpen(false); }}
              className="flex items-center gap-3 px-4 py-3 mb-1 rounded-lg cursor-pointer font-medium text-sm transition-all"
              style={{
                background: activeTab === item.id ? 'linear-gradient(135deg, rgba(102,126,234,0.15), rgba(118,75,162,0.15))' : 'transparent',
                color: activeTab === item.id ? '#a78bfa' : '#6b7280',
                borderLeft: activeTab === item.id ? '3px solid #667eea' : '3px solid transparent'
              }}>
              <span className="text-lg">{item.icon}</span><span>{item.label}</span>
            </div>
          ))}
        </div>
        <div className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <button data-testid="sidebar-logout-btn" onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-red-400 hover:text-red-300 transition-all"
            style={{ background: 'rgba(239,68,68,0.05)' }}>
            <span className="text-lg">🚪</span><span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};
export default Sidebar;
