import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e0e0e0' };
const modalBg = { background: 'rgba(20,20,30,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' };

const TicketsContent = () => {
  const { user, hasRole } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTicket, setNewTicket] = useState({ employee: '', category: 'System Issue', priority: 'medium', description: '' });
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [search, setSearch] = useState('');

  const fetch_ = useCallback(async () => {
    try { const { data } = await axios.get(`${API}/tickets`, { withCredentials: true }); setTickets(data); } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { fetch_(); }, [fetch_]);

  const create = async (e) => {
    e.preventDefault();
    try { await axios.post(`${API}/tickets`, newTicket, { withCredentials: true }); setShowModal(false); setNewTicket({ employee: '', category: 'System Issue', priority: 'medium', description: '' }); fetch_(); } catch (e) { alert('Failed'); }
  };

  const updateStatus = async (id, s) => {
    try { await axios.put(`${API}/tickets/${id}`, { status: s }, { withCredentials: true }); fetch_(); } catch (e) { alert(e.response?.data?.detail || 'Failed'); }
  };

  const filtered = tickets.filter(t => {
    if (filterStatus !== 'All' && t.status !== filterStatus.toLowerCase()) return false;
    if (filterPriority !== 'All' && t.priority !== filterPriority.toLowerCase()) return false;
    if (search && !t.employee?.toLowerCase().includes(search.toLowerCase()) && !t.ticket_id?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const badge = (type, val) => {
    const m = { status: { open: 'bg-orange-500/20 text-orange-400', closed: 'bg-green-500/20 text-green-400', pending: 'bg-blue-500/20 text-blue-400' }, priority: { high: 'bg-red-500/20 text-red-400', medium: 'bg-yellow-500/20 text-yellow-400', low: 'bg-green-500/20 text-green-400' } };
    return m[type]?.[val] || '';
  };

  return (
    <div data-testid="tickets-content">
      <h2 className="text-2xl font-bold text-white mb-6">Tickets Management</h2>
      {user?.role === 'employee' && <div className="mb-4 p-3 rounded-lg text-blue-300 text-sm" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>You can only view and create your own tickets.</div>}

      <div style={card} className="overflow-hidden">
        <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="text-lg font-bold text-white">All Tickets</h3>
            <button data-testid="new-ticket-btn" onClick={() => setShowModal(true)} className="text-white px-5 py-2 rounded-lg font-semibold text-sm transition-all hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>+ New Ticket</button>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            <select data-testid="filter-status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>
              <option style={{background:'#14141e'}}>All</option><option style={{background:'#14141e'}}>Open</option><option style={{background:'#14141e'}}>Closed</option><option style={{background:'#14141e'}}>Pending</option>
            </select>
            <select data-testid="filter-priority" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="px-3 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>
              <option style={{background:'#14141e'}}>All</option><option style={{background:'#14141e'}}>High</option><option style={{background:'#14141e'}}>Medium</option><option style={{background:'#14141e'}}>Low</option>
            </select>
            <input data-testid="filter-search" type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-3 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Ticket ID','Employee','Category','Status','Priority','Date', ...(hasRole('admin','manager') ? ['Action'] : [])].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={hasRole('admin','manager') ? 7 : 6} className="px-6 py-8 text-center text-gray-600">No tickets found</td></tr> :
              filtered.map((t, i) => (
                <tr key={i} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-6 py-4 text-sm font-bold text-purple-400">{t.ticket_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{t.employee}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{t.category}</td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('status', t.status)}`}>{t.status?.charAt(0).toUpperCase() + t.status?.slice(1)}</span></td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('priority', t.priority)}`}>{t.priority?.charAt(0).toUpperCase() + t.priority?.slice(1)}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-400">{t.date}</td>
                  {hasRole('admin','manager') && <td className="px-6 py-4 text-sm">
                    <select value={t.status} onChange={(e) => updateStatus(t.ticket_id, e.target.value)} className="px-2 py-1 rounded text-xs focus:outline-none" style={inputStyle}>
                      <option value="open" style={{background:'#14141e'}}>Open</option><option value="closed" style={{background:'#14141e'}}>Closed</option><option value="pending" style={{background:'#14141e'}}>Pending</option>
                    </select>
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-md animate-slideUp" data-testid="new-ticket-modal" style={modalBg}>
            <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}><h3 className="text-xl font-bold text-white">Create New Ticket</h3></div>
            <form onSubmit={create} className="p-6">
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">Employee Name</label><input type="text" value={newTicket.employee} onChange={(e) => setNewTicket({...newTicket, employee: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} required /></div>
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">Category</label><select value={newTicket.category} onChange={(e) => setNewTicket({...newTicket, category: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}><option style={{background:'#14141e'}}>System Issue</option><option style={{background:'#14141e'}}>Network Issue</option><option style={{background:'#14141e'}}>Accessories</option><option style={{background:'#14141e'}}>Other</option></select></div>
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">Priority</label><select value={newTicket.priority} onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}><option value="high" style={{background:'#14141e'}}>High</option><option value="medium" style={{background:'#14141e'}}>Medium</option><option value="low" style={{background:'#14141e'}}>Low</option></select></div>
              <div className="mb-6"><label className="block mb-2 text-gray-400 text-sm font-semibold">Description</label><textarea value={newTicket.description} onChange={(e) => setNewTicket({...newTicket, description: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} rows="3" required></textarea></div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-lg font-semibold text-gray-400" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default TicketsContent;
