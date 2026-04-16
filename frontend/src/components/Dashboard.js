import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import useWebSocket from '@/hooks/useWebSocket';
import Sidebar from './Sidebar';
import Header from './Header';
import DashboardContent from './DashboardContent';
import TicketsContent from './TicketsContent';
import AssetManagementContent from './AssetManagementContent';
import ReportsContent from './ReportsContent';
import SettingsContent from './SettingsContent';
import UserManagement from './UserManagement';
import AuditLogs from './AuditLogs';

const Dashboard = () => {
  const { hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const ws = useWebSocket();

  const titles = { dashboard: 'Dashboard', tickets: 'Tickets', assets: 'TR Varday Systems', reports: 'Reports & Analytics', settings: 'Settings', users: 'User Management', audit: 'Audit Logs' };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return <DashboardContent />;
      case 'tickets': return <TicketsContent />;
      case 'assets': return hasRole('admin') ? <AssetManagementContent /> : null;
      case 'reports': return <ReportsContent />;
      case 'settings': return hasRole('admin') ? <SettingsContent /> : null;
      case 'users': return hasRole('admin') ? <UserManagement /> : null;
      case 'audit': return hasRole('admin') ? <AuditLogs /> : null;
      default: return <DashboardContent />;
    }
  };

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0a0f' }} data-testid="dashboard-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex-1 lg:ml-64 min-h-screen overflow-y-auto">
        <Header pageTitle={titles[activeTab] || 'Dashboard'} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} ws={ws} />
        <div className="p-8 max-w-7xl mx-auto">{renderContent()}</div>
      </div>
    </div>
  );
};
export default Dashboard;
