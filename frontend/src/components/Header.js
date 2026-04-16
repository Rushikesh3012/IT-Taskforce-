import { useAuth } from '@/context/AuthContext';

const Header = ({ pageTitle, toggleSidebar }) => {
  const { user, logout } = useAuth();

  const getRoleBadgeClass = (role) => {
    switch(role) {
      case 'admin': return 'bg-red-100 text-red-600';
      case 'manager': return 'bg-blue-100 text-blue-600';
      case 'employee': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="bg-white px-8 py-6 flex justify-between items-center shadow-sm border-b border-gray-200">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden text-2xl text-gray-700 hover:text-purple-600 transition-colors"
          data-testid="mobile-menu-toggle"
        >
          ☰
        </button>
        <h2 className="text-2xl font-bold text-gray-800" data-testid="page-title">{pageTitle}</h2>
      </div>
      
      <div className="flex items-center gap-6">
        <button className="relative bg-gray-50 w-10 h-10 rounded-lg hover:bg-gray-100 transition-all text-xl" data-testid="notification-btn">
          🔔
          <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</span>
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            {user?.initials || 'U'}
          </div>
          <div className="hidden md:block">
            <div className="font-semibold text-gray-800 text-sm" data-testid="header-user-name">{user?.name || 'User'}</div>
            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getRoleBadgeClass(user?.role)}`} data-testid="header-user-role">
              {user?.role || 'user'}
            </span>
          </div>
        </div>
        
        <button 
          data-testid="header-logout-btn"
          onClick={logout}
          className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-all text-sm font-semibold"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Header;
