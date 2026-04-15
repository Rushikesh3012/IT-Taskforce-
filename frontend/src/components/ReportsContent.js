const ReportsContent = () => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Reports & Analytics</h2>
      
      <div className="bg-white p-12 rounded-xl shadow-sm border border-gray-200 text-center">
        <div className="text-6xl mb-4">📈</div>
        <h3 className="text-xl font-bold text-gray-800 mb-3">Reports Coming Soon</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Detailed analytics and reports will be available here. You'll be able to view:
        </p>
        <div className="mt-6 text-left max-w-md mx-auto">
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Monthly ticket resolution trends</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Team performance metrics</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Category-wise analysis</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Export reports to PDF/Excel</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReportsContent;
