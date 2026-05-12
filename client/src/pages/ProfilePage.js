import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';
import { FadeIn } from '../components/ui/Animations';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.updateProfile(form);
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50 py-10">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-lavender-400 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{user?.name}</h1>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${user?.role === 'admin' ? 'bg-lavender-100 text-lavender-700' : user?.role === 'pharmacy_owner' ? 'bg-mint-100 text-mint-700' : 'bg-primary-100 text-primary-700'}`}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <form onSubmit={handleSubmit} className="card shadow-card space-y-4">
            <h2 className="font-bold text-slate-800 text-lg">Edit Profile</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-10" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-10 bg-slate-50" value={user?.email} disabled />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-10" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }} className="btn-primary w-full flex items-center justify-center gap-2">
              <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
            </motion.button>
          </form>
        </FadeIn>
      </div>
    </div>
  );
}
