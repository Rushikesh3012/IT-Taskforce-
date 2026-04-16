import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TicketsContent = () => {
  const { user, hasRole } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [newTicket, setNewTicket] = useState({ employee: '', category: 'System Issue', priority: 'medium', description: '' });
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTickets = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/tickets`, { withCredentials: true });
      setTickets(data);
    } catch (err) {
      console.error('Failed to fetch tickets', err);
    }
  }, []);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/tickets`, newTicket, { withCredentials: true });
      setShowNewTicketModal(false);
      setNewTicket({ employee: '', category: 'System Issue', priority: 'medium', description: '' });
      fetchTickets();
    } catch (err) {
      alert('Failed to create ticket');
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await axios.put(`${API}/tickets/${ticketId}`, { status: newStatus }, { withCredentials: true });
      fetchTickets();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update ticket');
    }
  };

  const filteredTickets = tickets.filter(t => {
    if (filterStatus !== 'All' && t.status !== filterStatus.toLowerCase()) return false;
    if (filterPriority !== 'All' && t.priority !== filterPriority.toLowerCase()) return false;
    if (searchTerm && !t.employee.toLowerCase().includes(searchTerm.toLowerCase()) && !t.ticket_id.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getBadgeClass = (type, value) => {
    const badges = {
      status: { open: 'bg-orange-100 text-orange-600', closed: 'bg-green-100 text-green-600', pending: 'bg-blue-100 text-blue-600' },
      priority: { high: 'bg-red-100 text-red-600', medium: 'bg-yellow-100 text-yellow-600', low: 'bg-green-100 text-green-600' }
    };
    return badges[type]?.[value] || '';
  };

  return (
    <div data-testid="tickets-content">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Tickets Management</h2>
      
      {user?.role === 'employee' && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
          You can only view and create your own tickets.
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="text-lg font-bold text-gray-800">All Tickets</h3>
            <button
              data-testid="new-ticket-btn"
              onClick={() => setShowNewTicketModal(true)}
              className="text-white px-5 py-2 rounded-lg font-semibold text-sm hover:-translate-y-0.5 hover:shadow-lg transition-all"
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
            >
              + New Ticket
            </button>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            <div className="flex items-center gap-2">
              <label className="font-semibold text-gray-800 text-sm">Status:</label>
              <select data-testid="filter-status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                <option>All</option><option>Open</option><option>Closed</option><option>Pending</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="font-semibold text-gray-800 text-sm">Priority:</label>
              <select data-testid="filter-priority" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                <option>All</option><option>High</option><option>Medium</option><option>Low</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="font-semibold text-gray-800 text-sm">Search:</label>
              <input data-testid="filter-search" type="text" placeholder="Search tickets..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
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
                {hasRole('admin', 'manager') && (
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredTickets.length === 0 ? (
                <tr><td colSpan={hasRole('admin', 'manager') ? 7 : 6} className="px-6 py-8 text-center text-gray-500">No tickets found</td></tr>
              ) : (
                filteredTickets.map((ticket, i) => (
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
                    {hasRole('admin', 'manager') && (
                      <td className="px-6 py-4 text-sm">
                        <select
                          value={ticket.status}
                          onChange={(e) => handleStatusChange(ticket.ticket_id, e.target.value)}
                          className="px-2 py-1 border border-gray-200 rounded text-xs"
                        >
                          <option value="open">Open</option>
                          <option value="closed">Closed</option>
                          <option value="pending">Pending</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewTicketModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-slideUp" data-testid="new-ticket-modal">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">Create New Ticket</h3>
            </div>
            <form onSubmit={handleCreateTicket} className="p-6">
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Employee Name</label>
                <input type="text" value={newTicket.employee} onChange={(e) => setNewTicket({...newTicket, employee: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10" required />
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Category</label>
                <select value={newTicket.category} onChange={(e) => setNewTicket({...newTicket, category: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm">
                  <option>System Issue</option><option>Network Issue</option><option>Accessories</option><option>Other</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Priority</label>
                <select value={newTicket.priority} onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm">
                  <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Description</label>
                <textarea value={newTicket.description} onChange={(e) => setNewTicket({...newTicket, description: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm" rows="3" required></textarea>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowNewTicketModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold hover:shadow-lg transition-all" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>Create Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketsContent;
