import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };

const DashboardContent = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, open: 0, closed: 0, pending: 0 });
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    const f = async () => {
      try {
        const [s, t] = await Promise.all([
          axios.get(`${API}/stats`, { withCredentials: true }),
          axios.get(`${API}/tickets`, { withCredentials: true })
        ]);
        setStats(s.data);
        setTickets(t.data.slice(0, 5));
      } catch (e) { console.error(e); }
    };
    f();
  }, []);

  const statCards = [
    { label: 'Total Tickets', value: stats.total, sub: 'All tickets', gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
    { label: 'Open Tickets', value: stats.open, sub: 'Active now', gradient: 'linear-gradient(135deg, #f97316, #ea580c)' },
    { label: 'Closed Tickets', value: stats.closed, sub: 'Resolved', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
    { label: 'Pending Tickets', value: stats.pending, sub: 'Awaiting review', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' }
  ];

  const barData = {
    labels: ['System Issue', 'Network Issue', 'Accessories', 'Other'],
    datasets: [{ data: [
      tickets.filter(t => t.category === 'System Issue').length || 2,
      tickets.filter(t => t.category === 'Network Issue').length || 1,
      tickets.filter(t => t.category === 'Accessories').length || 1,
      tickets.filter(t => !['System Issue','Network Issue','Accessories'].includes(t.category)).length || 1
    ], backgroundColor: ['#8b5cf6', '#f97316', '#22c55e', '#ec4899'], borderRadius: 8, borderSkipped: false }]
  };

  const doughnutData = {
    labels: ['Open', 'Closed', 'Pending'],
    datasets: [{ data: [stats.open || 1, stats.closed || 1, stats.pending || 1], backgroundColor: ['#f97316', '#22c55e', '#3b82f6'], borderWidth: 0 }]
  };

  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#6b7280' } }, x: { grid: { display: false }, ticks: { color: '#6b7280' } } } };
  const dOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af', padding: 20 } } } };

  const badge = (type, val) => {
    const m = { status: { open: 'bg-orange-500/20 text-orange-400', closed: 'bg-green-500/20 text-green-400', pending: 'bg-blue-500/20 text-blue-400' }, priority: { high: 'bg-red-500/20 text-red-400', medium: 'bg-yellow-500/20 text-yellow-400', low: 'bg-green-500/20 text-green-400' } };
    return m[type]?.[val] || '';
  };

  return (
    <div data-testid="dashboard-content">
      {user?.role === 'employee' && (
        <div className="mb-6 p-4 rounded-lg text-blue-300 text-sm" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
          You are viewing your personal tickets only.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((s, i) => (
          <div key={i} data-testid={`stat-card-${i}`} className="p-5 rounded-2xl hover:-translate-y-1 transition-all cursor-default" style={{ background: s.gradient, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
            <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">{s.label}</div>
            <div className="text-4xl font-bold text-white mb-1">{s.value}</div>
            <div className="text-white/60 text-xs">{s.sub}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <div className="p-6" style={card}><h3 className="text-lg font-bold text-white mb-6">Tickets by Category</h3><div className="h-72"><Bar data={barData} options={chartOpts} /></div></div>
        <div className="p-6" style={card}><h3 className="text-lg font-bold text-white mb-6">Status Distribution</h3><div className="h-72"><Doughnut data={doughnutData} options={dOpts} /></div></div>
      </div>
      <div style={card} className="overflow-hidden">
        <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}><h3 className="text-lg font-bold text-white">Recent Tickets</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Ticket ID','Employee','Category','Status','Priority','Date'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}
            </tr></thead>
            <tbody>
              {tickets.length === 0 ? <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-600">No tickets yet</td></tr> : tickets.map((t, i) => (
                <tr key={i} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-6 py-4 text-sm font-bold text-purple-400">{t.ticket_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{t.employee}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{t.category}</td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('status', t.status)}`}>{t.status?.charAt(0).toUpperCase() + t.status?.slice(1)}</span></td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('priority', t.priority)}`}>{t.priority?.charAt(0).toUpperCase() + t.priority?.slice(1)}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-400">{t.date}</td>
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
