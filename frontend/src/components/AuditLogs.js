import { useState, useEffect } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    axios.get(`${API}/audit-logs`, { withCredentials: true }).then(r => setLogs(r.data)).catch(console.error);
  }, []);

  const actionColors = {
    ticket_update: 'bg-blue-500/20 text-blue-400',
    ticket_comment: 'bg-purple-500/20 text-purple-400',
    role_change: 'bg-orange-500/20 text-orange-400',
    user_delete: 'bg-red-500/20 text-red-400',
    assign_manager: 'bg-green-500/20 text-green-400',
    settings_update: 'bg-yellow-500/20 text-yellow-400'
  };

  return (
    <div data-testid="audit-logs">
      <h2 className="text-2xl font-bold text-white mb-8">Audit Logs</h2>

      <div style={card} className="overflow-hidden">
        <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-lg font-bold text-white">Recent Activity</h3>
          <p className="text-gray-500 text-sm mt-1">Track all admin actions performed in the system</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                {['Timestamp', 'User', 'Role', 'Action', 'Details'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-gray-600">No audit logs yet. Actions will be recorded here.</td></tr>
              ) : (
                logs.map((log, i) => (
                  <tr key={i} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-6 py-4 text-xs text-gray-400 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300 font-medium">{log.user_name}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-2 py-1 rounded-full text-xs font-semibold capitalize bg-purple-500/20 text-purple-400">{log.user_role}</span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${actionColors[log.action] || 'bg-gray-500/20 text-gray-400'}`}>
                        {log.action?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400 max-w-xs truncate">{log.details}</td>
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
export default AuditLogs;
