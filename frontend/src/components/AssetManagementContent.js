import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AssetManagementContent = () => {
  const { hasRole } = useAuth();
  const [assets, setAssets] = useState([]);
  const [showNewAssetModal, setShowNewAssetModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [newAsset, setNewAsset] = useState({ employeeName: '', serialNumber: '', model: '', ram: '' });
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAssets = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/assets`, { withCredentials: true });
      setAssets(data);
    } catch (err) {
      console.error('Failed to fetch assets', err);
    }
  }, []);

  useEffect(() => { fetchAssets(); }, [fetchAssets]);

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/assets`, newAsset, { withCredentials: true });
      setShowNewAssetModal(false);
      setNewAsset({ employeeName: '', serialNumber: '', model: '', ram: '' });
      fetchAssets();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create asset');
    }
  };

  const handleEditAsset = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/assets/${editingAsset.id}`, {
        employeeName: editingAsset.employeeName,
        serialNumber: editingAsset.serialNumber,
        model: editingAsset.model,
        ram: editingAsset.ram,
        status: editingAsset.status
      }, { withCredentials: true });
      setEditingAsset(null);
      fetchAssets();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update asset');
    }
  };

  const handleDeleteAsset = async (id) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) return;
    try {
      await axios.delete(`${API}/assets/${id}`, { withCredentials: true });
      fetchAssets();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete asset');
    }
  };

  const filteredAssets = assets.filter(a =>
    a.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.model?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = hasRole('admin');

  return (
    <div data-testid="assets-content">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">TR Varday Systems - Asset Management</h2>

      {!isAdmin && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
          You have view-only access to assets. Contact an admin to make changes.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-purple-700"></div>
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Total Assets</div>
          <div className="text-4xl font-bold text-gray-800 mb-2">{assets.length}</div>
          <div className="absolute top-6 right-6 text-4xl opacity-20">💻</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"></div>
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Active Assets</div>
          <div className="text-4xl font-bold text-gray-800 mb-2">{assets.filter(a => a.status === 'Active').length}</div>
          <div className="absolute top-6 right-6 text-4xl opacity-20">✓</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Employees</div>
          <div className="text-4xl font-bold text-gray-800 mb-2">{new Set(assets.map(a => a.employeeName)).size}</div>
          <div className="absolute top-6 right-6 text-4xl opacity-20">👥</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="text-lg font-bold text-gray-800">Company Assets</h3>
            <div className="flex gap-3 w-full sm:w-auto">
              <input type="text" placeholder="Search assets..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10 flex-1 sm:w-64" />
              {isAdmin && (
                <button data-testid="add-asset-btn" onClick={() => setShowNewAssetModal(true)} className="text-white px-5 py-2 rounded-lg font-semibold text-sm hover:-translate-y-0.5 hover:shadow-lg transition-all whitespace-nowrap" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  + Add Asset
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Employee Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Serial Number</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Model</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">RAM</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Assigned Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                {isAdmin && <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr><td colSpan={isAdmin ? 8 : 7} className="px-6 py-12 text-center text-gray-500">No assets found</td></tr>
              ) : (
                filteredAssets.map((asset, i) => (
                  <tr key={i} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-bold text-purple-600">#{asset.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 font-medium">{asset.employeeName}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 font-mono">{asset.serialNumber}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{asset.model}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{asset.ram}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{asset.assignedDate}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${asset.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                        {asset.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-2">
                          <button onClick={() => setEditingAsset(asset)} className="text-white px-3 py-1 rounded-lg text-xs font-medium" style={{ background: '#667eea' }}>Edit</button>
                          <button onClick={() => handleDeleteAsset(asset.id)} className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-red-600">Delete</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewAssetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-slideUp">
            <div className="p-6 border-b border-gray-200"><h3 className="text-xl font-bold text-gray-800">Add New Asset</h3></div>
            <form onSubmit={handleCreateAsset} className="p-6">
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">Employee Name</label><input type="text" value={newAsset.employeeName} onChange={(e) => setNewAsset({...newAsset, employeeName: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none" required placeholder="Enter employee name" /></div>
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">Serial Number</label><input type="text" value={newAsset.serialNumber} onChange={(e) => setNewAsset({...newAsset, serialNumber: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none" required placeholder="e.g., LP-2024-005" /></div>
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">Laptop Model</label><input type="text" value={newAsset.model} onChange={(e) => setNewAsset({...newAsset, model: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none" required placeholder="e.g., Dell Latitude 7420" /></div>
              <div className="mb-6"><label className="block mb-2 font-semibold text-gray-800 text-sm">RAM</label><select value={newAsset.ram} onChange={(e) => setNewAsset({...newAsset, ram: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm" required><option value="">Select RAM</option><option value="8GB">8GB</option><option value="16GB">16GB</option><option value="32GB">32GB</option><option value="64GB">64GB</option></select></div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowNewAssetModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold hover:shadow-lg" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>Add Asset</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingAsset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-slideUp">
            <div className="p-6 border-b border-gray-200"><h3 className="text-xl font-bold text-gray-800">Edit Asset</h3></div>
            <form onSubmit={handleEditAsset} className="p-6">
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">Employee Name</label><input type="text" value={editingAsset.employeeName} onChange={(e) => setEditingAsset({...editingAsset, employeeName: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm" required /></div>
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">Serial Number</label><input type="text" value={editingAsset.serialNumber} onChange={(e) => setEditingAsset({...editingAsset, serialNumber: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm" required /></div>
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">Laptop Model</label><input type="text" value={editingAsset.model} onChange={(e) => setEditingAsset({...editingAsset, model: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm" required /></div>
              <div className="mb-4"><label className="block mb-2 font-semibold text-gray-800 text-sm">RAM</label><select value={editingAsset.ram} onChange={(e) => setEditingAsset({...editingAsset, ram: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm"><option value="8GB">8GB</option><option value="16GB">16GB</option><option value="32GB">32GB</option><option value="64GB">64GB</option></select></div>
              <div className="mb-6"><label className="block mb-2 font-semibold text-gray-800 text-sm">Status</label><select value={editingAsset.status} onChange={(e) => setEditingAsset({...editingAsset, status: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm"><option value="Active">Active</option><option value="Inactive">Inactive</option></select></div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setEditingAsset(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 text-white rounded-lg font-semibold hover:shadow-lg" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>Update Asset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetManagementContent;
