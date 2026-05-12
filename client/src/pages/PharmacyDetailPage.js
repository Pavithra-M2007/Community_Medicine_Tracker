import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Star, ArrowLeft, Package, Search, CheckCircle, XCircle, Zap } from 'lucide-react';
import { pharmacyAPI, feedbackAPI } from '../api';
import AvailabilityBadge from '../components/ui/AvailabilityBadge';
import { FadeIn } from '../components/ui/Animations';
import { PageLoader } from '../components/ui/LoadingSpinner';
import StarRating from '../components/ui/StarRating';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_ORDER = { available: 0, low_stock: 1, likely_out: 2, data_outdated: 3, out_of_stock: 4, expired: 5 };

export default function PharmacyDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [searchMed, setSearchMed] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [feedbackSent, setFeedbackSent] = useState({});

  useEffect(() => {
    pharmacyAPI.getById(id)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load pharmacy'))
      .finally(() => setLoading(false));
  }, [id]);

  const submitRating = async () => {
    if (!isAuthenticated) return toast.error('Please login to rate');
    if (!rating) return toast.error('Please select a rating');
    setSubmittingRating(true);
    try {
      await feedbackAPI.submitRating({ pharmacy_id: id, score: rating, review });
      toast.success('Rating submitted! Thank you.');
      setRating(0); setReview('');
    } catch { toast.error('Failed to submit rating'); }
    finally { setSubmittingRating(false); }
  };

  const submitFeedback = async (medicineId, wasAvailable) => {
    if (!isAuthenticated) return toast.error('Please login to submit feedback');
    try {
      await feedbackAPI.submit({ pharmacy_id: id, medicine_id: medicineId, was_available: wasAvailable });
      setFeedbackSent(prev => ({ ...prev, [medicineId]: wasAvailable ? 'yes' : 'no' }));
      toast.success('Feedback submitted!');
    } catch { toast.error('Failed to submit feedback'); }
  };

  if (loading) return <PageLoader />;
  if (!data) return <div className="text-center py-20 text-slate-500">Pharmacy not found</div>;

  const { pharmacy, inventory } = data;

  const filtered = inventory
    .filter(item => {
      const matchSearch = !searchMed || item.medicine_name?.toLowerCase().includes(searchMed.toLowerCase());
      const matchStatus = filterStatus === 'all' || item.availability?.status === filterStatus;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => (STATUS_ORDER[a.availability?.status] ?? 9) - (STATUS_ORDER[b.availability?.status] ?? 9));

  const availableCount = inventory.filter(i => i.availability?.status === 'available').length;
  const lowCount = inventory.filter(i => i.availability?.status === 'low_stock').length;
  const outCount = inventory.filter(i => ['out_of_stock', 'likely_out'].includes(i.availability?.status)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50/30 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <Link to="/nearby" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 mb-6 transition-colors">
            <ArrowLeft size={16} /> Back to Map
          </Link>
        </FadeIn>

        {/* Pharmacy Header */}
        <FadeIn delay={0.05}>
          <div className="bg-white rounded-3xl shadow-card p-6 mb-6 border border-slate-100">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-lavender-500 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-soft">
                  {pharmacy.name?.[0]}
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">{pharmacy.name}</h1>
                  <p className="text-slate-500 flex items-center gap-1.5 mt-1 text-sm">
                    <MapPin size={14} className="text-primary-400" /> {pharmacy.address}
                  </p>
                  {pharmacy.city && (
                    <p className="text-sm text-slate-400 mt-0.5">{pharmacy.city}, {pharmacy.state} {pharmacy.pincode}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    {pharmacy.phone && (
                      <a href={`tel:${pharmacy.phone}`} className="flex items-center gap-1.5 text-sm text-primary-600 hover:underline font-medium">
                        <Phone size={13} /> {pharmacy.phone}
                      </a>
                    )}
                    {pharmacy.email && (
                      <a href={`mailto:${pharmacy.email}`} className="flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
                        <Mail size={13} /> {pharmacy.email}
                      </a>
                    )}
                    {pharmacy.operating_hours?.open && (
                      <span className="flex items-center gap-1.5 text-sm text-slate-500">
                        <Clock size={13} /> {pharmacy.operating_hours.open} – {pharmacy.operating_hours.close}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {pharmacy.rating > 0 && (
                  <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1.5 rounded-xl border border-yellow-100">
                    <StarRating score={pharmacy.rating} size={14} />
                    <span className="text-sm font-bold text-yellow-700">{parseFloat(pharmacy.rating).toFixed(1)}</span>
                    <span className="text-xs text-yellow-600">({pharmacy.total_ratings})</span>
                  </div>
                )}
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${pharmacy.is_approved ? 'bg-mint-100 text-mint-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {pharmacy.is_approved ? '✓ Verified Pharmacy' : '⏳ Pending Verification'}
                </span>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-100">
              <div className="text-center p-3 rounded-xl bg-mint-50 border border-mint-100">
                <p className="text-2xl font-bold text-mint-600">{availableCount}</p>
                <p className="text-xs text-mint-600 font-medium mt-0.5">Available</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-yellow-50 border border-yellow-100">
                <p className="text-2xl font-bold text-yellow-600">{lowCount}</p>
                <p className="text-xs text-yellow-600 font-medium mt-0.5">Low Stock</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-red-50 border border-red-100">
                <p className="text-2xl font-bold text-red-500">{outCount}</p>
                <p className="text-xs text-red-500 font-medium mt-0.5">Out / Likely Out</p>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Smart Engine Banner */}
        <FadeIn delay={0.1}>
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-primary-50 to-lavender-50 border border-primary-100 mb-6">
            <div className="w-8 h-8 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
              <Zap size={15} className="text-primary-600" />
            </div>
            <p className="text-sm text-primary-700">
              <strong>Smart Availability Engine</strong> — Stock levels are predicted using sales patterns.
              Confidence score shows how reliable the estimate is.
            </p>
          </div>
        </FadeIn>

        {/* Inventory Section */}
        <FadeIn delay={0.15}>
          <div className="bg-white rounded-3xl shadow-card border border-slate-100 mb-6">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Package size={18} className="text-primary-500" />
                  Medicine Inventory
                  <span className="text-sm font-normal text-slate-400">({inventory.length} total)</span>
                </h2>
              </div>
              {/* Search + Filter */}
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-48">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text" className="input pl-9 py-2 text-sm"
                    placeholder="Search medicines..."
                    value={searchMed} onChange={e => setSearchMed(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { value: 'all', label: 'All', color: 'bg-slate-100 text-slate-700' },
                    { value: 'available', label: '✓ Available', color: 'bg-mint-100 text-mint-700' },
                    { value: 'low_stock', label: '⚠ Low', color: 'bg-yellow-100 text-yellow-700' },
                    { value: 'out_of_stock', label: '✗ Out', color: 'bg-red-100 text-red-600' },
                  ].map(f => (
                    <button key={f.value} onClick={() => setFilterStatus(f.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${filterStatus === f.value ? f.color + ' ring-2 ring-offset-1 ring-current' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-12">
                <Package size={40} className="text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No medicines match your filter</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {filtered.map(item => (
                  <div key={item.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-50 to-lavender-50 flex items-center justify-center flex-shrink-0 border border-slate-100">
                          <span className="text-lg">💊</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link to={`/medicines/${item.medicine_id}`} className="font-semibold text-slate-800 hover:text-primary-600 transition-colors text-sm">
                            {item.medicine_name}
                          </Link>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {item.category} · {item.dosage_form} · {item.strength}
                            {item.requires_prescription && <span className="ml-2 text-orange-500 font-medium">Rx</span>}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-2">
                            <AvailabilityBadge status={item.availability?.status} confidence={item.availability?.confidence} showConfidence />
                            {item.price && (
                              <span className="text-sm font-bold text-slate-700">₹{item.price}</span>
                            )}
                            {item.availability?.estimated != null && (
                              <span className="text-xs text-slate-500">~{item.availability.estimated} units est.</span>
                            )}
                            <span className="text-xs text-slate-400">
                              Updated {item.availability?.days_since_update ?? '?'}d ago
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Feedback buttons */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {feedbackSent[item.medicine_id] ? (
                          <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                            {feedbackSent[item.medicine_id] === 'yes' ? '👍 Thanks!' : '👎 Noted!'}
                          </span>
                        ) : (
                          <>
                            <span className="text-xs text-slate-400 hidden sm:block">In stock?</span>
                            <button onClick={() => submitFeedback(item.medicine_id, true)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-mint-50 text-mint-600 text-xs font-medium hover:bg-mint-100 transition-colors border border-mint-100">
                              <CheckCircle size={11} /> Yes
                            </button>
                            <button onClick={() => submitFeedback(item.medicine_id, false)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 text-red-500 text-xs font-medium hover:bg-red-100 transition-colors border border-red-100">
                              <XCircle size={11} /> No
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </FadeIn>

        {/* Rating Section */}
        {isAuthenticated && (
          <FadeIn delay={0.2}>
            <div className="bg-white rounded-3xl shadow-card border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Star size={18} className="text-yellow-500 fill-yellow-500" /> Rate this Pharmacy
              </h2>
              <div className="flex items-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map(s => (
                  <motion.button key={s} onClick={() => setRating(s)} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                    <Star size={32} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'} />
                  </motion.button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-sm text-slate-600 font-medium">
                    {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
                  </span>
                )}
              </div>
              <textarea
                className="input resize-none mb-3 text-sm"
                rows={3}
                placeholder="Share your experience (optional)..."
                value={review}
                onChange={e => setReview(e.target.value)}
              />
              <button onClick={submitRating} disabled={submittingRating} className="btn-primary text-sm flex items-center gap-2">
                <Star size={14} /> {submittingRating ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
