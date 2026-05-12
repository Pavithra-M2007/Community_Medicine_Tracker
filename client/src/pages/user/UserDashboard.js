import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, User, ArrowRight, Pill, Activity, TrendingUp, ChevronRight, Zap, Shield, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { medicineAPI, pharmacyAPI } from '../../api';
import { FadeIn, StaggerList, StaggerItem } from '../../components/ui/Animations';

const quickActions = [
  { to: '/search', icon: Search, label: 'Search Medicines', desc: 'Find any medicine instantly', color: 'from-primary-400 to-primary-600', bg: 'bg-primary-50', badge: null },
  { to: '/nearby', icon: MapPin, label: 'Nearby Pharmacies', desc: 'Live map with real pharmacies', color: 'from-mint-400 to-mint-600', bg: 'bg-mint-50', badge: 'Live' },
  { to: '/profile', icon: User, label: 'My Profile', desc: 'Manage your account', color: 'from-lavender-400 to-lavender-600', bg: 'bg-lavender-50', badge: null },
];

const categories = [
  { name: 'Analgesic', icon: '💊', color: 'bg-red-50 text-red-600 border-red-100' },
  { name: 'Antibiotic', icon: '🦠', color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { name: 'Antihistamine', icon: '🌿', color: 'bg-green-50 text-green-600 border-green-100' },
  { name: 'PPI', icon: '🫁', color: 'bg-orange-50 text-orange-600 border-orange-100' },
  { name: 'Statin', icon: '❤️', color: 'bg-pink-50 text-pink-600 border-pink-100' },
  { name: 'Antidiabetic', icon: '🩸', color: 'bg-purple-50 text-purple-600 border-purple-100' },
  { name: 'Supplement', icon: '⚡', color: 'bg-yellow-50 text-yellow-600 border-yellow-100' },
  { name: 'NSAID', icon: '🔥', color: 'bg-rose-50 text-rose-600 border-rose-100' },
];

const popularMeds = [
  'Paracetamol 500mg', 'Amoxicillin 500mg', 'Cetirizine 10mg',
  'Omeprazole 20mg', 'Metformin 500mg', 'Ibuprofen 400mg',
  'Vitamin D3 1000IU', 'Azithromycin 500mg', 'Atorvastatin 10mg',
  'Pantoprazole 40mg', 'Losartan 50mg', 'Amlodipine 5mg',
];

function StatBadge({ icon: Icon, value, label, color, bg }) {
  return (
    <div className={`flex items-center gap-3 p-4 rounded-2xl ${bg} border border-white/60`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} bg-white/60`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="text-xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [recentMeds, setRecentMeds] = useState([]);
  const [stats, setStats] = useState({ medicines: 0, pharmacies: 0 });
  const [loadingMeds, setLoadingMeds] = useState(true);

  useEffect(() => {
    // Load some medicines to display
    medicineAPI.search({ q: '', limit: 6 }).then(r => {
      setRecentMeds(r.data.medicines || []);
    }).catch(() => {}).finally(() => setLoadingMeds(false));

    // Load stats
    Promise.all([
      medicineAPI.search({ q: '', limit: 1 }),
      pharmacyAPI.getAll({ approved: 'true', limit: 1 }),
    ]).then(([mRes, pRes]) => {
      setStats({ medicines: 65, pharmacies: pRes.data.total || 15 });
    }).catch(() => {});
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-lavender-50/30 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Hero Welcome */}
        <FadeIn>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-500 via-primary-600 to-lavender-600 text-white mb-8 p-8">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />

            <div className="relative flex items-center justify-between flex-wrap gap-6">
              <div>
                <p className="text-primary-200 text-sm font-medium mb-1">{greeting} 👋</p>
                <h1 className="text-3xl font-extrabold mb-2">{user?.name}</h1>
                <p className="text-primary-200 text-sm">{user?.email}</p>
                <div className="flex items-center gap-3 mt-4">
                  <Link to="/search" className="bg-white text-primary-600 font-semibold px-5 py-2 rounded-xl text-sm hover:bg-primary-50 transition-all flex items-center gap-2 shadow-soft">
                    <Search size={15} /> Search Medicine
                  </Link>
                  <Link to="/nearby" className="bg-white/20 text-white font-semibold px-5 py-2 rounded-xl text-sm hover:bg-white/30 transition-all flex items-center gap-2 border border-white/30">
                    <MapPin size={15} /> Find Nearby
                  </Link>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-4xl font-extrabold border-2 border-white/30">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <span className="text-xs text-primary-200 font-medium capitalize">{user?.role?.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Stats Row */}
        <FadeIn delay={0.1}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <StatBadge icon={Pill} value={stats.medicines + '+'} label="Medicines" color="text-primary-500" bg="bg-primary-50" />
            <StatBadge icon={MapPin} value={stats.pharmacies} label="Pharmacies" color="text-mint-500" bg="bg-mint-50" />
            <StatBadge icon={Zap} value="Smart" label="AI Predictions" color="text-lavender-500" bg="bg-lavender-50" />
            <StatBadge icon={Shield} value="Free" label="Always Free" color="text-peach-500" bg="bg-peach-50" />
          </div>
        </FadeIn>

        {/* Quick Actions */}
        <FadeIn delay={0.15}>
          <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
        </FadeIn>
        <StaggerList className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {quickActions.map(({ to, icon: Icon, label, desc, color, bg, badge }) => (
            <StaggerItem key={to}>
              <Link to={to}>
                <motion.div whileHover={{ y: -5 }} className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-card transition-all duration-200 cursor-pointer h-full border border-slate-100">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center`}>
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                        <Icon size={16} className="text-white" />
                      </div>
                    </div>
                    {badge && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-mint-100 text-mint-700 font-semibold animate-pulse">{badge}</span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">{label}</h3>
                  <p className="text-sm text-slate-500 mb-3">{desc}</p>
                  <div className="flex items-center gap-1 text-primary-600 text-sm font-semibold">
                    Open <ArrowRight size={14} />
                  </div>
                </motion.div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerList>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Browse by Category */}
          <div className="lg:col-span-2">
            <FadeIn delay={0.2}>
              <div className="bg-white rounded-2xl p-6 shadow-soft border border-slate-100">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary-50 flex items-center justify-center">
                      <Filter size={14} className="text-primary-500" />
                    </div>
                    Browse by Category
                  </h3>
                  <Link to="/search" className="text-xs text-primary-600 font-medium hover:underline">View all →</Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {categories.map(cat => (
                    <Link key={cat.name} to={`/search?category=${cat.name}`}>
                      <motion.div whileHover={{ scale: 1.04 }} className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center cursor-pointer transition-all hover:shadow-soft ${cat.color}`}>
                        <span className="text-2xl">{cat.icon}</span>
                        <span className="text-xs font-semibold">{cat.name}</span>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>

          {/* How it works */}
          <FadeIn delay={0.25}>
            <div className="bg-white rounded-2xl p-6 shadow-soft border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-mint-50 flex items-center justify-center">
                  <Activity size={14} className="text-mint-500" />
                </div>
                How it works
              </h3>
              <div className="space-y-4">
                {[
                  { step: 1, text: 'Search any medicine by name or generic name', color: 'bg-primary-500' },
                  { step: 2, text: 'See real-time availability at nearby pharmacies', color: 'bg-mint-500' },
                  { step: 3, text: 'Smart AI predicts stock using sales patterns', color: 'bg-lavender-500' },
                  { step: 4, text: 'Confirm availability with Yes/No feedback', color: 'bg-peach-500' },
                ].map(({ step, text, color }) => (
                  <div key={step} className="flex items-start gap-3">
                    <span className={`w-6 h-6 rounded-full ${color} text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5`}>{step}</span>
                    <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Featured Medicines */}
        <FadeIn delay={0.3}>
          <div className="bg-white rounded-2xl p-6 shadow-soft border border-slate-100 mb-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-lavender-50 flex items-center justify-center">
                  <Pill size={14} className="text-lavender-500" />
                </div>
                Featured Medicines
              </h3>
              <Link to="/search" className="text-xs text-primary-600 font-medium hover:underline flex items-center gap-1">
                View all 65+ <ArrowRight size={12} />
              </Link>
            </div>
            {loadingMeds ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recentMeds.map(med => (
                  <Link key={med.id} to={`/medicines/${med.id}`}>
                    <motion.div whileHover={{ x: 3 }} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 border border-slate-100 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-lavender-100 flex items-center justify-center flex-shrink-0">
                        <Pill size={16} className="text-primary-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{med.name}</p>
                        <p className="text-xs text-slate-400 truncate">{med.category} · {med.dosage_form}</p>
                      </div>
                      <ChevronRight size={14} className="text-slate-300 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </FadeIn>

        {/* Popular Searches */}
        <FadeIn delay={0.35}>
          <div className="bg-white rounded-2xl p-6 shadow-soft border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-peach-50 flex items-center justify-center">
                <TrendingUp size={14} className="text-peach-500" />
              </div>
              Popular Searches
            </h3>
            <div className="flex flex-wrap gap-2">
              {popularMeds.map(med => (
                <Link key={med} to={`/search?q=${encodeURIComponent(med)}`}>
                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium hover:bg-primary-100 hover:text-primary-700 transition-colors cursor-pointer border border-transparent hover:border-primary-200"
                  >
                    <Pill size={10} /> {med}
                  </motion.span>
                </Link>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
