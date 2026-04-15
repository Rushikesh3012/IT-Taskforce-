const SettingsContent = () => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>
      
      <div className="bg-white p-12 rounded-xl shadow-sm border border-gray-200 text-center">
        <div className="text-6xl mb-4">⚙️</div>
        <h3 className="text-xl font-bold text-gray-800 mb-3">Settings Coming Soon</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Configure your system settings here. Upcoming settings options:
        </p>
        <div className="mt-6 text-left max-w-md mx-auto">
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>User management and permissions</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>Email notifications preferences</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>Ticket categories customization</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>System integration settings</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              <span>Backup and data export options</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SettingsContent;
