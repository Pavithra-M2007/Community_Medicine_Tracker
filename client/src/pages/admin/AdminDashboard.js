import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Building2, Pill, MessageSquare, CheckCircle, XCircle, Clock, AlertTriangle, RefreshCw, Plus } from 'lucide-react';
import { adminAPI, pharmacyAPI } from '../../api';
import { FadeIn, StaggerList, StaggerItem } from '../../components/ui/Animations';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

function StatCard({ icon: Icon, label, value, color, bg, sub }) {
  return (
    <div className="card">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center flex-shrink-0`}>
          <Icon size={20} className={color} />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-sm text-slate-500">{label}</p>
          {sub && <p className="text-xs text-orange-500 font-medium mt-0.5">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

function AddMedicineModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', generic_name: '', manufacturer: '', category: '', dosage_form: 'Tablet', strength: '', requires_prescription: false });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminAPI.addMedicine(form);
      toast.success('Medicine added to database!');
      onAdd();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl shadow-card w-full max-w-lg p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-5">Add New Medicine</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Medicine Name *</label>
              <input required className="input" placeholder="Paracetamol 500mg" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Generic Name</label>
              <input className="input" placeholder="Acetaminophen" value={form.generic_name} onChange={e => setForm({ ...form, generic_name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Manufacturer</label>
              <input className="input" placeholder="Generic Pharma" value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
              <input className="input" placeholder="Analgesic" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Dosage Form</label>
              <select className="input" value={form.dosage_form} onChange={e => setForm({ ...form, dosage_form: e.target.value })}>
                {['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Drops', 'Softgel', 'Powder'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Strength</label>
              <input className="input" placeholder="500mg" value={form.strength} onChange={e => setForm({ ...form, strength: e.target.value })} />
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <input type="checkbox" id="rx" checked={form.requires_prescription} onChange={e => setForm({ ...form, requires_prescription: e.target.checked })} className="w-4 h-4 rounded" />
              <label htmlFor="rx" className="text-sm text-slate-700">Requires Prescription</label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Adding...' : 'Add Medicine'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [outdated, setOutdated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddMed, setShowAddMed] = useState(false);

  const loadData = async () => {
    try {
      const [statsRes, phRes, outdatedRes] = await Promise.all([
        adminAPI.getStats(),
        pharmacyAPI.getAll({ approved: 'false', limit: 50 }),
        adminAPI.getOutdated(),
      ]);
      setStats(statsRes.data.stats);
      setUsers(statsRes.data.recent_users);
      setPharmacies(phRes.data.pharmacies || []);
      setOutdated(outdatedRes.data || []);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleApprove = async (id, approved) => {
    try {
      await adminAPI.approvePharmacy(id, { approved });
      toast.success(approved ? 'Pharmacy approved!' : 'Pharmacy rejected');
      loadData();
    } catch {
      toast.error('Action failed');
    }
  };

  const handleToggleUser = async (id, is_active) => {
    try {
      await adminAPI.manageUser(id, { is_active });
      toast.success(is_active ? 'User activated' : 'User deactivated');
      loadData();
    } catch {
      toast.error('Action failed');
    }
  };

  if (loading) return <PageLoader />;

  const tabs = ['overview', 'pharmacies', 'users', 'outdated'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-lavender-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
              <p className="text-slate-500 mt-1">Manage the MedTrack platform</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowAddMed(true)} className="btn-primary flex items-center gap-2 text-sm">
                <Plus size={16} /> Add Medicine
              </button>
              <button onClick={loadData} className="btn-secondary flex items-center gap-2 text-sm">
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
          </div>
        </FadeIn>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard icon={Users} label="Total Users" value={stats.total_users} color="text-primary-500" bg="bg-primary-50" />
            <StatCard icon={Building2} label="Pharmacies" value={stats.total_pharmacies} color="text-mint-500" bg="bg-mint-50" />
            <StatCard icon={Pill} label="Medicines" value={stats.total_medicines} color="text-lavender-500" bg="bg-lavender-50" />
            <StatCard icon={MessageSquare} label="Feedback" value={stats.total_feedback} color="text-peach-500" bg="bg-peach-50" />
            <StatCard icon={Clock} label="Pending" value={stats.pending_approvals} color="text-orange-500" bg="bg-orange-50" sub={stats.pending_approvals > 0 ? 'Needs review' : ''} />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize whitespace-nowrap transition-all ${activeTab === tab ? 'bg-primary-500 text-white shadow-soft' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
            >
              {tab === 'outdated' ? 'Outdated Inventory' : tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <FadeIn>
            <div className="card shadow-card">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Recent Users</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Name', 'Email', 'Role', 'Status', 'Joined'].map(h => (
                        <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-medium text-slate-800">{u.name}</td>
                        <td className="py-3 px-3 text-slate-500">{u.email}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-lavender-100 text-lavender-700' : u.role === 'pharmacy_owner' ? 'bg-mint-100 text-mint-700' : 'bg-primary-100 text-primary-700'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active ? 'bg-mint-100 text-mint-700' : 'bg-red-100 text-red-600'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Pharmacies Tab */}
        {activeTab === 'pharmacies' && (
          <FadeIn>
            <div className="card shadow-card">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Pending Pharmacy Approvals ({pharmacies.length})</h2>
              {pharmacies.length === 0 ? (
                <div className="text-center py-10">
                  <CheckCircle size={40} className="text-mint-400 mx-auto mb-3" />
                  <p className="text-slate-500">All pharmacies are approved!</p>
                </div>
              ) : (
                <StaggerList className="space-y-3">
                  {pharmacies.map(ph => (
                    <StaggerItem key={ph.id}>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <div>
                          <p className="font-semibold text-slate-800">{ph.name}</p>
                          <p className="text-sm text-slate-500">{ph.address}, {ph.city}</p>
                          <p className="text-xs text-slate-400 mt-0.5">Owner: {ph.owner_name} · License: {ph.license_number || 'N/A'}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(ph.id, true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-mint-50 text-mint-600 text-sm font-medium hover:bg-mint-100 transition-colors">
                            <CheckCircle size={14} /> Approve
                          </button>
                          <button onClick={() => handleApprove(ph.id, false)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-500 text-sm font-medium hover:bg-red-100 transition-colors">
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerList>
              )}
            </div>
          </FadeIn>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <FadeIn>
            <div className="card shadow-card">
              <h2 className="text-lg font-bold text-slate-800 mb-4">User Management</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Name', 'Email', 'Role', 'Status', 'Action'].map(h => (
                        <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-medium text-slate-800">{u.name}</td>
                        <td className="py-3 px-3 text-slate-500">{u.email}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-lavender-100 text-lavender-700' : 'bg-primary-100 text-primary-700'}`}>{u.role}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active ? 'bg-mint-100 text-mint-700' : 'bg-red-100 text-red-600'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleToggleUser(u.id, !u.is_active)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${u.is_active ? 'bg-red-50 text-red-500 hover:bg-red-100' : 'bg-mint-50 text-mint-600 hover:bg-mint-100'}`}
                            >
                              {u.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeIn>
        )}

        {/* Outdated Tab */}
        {activeTab === 'outdated' && (
          <FadeIn>
            <div className="card shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={18} className="text-orange-500" />
                <h2 className="text-lg font-bold text-slate-800">Outdated Inventory ({outdated.length})</h2>
              </div>
              {outdated.length === 0 ? (
                <div className="text-center py-10">
                  <CheckCircle size={40} className="text-mint-400 mx-auto mb-3" />
                  <p className="text-slate-500">All inventory data is up to date!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100">
                        {['Pharmacy', 'Medicine', 'Last Updated', 'Days Stale'].map(h => (
                          <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {outdated.map(item => {
                        const days = Math.floor((Date.now() - new Date(item.last_manual_update)) / (1000 * 60 * 60 * 24));
                        return (
                          <tr key={item.id} className="hover:bg-slate-50">
                            <td className="py-3 px-3 font-medium text-slate-800">{item.pharmacy_name}</td>
                            <td className="py-3 px-3 text-slate-600">{item.medicine_name}</td>
                            <td className="py-3 px-3 text-slate-500 text-xs">{new Date(item.last_manual_update).toLocaleDateString()}</td>
                            <td className="py-3 px-3">
                              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-600">{days} days</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </FadeIn>
        )}
      </div>

      {showAddMed && <AddMedicineModal onClose={() => setShowAddMed(false)} onAdd={loadData} />}
    </div>
  );
}
