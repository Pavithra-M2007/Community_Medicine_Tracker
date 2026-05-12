import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Plus, Upload, AlertTriangle, CheckCircle, XCircle, RefreshCw, Building2, Zap, BarChart3, Search, Edit3, Trash2, Pill } from 'lucide-react';
import { inventoryAPI, medicineAPI } from '../../api';
import AvailabilityBadge from '../../components/ui/AvailabilityBadge';
import { FadeIn } from '../../components/ui/Animations';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

function StatCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <motion.div whileHover={{ y: -3 }} className="bg-white rounded-2xl p-5 shadow-soft border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center`}>
          <Icon size={20} className={color} />
        </div>
        {sub && <span className="text-xs text-mint-600 bg-mint-50 px-2 py-0.5 rounded-full font-medium">{sub}</span>}
      </div>
      <p className="text-2xl font-extrabold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{label}</p>
    </motion.div>
  );
}

function AddMedicineModal({ onClose, onAdd, editItem = null }) {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    medicine_id: editItem?.medicine_id || '',
    medicine_name: editItem?.medicine_name || '',
    category: editItem?.category || '',
    initial_stock: editItem?.initial_stock?.toString() || '',
    avg_daily_sales: editItem?.avg_daily_sales?.toString() || '1',
    price: editItem?.price?.toString() || '',
    expiry_date: editItem?.expiry_date ? new Date(editItem.expiry_date).toISOString().split('T')[0] : '',
    unit: editItem?.unit || 'units',
    notes: editItem?.notes || '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    medicineAPI.search({ q: search, limit: 50 }).then(r => setMedicines(r.data.medicines || [])).catch(() => {});
  }, [search]);

  const onPickMedicine = (value) => {
    const selected = medicines.find((m) => m.id === value);
    setForm((prev) => ({
      ...prev,
      medicine_id: value,
      medicine_name: selected?.name || prev.medicine_name,
      category: selected?.category || prev.category,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editItem) {
        await inventoryAPI.update(editItem.medicine_id, form);
        toast.success('Medicine updated successfully');
      } else {
        await inventoryAPI.upsert(form);
        toast.success('Medicine added to inventory!');
      }
      onAdd(); onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save medicine');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-card w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800">{editItem ? 'Update Medicine Inventory' : 'Add Medicine to Inventory'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1"><XCircle size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editItem && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Search Existing Medicine</label>
              <div className="relative mb-2">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9 text-sm" placeholder="Type to search..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <select className="input text-sm" value={form.medicine_id} onChange={e => onPickMedicine(e.target.value)}>
                <option value="">Select from catalog (optional)</option>
                {medicines.map(m => <option key={m.id} value={m.id}>{m.name} — {m.category}</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Medicine Name *</label>
              <input required className="input text-sm" placeholder="Paracetamol 500mg" value={form.medicine_name} onChange={e => setForm({ ...form, medicine_name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
              <input required className="input text-sm" placeholder="Analgesic" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Initial Stock *</label>
              <input type="number" required min="0" className="input text-sm" placeholder="100" value={form.initial_stock} onChange={e => setForm({ ...form, initial_stock: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Avg Daily Sales *</label>
              <input type="number" required min="0" step="0.1" className="input text-sm" placeholder="5" value={form.avg_daily_sales} onChange={e => setForm({ ...form, avg_daily_sales: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
            <textarea className="input text-sm min-h-[72px]" placeholder="Optional notes..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Price (₹)</label>
              <input type="number" min="0" step="0.01" className="input text-sm" placeholder="50.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Expiry Date</label>
              <input type="date" className="input text-sm" value={form.expiry_date} onChange={e => setForm({ ...form, expiry_date: e.target.value })} />
            </div>
          </div>
          <div className="p-3 rounded-xl bg-primary-50 border border-primary-100 text-xs text-primary-700">
            <strong>Tip:</strong> Avg Daily Sales helps our smart engine predict when stock will run out.
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 text-sm">
              {loading ? 'Saving...' : editItem ? 'Update Medicine' : 'Add to Inventory'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function PharmacyDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [markingOut, setMarkingOut] = useState({});
  const [deleting, setDeleting] = useState({});
  const [searchInv, setSearchInv] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const loadData = async () => {
    try {
      const [dashRes, invRes] = await Promise.all([inventoryAPI.getDashboard(), inventoryAPI.getAll()]);
      setDashboard(dashRes.data);
      setInventory(invRes.data);
    } catch (err) {
      if (err.response?.status === 404) { setDashboard(null); setInventory([]); }
      else toast.error('Failed to load dashboard');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleMarkOut = async (medicineId) => {
    setMarkingOut(prev => ({ ...prev, [medicineId]: true }));
    try {
      await inventoryAPI.markOutOfStock(medicineId);
      toast.success('Marked as out of stock');
      loadData();
    } catch { toast.error('Failed to update'); }
    finally { setMarkingOut(prev => ({ ...prev, [medicineId]: false })); }
  };

  const handleMarkAvailable = async (medicineId) => {
    setMarkingOut(prev => ({ ...prev, [medicineId]: true }));
    try {
      await inventoryAPI.setAvailability(medicineId, true);
      toast.success('Marked as available');
      loadData();
    } catch {
      toast.error('Failed to update');
    } finally {
      setMarkingOut(prev => ({ ...prev, [medicineId]: false }));
    }
  };

  const handleDelete = async (medicineId) => {
    if (!window.confirm('Delete this medicine from inventory?')) return;
    setDeleting(prev => ({ ...prev, [medicineId]: true }));
    try {
      await inventoryAPI.delete(medicineId);
      toast.success('Medicine deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    } finally {
      setDeleting(prev => ({ ...prev, [medicineId]: false }));
    }
  };

  const handleCSVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await inventoryAPI.bulkUpload(formData);
      toast.success(`Uploaded ${res.data.inserted} medicines`);
      if (res.data.errors?.length) toast.error(`${res.data.errors.length} errors`);
      loadData();
    } catch { toast.error('Upload failed'); }
    e.target.value = '';
  };

  if (loading) return <PageLoader />;

  if (!dashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-mint-50 flex items-center justify-center">
        <FadeIn>
          <div className="bg-white rounded-3xl shadow-card text-center p-12 max-w-md border border-slate-100">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-mint-400 to-primary-500 flex items-center justify-center mx-auto mb-5 shadow-soft">
              <Building2 size={32} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Register Your Pharmacy</h2>
            <p className="text-slate-500 mb-6 text-sm leading-relaxed">You haven't registered a pharmacy yet. Register to start managing inventory and reach patients near you.</p>
            <Link to="/pharmacy/register" className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Register Pharmacy
            </Link>
          </div>
        </FadeIn>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const availableItems = inventory.filter(i => i.availability?.status === 'available');
  const lowItems = inventory.filter(i => i.availability?.status === 'low_stock');
  const outItems = inventory.filter(i => ['out_of_stock', 'likely_out', 'data_outdated'].includes(i.availability?.status));
  const recentlyUpdated = [...inventory].sort((a, b) => new Date(b.last_manual_update) - new Date(a.last_manual_update)).slice(0, 5);

  const tabItems = {
    all: inventory,
    available: availableItems,
    low: lowItems,
    out: outItems,
  };

  const filtered = (tabItems[activeTab] || inventory).filter(item =>
    !searchInv || item.medicine_name?.toLowerCase().includes(searchInv.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-mint-50/30 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <FadeIn>
          <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-mint-400 to-primary-500 flex items-center justify-center text-white text-xl font-bold shadow-soft">
                  {dashboard?.pharmacy?.name?.[0]}
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">{dashboard?.pharmacy?.name}</h1>
                  <p className="text-slate-500 text-sm">{dashboard?.pharmacy?.address}</p>
                </div>
              </div>
              {!dashboard?.pharmacy?.is_approved && (
                <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold">
                  <AlertTriangle size={12} /> Pending Admin Approval
                </span>
              )}
            </div>
            <div className="flex gap-3 flex-wrap">
              <label className="btn-secondary flex items-center gap-2 cursor-pointer text-sm">
                <Upload size={15} /> Bulk CSV
                <input type="file" accept=".csv" className="hidden" onChange={handleCSVUpload} />
              </label>
              <button onClick={loadData} className="btn-secondary flex items-center gap-2 text-sm">
                <RefreshCw size={14} /> Refresh
              </button>
              <button onClick={() => { setEditingItem(null); setShowAddModal(true); }} className="btn-primary flex items-center gap-2 text-sm">
                <Plus size={15} /> Add Medicine
              </button>
            </div>
          </div>
        </FadeIn>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon={Package} label="Total Medicines" value={stats.total_medicines} color="text-primary-500" bg="bg-primary-50" />
            <StatCard icon={CheckCircle} label="Available" value={availableItems.length} sub="In Stock" color="text-mint-500" bg="bg-mint-50" />
            <StatCard icon={AlertTriangle} label="Low Stock" value={stats.low_stock_count ?? lowItems.length} color="text-orange-500" bg="bg-orange-50" />
            <StatCard icon={XCircle} label="Likely Out" value={stats.likely_out_count ?? outItems.length} sub={`${stats.outdated_count ?? 0} outdated`} color="text-red-500" bg="bg-red-50" />
          </div>
        )}
        {recentlyUpdated.length > 0 && (
          <FadeIn delay={0.05}>
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-soft border border-slate-100 p-4 mb-6">
              <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <Pill size={15} className="text-primary-500" />
                Recently Updated Inventory
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
                {recentlyUpdated.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-700 truncate">{item.medicine_name}</p>
                    <p className="text-[11px] text-slate-500 mt-1">{new Date(item.last_manual_update).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        )}

        {/* Smart Engine Summary */}
        <FadeIn delay={0.1}>
          <div className="bg-gradient-to-r from-primary-500 to-lavender-600 rounded-2xl p-5 mb-6 text-white flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Zap size={22} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-lg">Smart Availability Engine Active</p>
              <p className="text-primary-200 text-sm mt-0.5">
                Estimated stock = Initial Stock − (Days Since Update × Avg Daily Sales).
                Update your stock regularly for higher confidence scores.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Inventory */}
        <FadeIn delay={0.15}>
          <div className="bg-white rounded-3xl shadow-card border border-slate-100">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 size={18} className="text-primary-500" /> Inventory Management
                </h2>
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className="input pl-9 py-2 text-sm w-56" placeholder="Search medicines..." value={searchInv} onChange={e => setSearchInv(e.target.value)} />
                </div>
              </div>
              {/* Tabs */}
              <div className="flex gap-2 flex-wrap">
                {[
                  { key: 'all', label: `All (${inventory.length})`, color: 'bg-slate-800 text-white' },
                  { key: 'available', label: `✓ Available (${availableItems.length})`, color: 'bg-mint-500 text-white' },
                  { key: 'low', label: `⚠ Low (${lowItems.length})`, color: 'bg-yellow-500 text-white' },
                  { key: 'out', label: `✗ Out/Likely (${outItems.length})`, color: 'bg-red-500 text-white' },
                ].map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${activeTab === tab.key ? tab.color : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16">
                <Package size={44} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 mb-4">No medicines found</p>
                <button onClick={() => { setEditingItem(null); setShowAddModal(true); }} className="btn-primary text-sm">Add First Medicine</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {['Medicine', 'Category', 'Status', 'Est. Stock', 'Daily Sales', 'Price', 'Updated', 'Action'].map(h => (
                        <th key={h} className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filtered.map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors group">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-800 group-hover:text-primary-600 transition-colors">{item.medicine_name}</p>
                          <p className="text-xs text-slate-400">{item.dosage_form} · {item.strength}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">{item.category || '—'}</span>
                        </td>
                        <td className="py-3 px-4">
                          <AvailabilityBadge status={item.availability?.status} confidence={item.availability?.confidence} showConfidence />
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-700">
                          {item.availability?.estimated ?? '—'}
                          <span className="text-xs text-slate-400 font-normal ml-1">units</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{item.avg_daily_sales}/day</td>
                        <td className="py-3 px-4 font-semibold text-slate-700">{item.price ? `₹${item.price}` : '—'}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs font-medium ${item.availability?.days_since_update > 20 ? 'text-orange-500' : 'text-slate-500'}`}>
                            {item.availability?.days_since_update ?? '?'}d ago
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {!item.manually_marked_out ? (
                              <button onClick={() => handleMarkOut(item.medicine_id)} disabled={markingOut[item.medicine_id]}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 text-red-500 text-xs font-semibold hover:bg-red-100 transition-colors border border-red-100 whitespace-nowrap">
                                <XCircle size={11} /> Out
                              </button>
                            ) : (
                              <button onClick={() => handleMarkAvailable(item.medicine_id)} disabled={markingOut[item.medicine_id]}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-mint-50 text-mint-600 text-xs font-semibold hover:bg-mint-100 transition-colors border border-mint-100 whitespace-nowrap">
                                <CheckCircle size={11} /> Available
                              </button>
                            )}
                            <button onClick={() => { setEditingItem(item); setShowAddModal(true); }} className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200">
                              <Edit3 size={11} /> Edit
                            </button>
                            <button onClick={() => handleDelete(item.medicine_id)} disabled={deleting[item.medicine_id]} className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 border border-rose-100">
                              <Trash2 size={11} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-3xl">
              <p className="text-xs text-slate-500">
                <strong>CSV Format:</strong> medicine_name, stock, avg_daily_sales, price &nbsp;·&nbsp;
                Example: <code className="bg-white px-1.5 py-0.5 rounded text-slate-700 border border-slate-200">Paracetamol 500mg,100,5,15.00</code>
              </p>
            </div>
          </div>
        </FadeIn>
      </div>

      {showAddModal && <AddMedicineModal onClose={() => { setShowAddModal(false); setEditingItem(null); }} onAdd={loadData} editItem={editingItem} />}
    </div>
  );
}
