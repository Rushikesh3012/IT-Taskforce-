import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DashboardContent = () => {
  const stats = [
    { label: 'Total Tickets', value: '1,248', change: '↑ 12% from last month', icon: '🎫', color: 'from-purple-500 to-purple-700' },
    { label: 'Open Tickets', value: '342', change: 'Active now', icon: '📊', color: 'from-orange-500 to-orange-600' },
    { label: 'Closed Tickets', value: '756', change: '↑ 8% resolved', icon: '✓', color: 'from-green-500 to-green-600' },
    { label: 'Pending Tickets', value: '150', change: 'Awaiting review', icon: '⏳', color: 'from-blue-500 to-blue-600' }
  ];

  const barData = {
    labels: ['System Issue', 'Network Issue', 'Accessories', 'Other'],
    datasets: [{
      label: 'Tickets',
      data: [425, 312, 198, 313],
      backgroundColor: [
        'rgba(102, 126, 234, 0.8)',
        'rgba(118, 75, 162, 0.8)',
        'rgba(52, 152, 219, 0.8)',
        'rgba(155, 89, 182, 0.8)'
      ],
      borderRadius: 8,
      borderSkipped: false
    }]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#e0e6ed' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  const doughnutData = {
    labels: ['Open', 'Closed', 'Pending'],
    datasets: [{
      data: [342, 756, 150],
      backgroundColor: [
        'rgba(243, 156, 18, 0.8)',
        'rgba(39, 174, 96, 0.8)',
        'rgba(52, 152, 219, 0.8)'
      ],
      borderWidth: 0
    }]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' }
    }
  };

  const recentTickets = [
    { id: 'TKT-001', employee: 'Rushikesh Pawar', category: 'System Issue', status: 'open', priority: 'high', date: '15 Apr 2026' },
    { id: 'TKT-002', employee: 'John Doe', category: 'Network Issue', status: 'closed', priority: 'medium', date: '14 Apr 2026' },
    { id: 'TKT-003', employee: 'Jane Smith', category: 'Accessories', status: 'pending', priority: 'low', date: '13 Apr 2026' }
  ];

  const getBadgeClass = (type, value) => {
    const badges = {
      status: {
        open: 'bg-orange-100 text-orange-600',
        closed: 'bg-green-100 text-green-600',
        pending: 'bg-blue-100 text-blue-600'
      },
      priority: {
        high: 'bg-red-100 text-red-600',
        medium: 'bg-yellow-100 text-yellow-600',
        low: 'bg-green-100 text-green-600'
      }
    };
    return badges[type][value] || '';
  };

  return (
    <div>
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color}`}></div>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">{stat.label}</div>
            <div className="text-4xl font-bold text-gray-800 mb-2">{stat.value}</div>
            <div className="text-xs font-semibold text-green-600">{stat.change}</div>
            <div className="absolute top-6 right-6 text-4xl opacity-20">{stat.icon}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Tickets by Category</h3>
          <div className="h-80">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Ticket Status Distribution</h3>
          <div className="h-80">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Recent Tickets Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">Recent Tickets</h3>
          <div className="flex flex-wrap gap-4 mt-4">
            <div className="flex items-center gap-2">
              <label className="font-semibold text-gray-800 text-sm">Status:</label>
              <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm cursor-pointer hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10">
                <option>All</option>
                <option>Open</option>
                <option>Closed</option>
                <option>Pending</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="font-semibold text-gray-800 text-sm">Priority:</label>
              <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm cursor-pointer hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10">
                <option>All</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="font-semibold text-gray-800 text-sm">Search:</label>
              <input type="text" placeholder="Search tickets..." className="px-3 py-2 border border-gray-200 rounded-lg text-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10" />
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ticket ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentTickets.map((ticket, index) => (
                <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-bold text-purple-600">{ticket.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">{ticket.employee}</td>
                  <td className="px-6 py-4 text-sm text-gray-800">{ticket.category}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeClass('status', ticket.status)}`}>
                      {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeClass('priority', ticket.priority)}`}>
                      {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">{ticket.date}</td>
                  <td className="px-6 py-4 text-sm">
                    <button className="text-white px-3 py-2 rounded-lg text-xs font-medium" style={{
                      background: '#667eea'
                    }}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
