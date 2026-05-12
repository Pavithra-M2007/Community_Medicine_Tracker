import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Zap, Shield, Clock, TrendingUp, ArrowRight, CheckCircle, Pill, Activity } from 'lucide-react';
import { FadeIn, StaggerList, StaggerItem } from '../components/ui/Animations';

const features = [
  { icon: Search, title: 'Instant Medicine Search', desc: 'Search any medicine by name or generic name across all registered pharmacies in seconds.', color: 'from-primary-400 to-primary-600', bg: 'bg-primary-50' },
  { icon: MapPin, title: 'Map-Based Discovery', desc: 'Find pharmacies near you on an interactive map. See distance, ratings, and availability at a glance.', color: 'from-mint-400 to-mint-600', bg: 'bg-mint-50' },
  { icon: Zap, title: 'Smart Availability Engine', desc: 'Our AI-powered system predicts stock levels using sales patterns — no manual updates needed.', color: 'from-lavender-400 to-lavender-600', bg: 'bg-lavender-50' },
  { icon: Shield, title: 'Crowdsourced Validation', desc: 'Real users confirm availability, improving prediction accuracy over time.', color: 'from-peach-400 to-peach-600', bg: 'bg-peach-50' },
  { icon: Clock, title: 'Real-Time Status', desc: 'Know if a medicine is Available, Low Stock, or Likely Out before you travel.', color: 'from-yellow-400 to-orange-500', bg: 'bg-yellow-50' },
  { icon: TrendingUp, title: 'Analytics Dashboard', desc: 'Pharmacy owners get insights on stock trends, user feedback, and inventory health.', color: 'from-rose-400 to-pink-600', bg: 'bg-rose-50' },
];

const stats = [
  { value: '500+', label: 'Pharmacies' },
  { value: '10K+', label: 'Medicines' },
  { value: '50K+', label: 'Users' },
  { value: '98%', label: 'Accuracy' },
];

const statusItems = [
  { status: 'Available', color: 'bg-mint-500', desc: 'In stock, ready to purchase' },
  { status: 'Low Stock', color: 'bg-yellow-400', desc: 'Limited units remaining' },
  { status: 'Likely Out', color: 'bg-orange-400', desc: 'Predicted to be out of stock' },
  { status: 'Data Outdated', color: 'bg-slate-400', desc: 'Inventory not updated recently' },
];

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-slate-50 via-primary-50 to-lavender-50">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-lavender-200/30 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-mint-100/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <FadeIn>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6">
                  <Activity size={14} />
                  Smart Healthcare Platform
                </div>
              </FadeIn>
              <FadeIn delay={0.1}>
                <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
                  Find Medicines
                  <span className="block text-gradient">Near You, Fast.</span>
                </h1>
              </FadeIn>
              <FadeIn delay={0.2}>
                <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-lg">
                  MedTrack uses intelligent stock prediction to show you real-time medicine availability at pharmacies near you — no more wasted trips.
                </p>
              </FadeIn>
              <FadeIn delay={0.3}>
                <div className="flex flex-wrap gap-4">
                  <Link to="/search" className="btn-primary flex items-center gap-2 text-base px-8 py-3">
                    <Search size={18} /> Search Medicines
                  </Link>
                  <Link to="/nearby" className="btn-secondary flex items-center gap-2 text-base px-8 py-3">
                    <MapPin size={18} /> Find Nearby
                  </Link>
                </div>
              </FadeIn>
              <FadeIn delay={0.4}>
                <div className="flex items-center gap-6 mt-8">
                  {['Free to use', 'No signup required to search', 'Real-time data'].map((t) => (
                    <div key={t} className="flex items-center gap-1.5 text-sm text-slate-600">
                      <CheckCircle size={14} className="text-mint-500" /> {t}
                    </div>
                  ))}
                </div>
              </FadeIn>
            </div>

            {/* Hero Card */}
            <FadeIn delay={0.2}>
              <div className="relative">
                <div className="card shadow-card border border-white/60 p-8 relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-lavender-500 flex items-center justify-center">
                      <Pill size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Paracetamol 500mg</p>
                      <p className="text-xs text-slate-500">Acetaminophen · Analgesic</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: 'City Pharmacy', dist: '0.3 km', status: 'Available', color: 'text-mint-600 bg-mint-50' },
                      { name: 'MedPlus Store', dist: '0.8 km', status: 'Low Stock', color: 'text-yellow-700 bg-yellow-50' },
                      { name: 'Apollo Pharmacy', dist: '1.2 km', status: 'Likely Out', color: 'text-orange-600 bg-orange-50' },
                    ].map((p) => (
                      <div key={p.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-slate-400" />
                          <div>
                            <p className="text-sm font-medium text-slate-700">{p.name}</p>
                            <p className="text-xs text-slate-400">{p.dist} away</p>
                          </div>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.color}`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-primary-50 border border-primary-100">
                    <p className="text-xs text-primary-700 flex items-center gap-1.5">
                      <Zap size={12} /> Smart prediction: 87% confidence based on sales patterns
                    </p>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 w-full h-full bg-gradient-to-br from-primary-200/40 to-lavender-200/40 rounded-2xl -z-10" />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-r from-primary-600 to-lavender-600 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <FadeIn key={s.label} delay={i * 0.1}>
                <div className="text-center text-white">
                  <p className="text-4xl font-extrabold mb-1">{s.value}</p>
                  <p className="text-primary-200 text-sm font-medium">{s.label}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-14">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything you need to find medicines</h2>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto">A complete platform built for patients, pharmacy owners, and healthcare administrators.</p>
            </div>
          </FadeIn>
          <StaggerList className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <StaggerItem key={f.title}>
                  <motion.div whileHover={{ y: -4 }} className="card hover:shadow-card transition-all duration-300 h-full">
                    <div className={`w-12 h-12 rounded-2xl ${f.bg} flex items-center justify-center mb-4`}>
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center`}>
                        <Icon size={16} className="text-white" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-slate-800 mb-2">{f.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerList>
        </div>
      </section>

      {/* Availability Status Guide */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-900 mb-3">Understanding Availability Status</h2>
              <p className="text-slate-500">Our smart system classifies medicine availability into 4 clear states.</p>
            </div>
          </FadeIn>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statusItems.map((s, i) => (
              <FadeIn key={s.status} delay={i * 0.1}>
                <div className="card text-center">
                  <div className={`w-4 h-4 rounded-full ${s.color} mx-auto mb-3`} />
                  <h4 className="font-semibold text-slate-800 mb-1">{s.status}</h4>
                  <p className="text-xs text-slate-500">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <FadeIn>
            <div className="card bg-gradient-to-br from-primary-500 to-lavender-600 text-white p-12 rounded-3xl">
              <h2 className="text-4xl font-bold mb-4">Ready to find medicines near you?</h2>
              <p className="text-primary-100 mb-8 text-lg">Join thousands of users who rely on MedTrack every day.</p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link to="/register" className="bg-white text-primary-600 font-semibold px-8 py-3 rounded-xl hover:bg-primary-50 transition-all flex items-center gap-2">
                  Get Started Free <ArrowRight size={18} />
                </Link>
                <Link to="/search" className="border border-white/40 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-all">
                  Search Medicines
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
