const Sidebar = ({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'tickets', icon: '🎫', label: 'Tickets' },
    { id: 'assets', icon: '💻', label: 'TR Varday Systems' },
    { id: 'reports', icon: '📈', label: 'Reports' }
  ];

  const handleMenuClick = (id) => {
    setActiveTab(id);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = () => {
    // Instant logout without confirmation
    onLogout();
  };

  return (
    <>
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
      
      <div className={`fixed left-0 top-0 h-screen w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 flex flex-col`}>
        <div className="p-6 flex items-center gap-3 border-b border-gray-200">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}>
            IT
          </div>
          <div className="font-bold text-gray-800">TaskForce</div>
        </div>
        
        <div className="flex-1 p-4">
          {menuItems.map(item => (
            <div
              key={item.id}
              onClick={() => handleMenuClick(item.id)}
              className={`flex items-center gap-3 px-4 py-3 mb-2 rounded-lg cursor-pointer font-medium text-sm transition-all ${
                activeTab === item.id 
                  ? 'text-purple-600 border-l-4 border-purple-600 pl-3' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-purple-600'
              }`}
              style={{
                background: activeTab === item.id ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)' : 'transparent'
              }}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Logout Button at Bottom */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer font-medium text-sm transition-all text-red-600 hover:bg-red-50"
          >
            <span className="text-lg">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
