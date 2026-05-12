import { memo, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Building, FileText, Navigation } from 'lucide-react';
import { pharmacyAPI } from '../../api';
import { FadeIn } from '../../components/ui/Animations';
import toast from 'react-hot-toast';

const FormField = memo(function FormField({ label, icon: Icon, className = '', ...props }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        {Icon && <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />}
        <input className={`input ${Icon ? 'pl-10' : ''}`} {...props} />
      </div>
    </div>
  );
});

export default function PharmacyRegister() {
  const [form, setForm] = useState({
    name: '', address: '', city: '', state: '', pincode: '',
    phone: '', email: '', latitude: '', longitude: '', license_number: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const setField = useCallback((field, value) => {
    setForm((prev) => (prev[field] === value ? prev : { ...prev, [field]: value }));
  }, []);

  const handleChange = useCallback((field) => (e) => {
    setField(field, e.target.value);
  }, [setField]);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toString(),
          longitude: pos.coords.longitude.toString(),
        }));
      },
      () => toast.error('Could not get location')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await pharmacyAPI.create(form);
      toast.success('Pharmacy registered! Awaiting admin approval.');
      navigate('/pharmacy/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-mint-50 py-10">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Register Your Pharmacy</h1>
            <p className="text-slate-500">Fill in your pharmacy details. An admin will review and approve your registration.</p>
          </div>
        </FadeIn>
        <FadeIn delay={0.1}>
          <form onSubmit={handleSubmit} className="card shadow-card space-y-5">
            <FormField label="Pharmacy Name *" icon={Building} required placeholder="City Pharmacy" value={form.name} onChange={handleChange('name')} />
            <FormField label="Full Address *" icon={MapPin} required placeholder="123 Main Street" value={form.address} onChange={handleChange('address')} />
            <div className="grid grid-cols-3 gap-3">
              <FormField label="City *" required placeholder="Mumbai" value={form.city} onChange={handleChange('city')} />
              <FormField label="State" placeholder="Maharashtra" value={form.state} onChange={handleChange('state')} />
              <FormField label="Pincode" placeholder="400001" value={form.pincode} onChange={handleChange('pincode')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Phone" icon={Phone} type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange('phone')} />
              <FormField label="Email" icon={Mail} type="email" placeholder="pharmacy@example.com" value={form.email} onChange={handleChange('email')} />
            </div>
            <FormField label="License Number" icon={FileText} placeholder="PH/2024/12345" value={form.license_number} onChange={handleChange('license_number')} />

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Location Coordinates</label>
              <div className="flex gap-3">
                <input className="input flex-1" placeholder="Latitude" value={form.latitude} onChange={handleChange('latitude')} />
                <input className="input flex-1" placeholder="Longitude" value={form.longitude} onChange={handleChange('longitude')} />
                <button type="button" onClick={getLocation} className="btn-secondary flex items-center gap-2 text-sm whitespace-nowrap">
                  <Navigation size={14} /> Auto-detect
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1">Used for map-based discovery by users</p>
            </div>

            <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Register Pharmacy'}
            </motion.button>
          </form>
        </FadeIn>
      </div>
    </div>
  );
}
