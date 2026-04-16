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
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [newTicket, setNewTicket] = useState({ employee: '', category: 'System Issue', priority: 'medium', description: '' });
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [search, setSearch] = useState('');

  const fetchTickets = useCallback(async () => {
    try { const { data } = await axios.get(`${API}/tickets`, { withCredentials: true }); setTickets(data); } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  const create = async (e) => {
    e.preventDefault();
    try { await axios.post(`${API}/tickets`, newTicket, { withCredentials: true }); setShowModal(false); setNewTicket({ employee: '', category: 'System Issue', priority: 'medium', description: '' }); fetchTickets(); } catch (e) { alert('Failed'); }
  };

  const updateStatus = async (ticketId, newStatus, comment = '') => {
    try {
      const body = { status: newStatus };
      if (comment) body.comment = comment;
      await axios.put(`${API}/tickets/${ticketId}`, body, { withCredentials: true });
      fetchTickets();
      if (selectedTicket?.ticket_id === ticketId) fetchComments(ticketId);
    } catch (e) { alert(e.response?.data?.detail || 'Failed'); }
  };

  const fetchComments = async (ticketId) => {
    try { const { data } = await axios.get(`${API}/tickets/${ticketId}/comments`, { withCredentials: true }); setComments(data || []); } catch { setComments([]); }
  };

  const addComment = async () => {
    if (!newComment.trim() || !selectedTicket) return;
    try {
      await axios.post(`${API}/tickets/${selectedTicket.ticket_id}/comments`, { text: newComment }, { withCredentials: true });
      setNewComment('');
      fetchComments(selectedTicket.ticket_id);
    } catch (e) { alert(e.response?.data?.detail || 'Failed'); }
  };

  const openTicketDetail = (ticket) => {
    setSelectedTicket(ticket);
    fetchComments(ticket.ticket_id);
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
      {user?.role === 'manager' && <div className="mb-4 p-3 rounded-lg text-purple-300 text-sm" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>Showing tickets from your team members.</div>}

      <div style={card} className="overflow-hidden">
        <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="text-lg font-bold text-white">All Tickets</h3>
            <button data-testid="new-ticket-btn" onClick={() => setShowModal(true)} className="text-white px-5 py-2 rounded-lg font-semibold text-sm transition-all hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>+ New Ticket</button>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            <select data-testid="filter-status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>
              {['All','Open','Closed','Pending'].map(o => <option key={o} style={{background:'#14141e'}}>{o}</option>)}
            </select>
            <select data-testid="filter-priority" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="px-3 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>
              {['All','High','Medium','Low'].map(o => <option key={o} style={{background:'#14141e'}}>{o}</option>)}
            </select>
            <input data-testid="filter-search" type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-3 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Ticket ID','Employee','Category','Status','Priority','Date', ...(hasRole('admin','manager') ? ['Action','Details'] : [])].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={hasRole('admin','manager') ? 8 : 6} className="px-6 py-8 text-center text-gray-600">No tickets found</td></tr> :
              filtered.map((t, i) => (
                <tr key={i} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-6 py-4 text-sm font-bold text-purple-400">{t.ticket_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{t.employee}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{t.category}</td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('status', t.status)}`}>{t.status?.charAt(0).toUpperCase() + t.status?.slice(1)}</span></td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('priority', t.priority)}`}>{t.priority?.charAt(0).toUpperCase() + t.priority?.slice(1)}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-400">{t.date}</td>
                  {hasRole('admin','manager') && <>
                    <td className="px-6 py-4 text-sm">
                      <select value={t.status} onChange={(e) => updateStatus(t.ticket_id, e.target.value)} className="px-2 py-1 rounded text-xs focus:outline-none" style={inputStyle}>
                        {['open','closed','pending'].map(s => <option key={s} value={s} style={{background:'#14141e'}}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button onClick={() => openTicketDetail(t)} className="px-3 py-1 rounded-lg text-xs font-medium text-white" style={{ background: '#667eea' }}>View</button>
                    </td>
                  </>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-md animate-slideUp" data-testid="new-ticket-modal" style={modalBg}>
            <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}><h3 className="text-xl font-bold text-white">Create New Ticket</h3></div>
            <form onSubmit={create} className="p-6">
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">Employee Name</label><input type="text" value={newTicket.employee} onChange={(e) => setNewTicket({...newTicket, employee: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} required /></div>
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">Category</label><select value={newTicket.category} onChange={(e) => setNewTicket({...newTicket, category: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>{['System Issue','Network Issue','Accessories','Other'].map(c => <option key={c} style={{background:'#14141e'}}>{c}</option>)}</select></div>
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">Priority</label><select value={newTicket.priority} onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>{[['high','High'],['medium','Medium'],['low','Low']].map(([v,l]) => <option key={v} value={v} style={{background:'#14141e'}}>{l}</option>)}</select></div>
              <div className="mb-6"><label className="block mb-2 text-gray-400 text-sm font-semibold">Description</label><textarea value={newTicket.description} onChange={(e) => setNewTicket({...newTicket, description: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} rows="3" required></textarea></div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-lg font-semibold text-gray-400" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Detail + Comments Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-2xl animate-slideUp max-h-[90vh] flex flex-col" style={modalBg}>
            <div className="p-6 flex justify-between items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <h3 className="text-xl font-bold text-white">{selectedTicket.ticket_id} - {selectedTicket.category}</h3>
                <p className="text-gray-500 text-sm mt-1">Created by {selectedTicket.created_by_name || selectedTicket.employee} on {selectedTicket.date}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('status', selectedTicket.status)}`}>
                {selectedTicket.status?.charAt(0).toUpperCase() + selectedTicket.status?.slice(1)}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Ticket Info */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-gray-500 text-xs uppercase">Employee</div>
                  <div className="text-gray-200 text-sm font-medium mt-1">{selectedTicket.employee}</div>
                </div>
                <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-gray-500 text-xs uppercase">Priority</div>
                  <div className="mt-1"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge('priority', selectedTicket.priority)}`}>{selectedTicket.priority?.charAt(0).toUpperCase() + selectedTicket.priority?.slice(1)}</span></div>
                </div>
              </div>

              <div className="p-3 rounded-lg mb-6" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-gray-500 text-xs uppercase mb-1">Description</div>
                <div className="text-gray-300 text-sm">{selectedTicket.description}</div>
              </div>

              {/* Quick Status Update with Comment */}
              {hasRole('admin', 'manager') && (
                <div className="p-4 rounded-lg mb-6" style={{ background: 'rgba(102,126,234,0.05)', border: '1px solid rgba(102,126,234,0.15)' }}>
                  <div className="text-gray-400 text-xs uppercase font-semibold mb-3">Update Status</div>
                  <div className="flex gap-2">
                    {['open', 'pending', 'closed'].map(s => (
                      <button key={s} onClick={() => {
                        if (s === 'closed') {
                          const comment = prompt('Add a closing comment (optional):');
                          updateStatus(selectedTicket.ticket_id, s, comment || '');
                          setSelectedTicket({...selectedTicket, status: s});
                        } else {
                          updateStatus(selectedTicket.ticket_id, s);
                          setSelectedTicket({...selectedTicket, status: s});
                        }
                      }}
                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${selectedTicket.status === s ? 'ring-2 ring-purple-400' : ''}`}
                        style={{ background: s === 'open' ? 'rgba(249,115,22,0.2)' : s === 'closed' ? 'rgba(34,197,94,0.2)' : 'rgba(59,130,246,0.2)', color: s === 'open' ? '#fb923c' : s === 'closed' ? '#4ade80' : '#60a5fa' }}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div>
                <h4 className="text-white font-bold text-sm mb-4 flex items-center gap-2">
                  <span>Comments</span>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-purple-500/20 text-purple-400">{comments.length}</span>
                </h4>

                {comments.length === 0 ? (
                  <div className="text-center py-6 text-gray-600 text-sm">No comments yet</div>
                ) : (
                  <div className="space-y-3 mb-4">
                    {comments.map((c, i) => (
                      <div key={i} className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #667eea' }}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-purple-400 text-xs font-semibold">{c.author} <span className="text-gray-600">({c.author_role})</span></span>
                          <span className="text-gray-600 text-xs">{new Date(c.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-gray-300 text-sm">{c.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment */}
                {hasRole('admin', 'manager') && (
                  <div className="flex gap-2 mt-4">
                    <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex-1 px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}
                      onKeyDown={(e) => e.key === 'Enter' && addComment()} />
                    <button onClick={addComment} className="px-5 py-2 rounded-lg text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Send</button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button onClick={() => { setSelectedTicket(null); setComments([]); setNewComment(''); }} className="w-full px-4 py-2 rounded-lg font-semibold text-gray-400 hover:text-white transition-all" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default TicketsContent;
