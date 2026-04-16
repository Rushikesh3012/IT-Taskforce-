import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e0e0e0' };
const modalBg = { background: 'rgba(20,20,30,0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' };

const AssetManagementContent = () => {
  const { hasRole } = useAuth();
  const [assets, setAssets] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newAsset, setNewAsset] = useState({ employeeName: '', serialNumber: '', model: '', ram: '' });
  const [search, setSearch] = useState('');

  const fetch_ = useCallback(async () => {
    try { const { data } = await axios.get(`${API}/assets`, { withCredentials: true }); setAssets(data); } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { fetch_(); }, [fetch_]);

  const create = async (e) => { e.preventDefault(); try { await axios.post(`${API}/assets`, newAsset, { withCredentials: true }); setShowNew(false); setNewAsset({ employeeName: '', serialNumber: '', model: '', ram: '' }); fetch_(); } catch (e) { alert(e.response?.data?.detail || 'Failed'); } };
  const edit = async (e) => { e.preventDefault(); try { await axios.put(`${API}/assets/${editing.id}`, editing, { withCredentials: true }); setEditing(null); fetch_(); } catch (e) { alert(e.response?.data?.detail || 'Failed'); } };
  const del = async (id) => { if (!window.confirm('Delete this asset?')) return; try { await axios.delete(`${API}/assets/${id}`, { withCredentials: true }); fetch_(); } catch (e) { alert('Failed'); } };

  const filtered = assets.filter(a => a.employeeName?.toLowerCase().includes(search.toLowerCase()) || a.serialNumber?.toLowerCase().includes(search.toLowerCase()) || a.model?.toLowerCase().includes(search.toLowerCase()));
  const isAdmin = hasRole('admin');

  const exportCSV = async () => {
    try {
      const { data } = await axios.get(`${API}/assets/export`, { withCredentials: true });
      const blob = new Blob([data.csv_data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = data.filename; a.click();
      window.URL.revokeObjectURL(url);
    } catch { alert('Export failed'); }
  };

  return (
    <div data-testid="assets-content">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">TR Varday Systems - Asset Management</h2>
        {(hasRole('admin', 'manager')) && (
          <button onClick={exportCSV} data-testid="export-assets-btn"
            className="px-5 py-2 rounded-lg font-semibold text-sm text-white transition-all hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', boxShadow: '0 5px 20px rgba(34,197,94,0.3)' }}>
            Export CSV
          </button>
        )}
      </div>
      {!isAdmin && <div className="mb-4 p-3 rounded-lg text-blue-300 text-sm" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>View-only access. Contact admin to make changes.</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {[
          { label: 'Total Assets', val: assets.length, grad: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
          { label: 'Active Assets', val: assets.filter(a => a.status === 'Active').length, grad: 'linear-gradient(135deg, #22c55e, #16a34a)' },
          { label: 'Employees', val: new Set(assets.map(a => a.employeeName)).size, grad: 'linear-gradient(135deg, #3b82f6, #2563eb)' }
        ].map((s, i) => (
          <div key={i} className="p-5 rounded-2xl" style={{ background: s.grad, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
            <div className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">{s.label}</div>
            <div className="text-4xl font-bold text-white">{s.val}</div>
          </div>
        ))}
      </div>

      <div style={card} className="overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 className="text-lg font-bold text-white">Company Assets</h3>
          <div className="flex gap-3 w-full sm:w-auto">
            <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-4 py-2 rounded-lg text-sm focus:outline-none flex-1 sm:w-64" style={inputStyle} />
            {isAdmin && <button data-testid="add-asset-btn" onClick={() => setShowNew(true)} className="text-white px-5 py-2 rounded-lg font-semibold text-sm whitespace-nowrap" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>+ Add Asset</button>}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['ID','Employee','Serial Number','Model','RAM','Date','Status', ...(isAdmin ? ['Actions'] : [])].map(h => <th key={h} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={isAdmin ? 8 : 7} className="px-6 py-12 text-center text-gray-600">No assets found</td></tr> :
              filtered.map((a, i) => (
                <tr key={i} className="transition-colors" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td className="px-6 py-4 text-sm font-bold text-purple-400">#{a.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-300 font-medium">{a.employeeName}</td>
                  <td className="px-6 py-4 text-sm text-gray-400 font-mono">{a.serialNumber}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{a.model}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{a.ram}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{a.assignedDate}</td>
                  <td className="px-6 py-4 text-sm"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${a.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>{a.status}</span></td>
                  {isAdmin && <td className="px-6 py-4 text-sm"><div className="flex gap-2">
                    <button onClick={() => setEditing(a)} className="px-3 py-1 rounded-lg text-xs font-medium text-white" style={{ background: '#667eea' }}>Edit</button>
                    <button onClick={() => del(a.id)} className="px-3 py-1 rounded-lg text-xs font-medium text-white bg-red-600 hover:bg-red-500">Delete</button>
                  </div></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showNew && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-md animate-slideUp" style={modalBg}>
            <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}><h3 className="text-xl font-bold text-white">Add New Asset</h3></div>
            <form onSubmit={create} className="p-6">
              {[['Employee Name','employeeName','Enter name'],['Serial Number','serialNumber','e.g., LP-2024-005'],['Laptop Model','model','e.g., Dell Latitude 7420']].map(([l,k,p]) => (
                <div key={k} className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">{l}</label><input type="text" value={newAsset[k]} onChange={(e) => setNewAsset({...newAsset, [k]: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} required placeholder={p} /></div>
              ))}
              <div className="mb-6"><label className="block mb-2 text-gray-400 text-sm font-semibold">RAM</label><select value={newAsset.ram} onChange={(e) => setNewAsset({...newAsset, ram: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} required><option value="" style={{background:'#14141e'}}>Select RAM</option>{['8GB','16GB','32GB','64GB'].map(r => <option key={r} value={r} style={{background:'#14141e'}}>{r}</option>)}</select></div>
              <div className="flex gap-3"><button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 rounded-lg font-semibold text-gray-400" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button><button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Add Asset</button></div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-md animate-slideUp" style={modalBg}>
            <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}><h3 className="text-xl font-bold text-white">Edit Asset</h3></div>
            <form onSubmit={edit} className="p-6">
              {[['Employee Name','employeeName'],['Serial Number','serialNumber'],['Laptop Model','model']].map(([l,k]) => (
                <div key={k} className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">{l}</label><input type="text" value={editing[k]} onChange={(e) => setEditing({...editing, [k]: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle} required /></div>
              ))}
              <div className="mb-4"><label className="block mb-2 text-gray-400 text-sm font-semibold">RAM</label><select value={editing.ram} onChange={(e) => setEditing({...editing, ram: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}>{['8GB','16GB','32GB','64GB'].map(r => <option key={r} value={r} style={{background:'#14141e'}}>{r}</option>)}</select></div>
              <div className="mb-6"><label className="block mb-2 text-gray-400 text-sm font-semibold">Status</label><select value={editing.status} onChange={(e) => setEditing({...editing, status: e.target.value})} className="w-full px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}><option value="Active" style={{background:'#14141e'}}>Active</option><option value="Inactive" style={{background:'#14141e'}}>Inactive</option></select></div>
              <div className="flex gap-3"><button type="button" onClick={() => setEditing(null)} className="flex-1 px-4 py-2 rounded-lg font-semibold text-gray-400" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button><button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Update</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AssetManagementContent;
