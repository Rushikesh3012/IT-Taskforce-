import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e0e0e0' };
const modalBg = { background: 'rgba(20,20,30,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' };

const UserManagement = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', password: '', name: '', role: 'employee' });
  const [error, setError] = useState('');

  const fetch_ = useCallback(async () => {
    try { const { data } = await axios.get(`${API}/users`, { withCredentials: true }); setUsers(data); } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { fetch_(); }, [fetch_]);

  const addUser = async (e) => {
    e.preventDefault(); setError('');
    try { await axios.post(`${API}/auth/register`, newUser, { withCredentials: true }); setShowAdd(false); setNewUser({ email: '', password: '', name: '', role: 'employee' }); fetch_(); }
    catch (e) { const d = e.response?.data?.detail; setError(typeof d === 'string' ? d : 'Failed'); }
  };

  const changeRole = async (id, role) => { try { await axios.put(`${API}/users/${id}/role`, { role }, { withCredentials: true }); fetch_(); } catch (e) { alert(e.response?.data?.detail || 'Failed'); } };
  const deleteUser = async (id) => { if (!window.confirm('Delete user?')) return; try { await axios.delete(`${API}/users/${id}`, { withCredentials: true }); fetch_(); } catch (e) { alert(e.response?.data?.detail || 'Failed'); } };

  const roleBadge = { admin: 'bg-red-500/20 text-red-400', manager: 'bg-blue-500/20 text-blue-400', employee: 'bg-green-500/20 text-green-400' };

  return (
    <div data-testid="user-management">
      <h2 className="text-2xl font-bold text-white mb-8">User Management</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {[
          { label: 'Total Users', val: users.length, grad: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
          { label: 'Admins', val: users.filter(u => u.role === 'admin').length, grad: 'linear-gradient(135deg, #ef4444, #dc2626)' },
          { label: 'Managers', val: users.filter(u => u.role === 'manager').length, grad: 'linear-gradient(135deg, #3b82f6, #2563eb)' }
        ].map((s, i) => (
          <div key={i} className="p-5 rounded-2xl" style={{ background: s.grad, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
            <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">{s.label}</div>
            <div className="text-4xl font-bold text-white">{s.val}</div>
          </div>
        ))}
      </div>

      <div style={card} className="overflow-hidden">
        <div className="p-6 flex justify-between items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-lg font-bold text-white">All Users</h3>
          <button data-testid="add-user-btn" onClick={() => setShowAdd(true)} className="text-white px-5 py-2 rounded-lg font-semibold text-sm" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>+ Add User</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Name','Email','Role','Change Role','Actions'].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-200">{u.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{u.email}</td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${roleBadge[u.role] || ''}`}>{u.role}</span></td>
                  <td className="px-6 py-4 text-sm">{u.id !== me?.id ? <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)} className="px-2 py-1 rounded text-xs focus:outline-none" style={inputStyle}><option value="admin" style={{background:'#14141e'}}>Admin</option><option value="manager" style={{background:'#14141e'}}>Manager</option><option value="employee" style={{background:'#14141e'}}>Employee</option></select> : <span className="text-xs text-gray-600">Current user</span>}</td>
                  <td className="px-6 py-4 text-sm">{u.id !== me?.id ? <button onClick={() => deleteUser(u.id)} className="bg-red-600 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-red-500">Delete</button> : <span className="text-xs text-gray-600">-</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-md animate-slideUp" data-testid="add-user-modal" style={modalBg}>
            <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}><h3 className="text-xl font-bold text-white">Add New User</h3></div>
            <form onSubmit={addUser} className="p-6">
              {error && <div className="mb-4 p-3 rounded-lg text-red-400 text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>{error}</div>}
              {[['Name','name','text'],['Email','email','email'],['Password','password','password']].map(([l,k,t]) => (
                <div key={k} className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">{l}</label><input type={t} value={newUser[k]} onChange={(e) => setNewUser({...newUser, [k]: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} required /></div>
              ))}
              <div className="mb-6"><label className="block mb-2 text-gray-400 text-sm font-semibold">Role</label><select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}><option value="employee" style={{background:'#14141e'}}>Employee</option><option value="manager" style={{background:'#14141e'}}>Manager</option><option value="admin" style={{background:'#14141e'}}>Admin</option></select></div>
              <div className="flex gap-3"><button type="button" onClick={() => { setShowAdd(false); setError(''); }} className="flex-1 px-4 py-2 rounded-lg font-semibold text-gray-400" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button><button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Add User</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default UserManagement;
