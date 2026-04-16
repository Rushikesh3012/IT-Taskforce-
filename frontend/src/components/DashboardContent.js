import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement
} from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DashboardContent = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, open: 0, closed: 0, pending: 0 });
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ticketsRes] = await Promise.all([
          axios.get(`${API}/stats`, { withCredentials: true }),
          axios.get(`${API}/tickets`, { withCredentials: true })
        ]);
        setStats(statsRes.data);
        setTickets(ticketsRes.data.slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Tickets', value: stats.total, change: 'All tickets', icon: '🎫', color: 'from-purple-500 to-purple-700' },
    { label: 'Open Tickets', value: stats.open, change: 'Active now', icon: '📊', color: 'from-orange-500 to-orange-600' },
    { label: 'Closed Tickets', value: stats.closed, change: 'Resolved', icon: '✓', color: 'from-green-500 to-green-600' },
    { label: 'Pending Tickets', value: stats.pending, change: 'Awaiting review', icon: '⏳', color: 'from-blue-500 to-blue-600' }
  ];

  const barData = {
    labels: ['System Issue', 'Network Issue', 'Accessories', 'Other'],
    datasets: [{
      label: 'Tickets',
      data: [
        tickets.filter(t => t.category === 'System Issue').length || 2,
        tickets.filter(t => t.category === 'Network Issue').length || 1,
        tickets.filter(t => t.category === 'Accessories').length || 1,
        tickets.filter(t => !['System Issue', 'Network Issue', 'Accessories'].includes(t.category)).length || 1
      ],
      backgroundColor: ['rgba(102, 126, 234, 0.8)', 'rgba(118, 75, 162, 0.8)', 'rgba(52, 152, 219, 0.8)', 'rgba(155, 89, 182, 0.8)'],
      borderRadius: 8, borderSkipped: false
    }]
  };

  const doughnutData = {
    labels: ['Open', 'Closed', 'Pending'],
    datasets: [{
      data: [stats.open || 1, stats.closed || 1, stats.pending || 1],
      backgroundColor: ['rgba(243, 156, 18, 0.8)', 'rgba(39, 174, 96, 0.8)', 'rgba(52, 152, 219, 0.8)'],
      borderWidth: 0
    }]
  };

  const getBadgeClass = (type, value) => {
    const badges = {
      status: { open: 'bg-orange-100 text-orange-600', closed: 'bg-green-100 text-green-600', pending: 'bg-blue-100 text-blue-600' },
      priority: { high: 'bg-red-100 text-red-600', medium: 'bg-yellow-100 text-yellow-600', low: 'bg-green-100 text-green-600' }
    };
    return badges[type]?.[value] || '';
  };

  return (
    <div data-testid="dashboard-content">
      {user?.role === 'employee' && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
          You are viewing your personal tickets only. Contact an admin to see all tickets.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <div key={i} data-testid={`stat-card-${i}`} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.color}`}></div>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">{stat.label}</div>
            <div className="text-4xl font-bold text-gray-800 mb-2">{stat.value}</div>
            <div className="text-xs font-semibold text-green-600">{stat.change}</div>
            <div className="absolute top-6 right-6 text-4xl opacity-20">{stat.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Tickets by Category</h3>
          <div className="h-80">
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#e0e6ed' } }, x: { grid: { display: false } } } }} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Ticket Status Distribution</h3>
          <div className="h-80">
            <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">Recent Tickets</h3>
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
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No tickets yet</td></tr>
              ) : (
                tickets.map((ticket, i) => (
                  <tr key={i} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-bold text-purple-600">{ticket.ticket_id}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{ticket.employee}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{ticket.category}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeClass('status', ticket.status)}`}>
                        {ticket.status?.charAt(0).toUpperCase() + ticket.status?.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeClass('priority', ticket.priority)}`}>
                        {ticket.priority?.charAt(0).toUpperCase() + ticket.priority?.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">{ticket.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;
