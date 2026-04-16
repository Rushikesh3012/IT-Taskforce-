import { useState, useEffect } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const card = { background: '#14141e', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px' };
const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#e0e0e0' };

const SettingsContent = () => {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    axios.get(`${API}/settings`, { withCredentials: true }).then(r => setSettings(r.data)).catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      await axios.put(`${API}/settings`, {
        company_name: settings.company_name,
        notification_email: settings.notification_email,
        ticket_categories: settings.ticket_categories,
        auto_assign: settings.auto_assign
      }, { withCredentials: true });
      setMsg('Settings saved successfully!');
    } catch (e) { setMsg('Failed to save settings.'); }
    finally { setSaving(false); setTimeout(() => setMsg(''), 3000); }
  };

  const addCategory = () => {
    if (newCategory.trim() && !settings.ticket_categories.includes(newCategory.trim())) {
      setSettings({ ...settings, ticket_categories: [...settings.ticket_categories, newCategory.trim()] });
      setNewCategory('');
    }
  };

  const removeCategory = (cat) => {
    setSettings({ ...settings, ticket_categories: settings.ticket_categories.filter(c => c !== cat) });
  };

  if (!settings) return <div className="text-gray-500 text-center py-20">Loading settings...</div>;

  return (
    <div data-testid="settings-content">
      <h2 className="text-2xl font-bold text-white mb-8">System Settings</h2>
      {msg && <div className={`mb-6 p-4 rounded-lg text-sm ${msg.includes('success') ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6" style={card}>
          <h3 className="text-lg font-bold text-white mb-6">General Settings</h3>
          <div className="mb-5">
            <label className="block mb-2 text-gray-400 text-sm font-semibold">Company Name</label>
            <input type="text" value={settings.company_name || ''} onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg text-sm focus:outline-none" style={inputStyle} />
          </div>
          <div className="mb-5">
            <label className="block mb-2 text-gray-400 text-sm font-semibold">Admin Notification Email</label>
            <input type="email" value={settings.notification_email || ''} onChange={(e) => setSettings({ ...settings, notification_email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg text-sm focus:outline-none" style={inputStyle} />
          </div>
          <div className="flex items-center gap-3 mb-5">
            <input type="checkbox" checked={settings.auto_assign || false} onChange={(e) => setSettings({ ...settings, auto_assign: e.target.checked })}
              className="w-4 h-4 rounded accent-purple-500" />
            <label className="text-gray-300 text-sm">Auto-assign tickets to available agents</label>
          </div>
        </div>

        <div className="p-6" style={card}>
          <h3 className="text-lg font-bold text-white mb-6">Ticket Categories</h3>
          <div className="flex gap-2 mb-4">
            <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category..."
              className="flex-1 px-4 py-2 rounded-lg text-sm focus:outline-none" style={inputStyle}
              onKeyDown={(e) => e.key === 'Enter' && addCategory()} />
            <button onClick={addCategory} className="px-4 py-2 rounded-lg text-white text-sm font-semibold" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.ticket_categories?.map((cat, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-300" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <span>{cat}</span>
                <button onClick={() => removeCategory(cat)} className="text-red-400 hover:text-red-300 text-xs font-bold">✕</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={handleSave} disabled={saving}
          className="px-8 py-3 rounded-lg text-white font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', boxShadow: '0 5px 20px rgba(102,126,234,0.3)' }}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};
export default SettingsContent;
