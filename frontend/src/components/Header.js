const Header = ({ user, onLogout, pageTitle, toggleSidebar }) => {
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      onLogout();
    }
  };

  return (
    <div className="bg-white px-8 py-6 flex justify-between items-center shadow-sm border-b border-gray-200">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden text-2xl text-gray-700"
        >
          ☰
        </button>
        <h2 className="text-2xl font-bold text-gray-800">{pageTitle}</h2>
      </div>
      
      <div className="flex items-center gap-6">
        <button className="relative bg-gray-50 w-10 h-10 rounded-lg hover:bg-gray-100 transition-all text-xl">
          🔔
          <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</span>
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            {user?.initials || 'RP'}
          </div>
          <div className="hidden md:block">
            <div className="font-semibold text-gray-800 text-sm">{user?.name || 'Rushikesh Pawar'}</div>
            <div className="text-gray-500 text-xs">{user?.role || 'IT Manager'}</div>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="bg-gray-50 text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-all text-xs font-semibold"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Header;
