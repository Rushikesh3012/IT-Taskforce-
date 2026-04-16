import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';
import DashboardContent from './DashboardContent';
import TicketsContent from './TicketsContent';
import AssetManagementContent from './AssetManagementContent';
import ReportsContent from './ReportsContent';
import UserManagement from './UserManagement';

const Dashboard = () => {
  const { user, hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getPageTitle = () => {
    const titles = {
      dashboard: 'Dashboard',
      tickets: 'Tickets',
      assets: 'TR Varday Systems',
      reports: 'Reports',
      users: 'User Management'
    };
    return titles[activeTab] || 'Dashboard';
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return <DashboardContent />;
      case 'tickets': return <TicketsContent />;
      case 'assets': return <AssetManagementContent />;
      case 'reports': return <ReportsContent />;
      case 'users': return hasRole('admin') ? <UserManagement /> : <DashboardContent />;
      default: return <DashboardContent />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50" data-testid="dashboard-container">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      
      <div className="flex-1 lg:ml-64 min-h-screen overflow-y-auto">
        <Header 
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
