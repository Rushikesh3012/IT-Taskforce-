import { useState, useEffect } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };

const ReportsContent = () => {
  const [reportData, setReportData] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    axios.get(`${API}/reports`, { withCredentials: true }).then(r => setReportData(r.data)).catch(console.error);
  }, []);

  const exportCSV = async () => {
    setExporting(true);
    try {
      const { data } = await axios.get(`${API}/reports/export`, { withCredentials: true });
      const blob = new Blob([data.csv_data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) { alert('Export failed'); }
    finally { setExporting(false); }
  };

  if (!reportData) return <div className="text-gray-500 text-center py-20">Loading reports...</div>;

  const catData = {
    labels: Object.keys(reportData.by_category),
    datasets: [{ data: Object.values(reportData.by_category), backgroundColor: ['#8b5cf6', '#f97316', '#22c55e', '#ec4899', '#3b82f6'], borderRadius: 8, borderSkipped: false }]
  };

  const priData = {
    labels: Object.keys(reportData.by_priority).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [{ data: Object.values(reportData.by_priority), backgroundColor: ['#ef4444', '#f59e0b', '#22c55e'], borderWidth: 0 }]
  };

  const statusData = {
    labels: Object.keys(reportData.by_status).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [{ data: Object.values(reportData.by_status), backgroundColor: ['#f97316', '#22c55e', '#3b82f6'], borderWidth: 0 }]
  };

  const chartOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#6b7280' } }, x: { grid: { display: false }, ticks: { color: '#6b7280' } } } };
  const pieOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af', padding: 16 } } } };

  return (
    <div data-testid="reports-content">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-white">Reports & Analytics</h2>
        <button onClick={exportCSV} disabled={exporting} data-testid="export-csv-btn"
          className="px-5 py-2 rounded-lg font-semibold text-sm text-white transition-all hover:-translate-y-0.5 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', boxShadow: '0 5px 20px rgba(102,126,234,0.3)' }}>
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        {[
          { label: 'Total Tickets', val: reportData.total_tickets, color: '#8b5cf6' },
          { label: 'Categories', val: Object.keys(reportData.by_category).length, color: '#f97316' },
          { label: 'Open Rate', val: `${reportData.total_tickets > 0 ? Math.round((reportData.by_status.open || 0) / reportData.total_tickets * 100) : 0}%`, color: '#ec4899' },
          { label: 'Resolution Rate', val: `${reportData.total_tickets > 0 ? Math.round((reportData.by_status.closed || 0) / reportData.total_tickets * 100) : 0}%`, color: '#22c55e' }
        ].map((s, i) => (
          <div key={i} className="p-5 rounded-2xl" style={{ ...card, borderLeft: `3px solid ${s.color}` }}>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">{s.label}</div>
            <div className="text-3xl font-bold text-white">{s.val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <div className="p-6" style={card}><h3 className="text-lg font-bold text-white mb-6">Tickets by Category</h3><div className="h-72"><Bar data={catData} options={chartOpts} /></div></div>
        <div className="p-6" style={card}><h3 className="text-lg font-bold text-white mb-6">Priority Breakdown</h3><div className="h-72"><Pie data={priData} options={pieOpts} /></div></div>
      </div>

      <div className="p-6" style={card}>
        <h3 className="text-lg font-bold text-white mb-6">Status Overview</h3>
        <div className="h-64"><Bar data={{
          labels: statusData.labels,
          datasets: [{ data: Object.values(reportData.by_status), backgroundColor: ['#f97316', '#22c55e', '#3b82f6'], borderRadius: 8, borderSkipped: false }]
        }} options={{ ...chartOpts, indexAxis: 'y' }} /></div>
      </div>
    </div>
  );
};
export default ReportsContent;
