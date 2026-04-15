import { useState } from 'react';

const TicketsContent = () => {
  const [tickets, setTickets] = useState([
    { id: 'TKT-001', employee: 'Rushikesh Pawar', category: 'System Issue', status: 'open', priority: 'high', date: '15 Apr 2026', description: 'Computer not starting' },
    { id: 'TKT-002', employee: 'John Doe', category: 'Network Issue', status: 'closed', priority: 'medium', date: '14 Apr 2026', description: 'WiFi connection problem' },
    { id: 'TKT-003', employee: 'Jane Smith', category: 'Accessories', status: 'pending', priority: 'low', date: '13 Apr 2026', description: 'Need new keyboard' },
    { id: 'TKT-004', employee: 'Mike Johnson', category: 'System Issue', status: 'open', priority: 'high', date: '12 Apr 2026', description: 'Software installation required' },
    { id: 'TKT-005', employee: 'Sarah Williams', category: 'Network Issue', status: 'pending', priority: 'medium', date: '11 Apr 2026', description: 'VPN not connecting' },
    { id: 'TKT-006', employee: 'David Brown', category: 'Other', status: 'closed', priority: 'low', date: '10 Apr 2026', description: 'General inquiry' },
  ]);

  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [newTicket, setNewTicket] = useState({
    employee: '',
    category: 'System Issue',
    priority: 'medium',
    description: ''
  });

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

  const handleCreateTicket = (e) => {
    e.preventDefault();
    const ticket = {
      id: `TKT-${String(tickets.length + 1).padStart(3, '0')}`,
      employee: newTicket.employee,
      category: newTicket.category,
      status: 'open',
      priority: newTicket.priority,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      description: newTicket.description
    };
    setTickets([ticket, ...tickets]);
    setShowNewTicketModal(false);
    setNewTicket({ employee: '', category: 'System Issue', priority: 'medium', description: '' });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Tickets Management</h2>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-800">All Tickets</h3>
            <button
              onClick={() => setShowNewTicketModal(true)}
              className="text-white px-5 py-2 rounded-lg font-semibold text-sm hover:-translate-y-0.5 hover:shadow-lg transition-all"
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
            >
              + New Ticket
            </button>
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
              {tickets.map((ticket, index) => (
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
                    <button className="text-white px-3 py-2 rounded-lg text-xs font-medium" style={{ background: '#667eea' }}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Ticket Modal */}
      {showNewTicketModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-slideUp">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">Create New Ticket</h3>
            </div>
            
            <form onSubmit={handleCreateTicket} className="p-6">
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Employee Name</label>
                <input
                  type="text"
                  value={newTicket.employee}
                  onChange={(e) => setNewTicket({...newTicket, employee: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Category</label>
                <select
                  value={newTicket.category}
                  onChange={(e) => setNewTicket({...newTicket, category: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                >
                  <option>System Issue</option>
                  <option>Network Issue</option>
                  <option>Accessories</option>
                  <option>Other</option>
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Priority</label>
                <select
                  value={newTicket.priority}
                  onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Description</label>
                <textarea
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  rows="3"
                  required
                ></textarea>
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketsContent;
