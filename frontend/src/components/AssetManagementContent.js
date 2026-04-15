import { useState, useEffect } from 'react';

const AssetManagementContent = () => {
  const [assets, setAssets] = useState([]);
  const [showNewAssetModal, setShowNewAssetModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [newAsset, setNewAsset] = useState({
    employeeName: '',
    serialNumber: '',
    model: '',
    ram: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Load assets from localStorage on component mount
  useEffect(() => {
    const savedAssets = localStorage.getItem('companyAssets');
    if (savedAssets) {
      setAssets(JSON.parse(savedAssets));
    } else {
      // Initial sample data
      const sampleAssets = [
        { id: 1, employeeName: 'Rushikesh Pawar', serialNumber: 'LP-2024-001', model: 'Dell Latitude 7420', ram: '16GB', assignedDate: '10 Jan 2024', status: 'Active' },
        { id: 2, employeeName: 'John Doe', serialNumber: 'LP-2024-002', model: 'HP EliteBook 840', ram: '32GB', assignedDate: '15 Jan 2024', status: 'Active' },
        { id: 3, employeeName: 'Jane Smith', serialNumber: 'LP-2024-003', model: 'Lenovo ThinkPad X1', ram: '16GB', assignedDate: '20 Jan 2024', status: 'Active' },
        { id: 4, employeeName: 'Mike Johnson', serialNumber: 'LP-2024-004', model: 'MacBook Pro 14"', ram: '32GB', assignedDate: '25 Jan 2024', status: 'Active' },
      ];
      setAssets(sampleAssets);
      localStorage.setItem('companyAssets', JSON.stringify(sampleAssets));
    }
  }, []);

  // Save assets to localStorage whenever they change
  useEffect(() => {
    if (assets.length > 0) {
      localStorage.setItem('companyAssets', JSON.stringify(assets));
    }
  }, [assets]);

  const handleCreateAsset = (e) => {
    e.preventDefault();
    const asset = {
      id: assets.length > 0 ? Math.max(...assets.map(a => a.id)) + 1 : 1,
      employeeName: newAsset.employeeName,
      serialNumber: newAsset.serialNumber,
      model: newAsset.model,
      ram: newAsset.ram,
      assignedDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Active'
    };
    setAssets([asset, ...assets]);
    setShowNewAssetModal(false);
    setNewAsset({ employeeName: '', serialNumber: '', model: '', ram: '' });
  };

  const handleEditAsset = (e) => {
    e.preventDefault();
    const updatedAssets = assets.map(asset => 
      asset.id === editingAsset.id ? { ...editingAsset } : asset
    );
    setAssets(updatedAssets);
    setEditingAsset(null);
  };

  const handleDeleteAsset = (id) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      const updatedAssets = assets.filter(asset => asset.id !== id);
      setAssets(updatedAssets);
      localStorage.setItem('companyAssets', JSON.stringify(updatedAssets));
    }
  };

  const filteredAssets = assets.filter(asset => 
    asset.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadgeClass = (status) => {
    return status === 'Active' 
      ? 'bg-green-100 text-green-600' 
      : 'bg-gray-100 text-gray-600';
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">TR Varday Systems - Asset Management</h2>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-purple-700"></div>
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Total Assets</div>
          <div className="text-4xl font-bold text-gray-800 mb-2">{assets.length}</div>
          <div className="text-xs font-semibold text-gray-500">Laptops registered</div>
          <div className="absolute top-6 right-6 text-4xl opacity-20">💻</div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"></div>
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Active Assets</div>
          <div className="text-4xl font-bold text-gray-800 mb-2">{assets.filter(a => a.status === 'Active').length}</div>
          <div className="text-xs font-semibold text-green-600">Currently in use</div>
          <div className="absolute top-6 right-6 text-4xl opacity-20">✓</div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>
          <div className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Employees</div>
          <div className="text-4xl font-bold text-gray-800 mb-2">{new Set(assets.map(a => a.employeeName)).size}</div>
          <div className="text-xs font-semibold text-gray-500">With assigned assets</div>
          <div className="absolute top-6 right-6 text-4xl opacity-20">👥</div>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 className="text-lg font-bold text-gray-800">Company Assets</h3>
            <div className="flex gap-3 w-full sm:w-auto">
              <input 
                type="text" 
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10 flex-1 sm:w-64"
              />
              <button
                onClick={() => setShowNewAssetModal(true)}
                className="text-white px-5 py-2 rounded-lg font-semibold text-sm hover:-translate-y-0.5 hover:shadow-lg transition-all whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              >
                + Add Asset
              </button>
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
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                    <div className="text-4xl mb-2">📦</div>
                    <div>No assets found. Add your first asset to get started.</div>
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset, index) => (
                  <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-bold text-purple-600">#{asset.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 font-medium">{asset.employeeName}</td>
                    <td className="px-6 py-4 text-sm text-gray-800 font-mono">{asset.serialNumber}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{asset.model}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{asset.ram}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{asset.assignedDate}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(asset.status)}`}>
                        {asset.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setEditingAsset(asset)}
                          className="text-white px-3 py-1 rounded-lg text-xs font-medium hover:opacity-90" 
                          style={{ background: '#667eea' }}
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteAsset(asset.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-medium hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Asset Modal */}
      {showNewAssetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-slideUp">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">Add New Asset</h3>
            </div>
            
            <form onSubmit={handleCreateAsset} className="p-6">
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Employee Name</label>
                <input
                  type="text"
                  value={newAsset.employeeName}
                  onChange={(e) => setNewAsset({...newAsset, employeeName: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                  placeholder="Enter employee name"
                />
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Serial Number</label>
                <input
                  type="text"
                  value={newAsset.serialNumber}
                  onChange={(e) => setNewAsset({...newAsset, serialNumber: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                  placeholder="e.g., LP-2024-005"
                />
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Laptop Model</label>
                <input
                  type="text"
                  value={newAsset.model}
                  onChange={(e) => setNewAsset({...newAsset, model: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                  placeholder="e.g., Dell Latitude 7420"
                />
              </div>
              
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">RAM</label>
                <select
                  value={newAsset.ram}
                  onChange={(e) => setNewAsset({...newAsset, ram: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                >
                  <option value="">Select RAM</option>
                  <option value="8GB">8GB</option>
                  <option value="16GB">16GB</option>
                  <option value="32GB">32GB</option>
                  <option value="64GB">64GB</option>
                </select>
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewAssetModal(false);
                    setNewAsset({ employeeName: '', serialNumber: '', model: '', ram: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  Add Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Asset Modal */}
      {editingAsset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-slideUp">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">Edit Asset</h3>
            </div>
            
            <form onSubmit={handleEditAsset} className="p-6">
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Employee Name</label>
                <input
                  type="text"
                  value={editingAsset.employeeName}
                  onChange={(e) => setEditingAsset({...editingAsset, employeeName: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Serial Number</label>
                <input
                  type="text"
                  value={editingAsset.serialNumber}
                  onChange={(e) => setEditingAsset({...editingAsset, serialNumber: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Laptop Model</label>
                <input
                  type="text"
                  value={editingAsset.model}
                  onChange={(e) => setEditingAsset({...editingAsset, model: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">RAM</label>
                <select
                  value={editingAsset.ram}
                  onChange={(e) => setEditingAsset({...editingAsset, ram: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                >
                  <option value="8GB">8GB</option>
                  <option value="16GB">16GB</option>
                  <option value="32GB">32GB</option>
                  <option value="64GB">64GB</option>
                </select>
              </div>
              
              <div className="mb-6">
                <label className="block mb-2 font-semibold text-gray-800 text-sm">Status</label>
                <select
                  value={editingAsset.status}
                  onChange={(e) => setEditingAsset({...editingAsset, status: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-500/10"
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingAsset(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                >
                  Update Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetManagementContent;