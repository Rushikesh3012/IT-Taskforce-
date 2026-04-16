import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import DashboardContent from './DashboardContent';
import TicketsContent from './TicketsContent';
import AssetManagementContent from './AssetManagementContent';
import ReportsContent from './ReportsContent';

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getPageTitle = () => {
    switch(activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'tickets': return 'Tickets';
      case 'assets': return 'TR Varday Systems';
      case 'reports': return 'Reports';
      default: return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return <DashboardContent />;
      case 'tickets': return <TicketsContent />;
      case 'assets': return <AssetManagementContent />;
      case 'reports': return <ReportsContent />;
      default: return <DashboardContent />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={onLogout}
      />
      
      <div className="flex-1 lg:ml-64 min-h-screen overflow-y-auto">
        <Header 
          user={user} 
          onLogout={onLogout}
          pageTitle={getPageTitle()}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        
        <div className="p-8 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
