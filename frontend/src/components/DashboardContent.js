import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };

const DashboardContent = () => {
  const { user, hasRole } = useAuth();
  const [stats, setStats] = useState({ total: 0, open: 0, closed: 0, pending: 0 });
  const [tickets, setTickets] = useState([]);
  const [teamStats, setTeamStats] = useState(null);

  useEffect(() => {
    const f = async () => {
      try {
        const [s, t] = await Promise.all([
          axios.get(`${API}/stats`, { withCredentials: true }),
          axios.get(`${API}/tickets`, { withCredentials: true })
        ]);
        setStats(s.data);
        setTickets(t.data.slice(0, 5));

        // Fetch team stats for manager/admin
        if (user?.role === 'manager' || user?.role === 'admin') {
          try {
            const ts = await axios.get(`${API}/stats/team`, { withCredentials: true });
            setTeamStats(ts.data);
          } catch (e) { console.error('Team stats:', e); }
        }
      } catch (e) { console.error(e); }
    };
    f();
  }, [user?.role]);

  const statCards = [
    { label: 'Total Tickets', value: stats.total, sub: user?.role === 'manager' ? 'Team tickets' : 'All tickets', gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
    { label: 'Open Tickets', value: stats.open, sub: 'Active now', gradient: 'linear-gradient(135deg, #f97316, #ea580c)' },
    { label: 'Closed Tickets', value: stats.closed, sub: 'Resolved', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
    { label: 'Pending Tickets', value: stats.pending, sub: 'Awaiting review', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' }
  ];

  const barData = {
    labels: ['System Issue', 'Network Issue', 'Accessories', 'Other'],
    datasets: [{ data: [
      tickets.filter(t => t.category === 'System Issue').length || 1,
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

  // Team bar chart for manager
  const teamBarData = teamStats?.team_members ? {
    labels: teamStats.team_members.map(m => m.name),
    datasets: [
      { label: 'Open', data: teamStats.team_members.map(m => m.open), backgroundColor: '#f97316', borderRadius: 4, borderSkipped: false },
      { label: 'Closed', data: teamStats.team_members.map(m => m.closed), backgroundColor: '#22c55e', borderRadius: 4, borderSkipped: false },
      { label: 'Pending', data: teamStats.team_members.map(m => m.pending), backgroundColor: '#3b82f6', borderRadius: 4, borderSkipped: false }
    ]
  } : null;

  // Admin teams chart
  const adminTeamBar = teamStats?.teams ? {
    labels: teamStats.teams.map(t => t.manager_name),
    datasets: [
      { label: 'Open', data: teamStats.teams.map(t => t.open_tickets), backgroundColor: '#f97316', borderRadius: 4, borderSkipped: false },
      { label: 'Closed', data: teamStats.teams.map(t => t.closed_tickets), backgroundColor: '#22c55e', borderRadius: 4, borderSkipped: false },
      { label: 'Total', data: teamStats.teams.map(t => t.total_tickets), backgroundColor: '#8b5cf6', borderRadius: 4, borderSkipped: false }
    ]
  } : null;

  const stackedOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top', labels: { color: '#9ca3af', padding: 12 } } }, scales: { y: { beginAtZero: true, stacked: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#6b7280' } }, x: { stacked: true, grid: { display: false }, ticks: { color: '#6b7280' } } } };

  return (
    <div data-testid="dashboard-content">
      {user?.role === 'employee' && (
        <div className="mb-6 p-4 rounded-lg text-blue-300 text-sm" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>
          You are viewing your personal tickets only.
        </div>
      )}
      {user?.role === 'manager' && (
        <div className="mb-6 p-4 rounded-lg text-purple-300 text-sm" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
          Showing your team's ticket analytics. {teamStats?.team_size ? `Team size: ${teamStats.team_size} members` : ''}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((s, i) => (
          <div key={i} data-testid={`stat-card-${i}`} className="p-5 rounded-2xl hover:-translate-y-1 transition-all cursor-default" style={{ background: s.gradient, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
            <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">{s.label}</div>
            <div className="text-4xl font-bold text-white mb-1">{s.value}</div>
            <div className="text-white/60 text-xs">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Manager Team Analytics */}
      {user?.role === 'manager' && teamStats?.team_members && teamStats.team_members.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-bold text-white mb-4">Team Member Performance</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            <div className="p-6" style={card}>
              <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Tickets per Member</h4>
              <div className="h-64">
                <Bar data={teamBarData} options={stackedOpts} />
              </div>
            </div>
            <div className="p-6" style={card}>
              <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Team Members</h4>
              <div className="space-y-3">
                {teamStats.team_members.map((m, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
                        {m.name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-gray-200 text-sm font-medium">{m.name}</div>
                        <div className="text-gray-500 text-xs">{m.email}</div>
                      </div>
                    </div>
                    <div className="flex gap-3 text-xs">
                      <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">{m.total} total</span>
                      <span className="px-2 py-1 rounded-full bg-orange-500/20 text-orange-400">{m.open} open</span>
                      <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400">{m.closed} closed</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Team Overview */}
      {user?.role === 'admin' && teamStats?.teams && teamStats.teams.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-bold text-white mb-4">Team Overview</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            {adminTeamBar && (
              <div className="p-6" style={card}>
                <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Tickets per Manager Team</h4>
                <div className="h-64">
                  <Bar data={adminTeamBar} options={stackedOpts} />
                </div>
              </div>
            )}
            <div className="p-6" style={card}>
              <h4 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Manager Teams</h4>
              <div className="space-y-3">
                {teamStats.teams.map((t, i) => (
                  <div key={i} className="p-4 rounded-lg" style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.1)' }}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="text-white text-sm font-semibold">{t.manager_name}</div>
                        <div className="text-gray-500 text-xs">{t.team_size} member{t.team_size !== 1 ? 's' : ''}</div>
                      </div>
                      <div className="flex gap-2 text-xs">
                        <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">{t.total_tickets} total</span>
                        <span className="px-2 py-1 rounded-full bg-orange-500/20 text-orange-400">{t.open_tickets} open</span>
                      </div>
                    </div>
                    {t.members.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {t.members.map((name, j) => (
                          <span key={j} className="px-2 py-0.5 rounded text-xs text-gray-400" style={{ background: 'rgba(255,255,255,0.05)' }}>{name}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {teamStats.unassigned_employees > 0 && (
                  <div className="p-3 rounded-lg text-orange-400 text-xs" style={{ background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.15)' }}>
                    {teamStats.unassigned_employees} employee{teamStats.unassigned_employees !== 1 ? 's' : ''} not assigned to any manager
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <div className="p-6" style={card}><h3 className="text-lg font-bold text-white mb-6">Tickets by Category</h3><div className="h-72"><Bar data={barData} options={chartOpts} /></div></div>
        <div className="p-6" style={card}><h3 className="text-lg font-bold text-white mb-6">Status Distribution</h3><div className="h-72"><Doughnut data={doughnutData} options={dOpts} /></div></div>
      </div>

      {/* Recent Tickets */}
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
