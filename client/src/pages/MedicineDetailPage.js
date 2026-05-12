import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Pill, MapPin, ThumbsUp, ThumbsDown, ArrowLeft, AlertCircle, Zap } from 'lucide-react';
import { medicineAPI, feedbackAPI } from '../api';
import AvailabilityBadge from '../components/ui/AvailabilityBadge';
import { FadeIn, StaggerList, StaggerItem } from '../components/ui/Animations';
import { PageLoader } from '../components/ui/LoadingSpinner';
import StarRating from '../components/ui/StarRating';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function MedicineDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedbackLoading, setFeedbackLoading] = useState({});

  useEffect(() => {
    medicineAPI.getById(id)
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load medicine'))
      .finally(() => setLoading(false));
  }, [id]);

  const submitFeedback = async (pharmacyId, wasAvailable) => {
    if (!isAuthenticated) return toast.error('Please login to submit feedback');
    setFeedbackLoading(prev => ({ ...prev, [pharmacyId]: true }));
    try {
      await feedbackAPI.submit({ pharmacy_id: pharmacyId, medicine_id: id, was_available: wasAvailable });
      toast.success('Feedback submitted! Thank you.');
    } catch {
      toast.error('Failed to submit feedback');
    } finally {
      setFeedbackLoading(prev => ({ ...prev, [pharmacyId]: false }));
    }
  };

  if (loading) return <PageLoader />;
  if (!data) return <div className="text-center py-20 text-slate-500">Medicine not found</div>;

  const { medicine, pharmacies } = data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <Link to="/search" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 mb-6 transition-colors">
            <ArrowLeft size={16} /> Back to Search
          </Link>
        </FadeIn>

        {/* Medicine Info Card */}
        <FadeIn delay={0.1}>
          <div className="card shadow-card mb-6">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-lavender-100 flex items-center justify-center flex-shrink-0">
                <Pill size={28} className="text-primary-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">{medicine.name}</h1>
                    <p className="text-slate-500 mt-0.5">{medicine.generic_name}</p>
                  </div>
                  {medicine.requires_prescription && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-orange-600 text-xs font-semibold border border-orange-100">
                      <AlertCircle size={12} /> Prescription Required
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 mt-4">
                  {[
                    { label: 'Category', value: medicine.category },
                    { label: 'Form', value: medicine.dosage_form },
                    { label: 'Strength', value: medicine.strength },
                    { label: 'Manufacturer', value: medicine.manufacturer },
                  ].filter(i => i.value).map(item => (
                    <div key={item.label} className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-xs text-slate-400">{item.label}: </span>
                      <span className="text-xs font-semibold text-slate-700">{item.value}</span>
                    </div>
                  ))}
                </div>
                {medicine.description && (
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{medicine.description}</p>
                )}
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Smart Engine Info */}
        <FadeIn delay={0.15}>
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary-50 border border-primary-100 mb-6">
            <Zap size={16} className="text-primary-500 flex-shrink-0" />
            <p className="text-sm text-primary-700">
              Availability is predicted using our smart estimation engine based on sales patterns and user feedback.
            </p>
          </div>
        </FadeIn>

        {/* Pharmacies */}
        <FadeIn delay={0.2}>
          <h2 className="text-lg font-bold text-slate-800 mb-4">
            Available at {pharmacies.length} {pharmacies.length === 1 ? 'pharmacy' : 'pharmacies'}
          </h2>
        </FadeIn>

        {pharmacies.length === 0 ? (
          <FadeIn>
            <div className="card text-center py-12">
              <MapPin size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No pharmacies have this medicine listed yet.</p>
            </div>
          </FadeIn>
        ) : (
          <StaggerList className="space-y-4">
            {pharmacies.map(ph => (
              <StaggerItem key={ph.id}>
                <div className="card hover:shadow-card transition-all duration-200">
                  <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                    <div>
                      <Link to={`/pharmacies/${ph.pharmacy_id}`} className="font-semibold text-slate-800 hover:text-primary-600 transition-colors">
                        {ph.pharmacy_name}
                      </Link>
                      <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} /> {ph.address}
                      </p>
                    </div>
                    <AvailabilityBadge status={ph.availability?.status} confidence={ph.availability?.confidence} showConfidence />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    {ph.price && (
                      <div className="p-2.5 rounded-xl bg-slate-50 text-center">
                        <p className="text-xs text-slate-400">Price</p>
                        <p className="text-sm font-semibold text-slate-700">₹{ph.price}</p>
                      </div>
                    )}
                    {ph.availability?.estimated != null && (
                      <div className="p-2.5 rounded-xl bg-slate-50 text-center">
                        <p className="text-xs text-slate-400">Est. Stock</p>
                        <p className="text-sm font-semibold text-slate-700">{ph.availability.estimated} units</p>
                      </div>
                    )}
                    <div className="p-2.5 rounded-xl bg-slate-50 text-center">
                      <p className="text-xs text-slate-400">Confidence</p>
                      <p className="text-sm font-semibold text-slate-700">{Math.round(ph.availability?.confidence || 0)}%</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 text-center">
                      <p className="text-xs text-slate-400">Updated</p>
                      <p className="text-sm font-semibold text-slate-700">{ph.availability?.days_since_update ?? '?'}d ago</p>
                    </div>
                  </div>

                  {ph.rating > 0 && (
                    <div className="flex items-center gap-2 mb-4">
                      <StarRating score={ph.rating} size={14} />
                      <span className="text-xs text-slate-500">{parseFloat(ph.rating).toFixed(1)}</span>
                    </div>
                  )}

                  {/* Feedback */}
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">Was this medicine available?</span>
                    <button
                      onClick={() => submitFeedback(ph.pharmacy_id, true)}
                      disabled={feedbackLoading[ph.pharmacy_id]}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mint-50 text-mint-600 text-xs font-medium hover:bg-mint-100 transition-colors"
                    >
                      <ThumbsUp size={12} /> Yes
                    </button>
                    <button
                      onClick={() => submitFeedback(ph.pharmacy_id, false)}
                      disabled={feedbackLoading[ph.pharmacy_id]}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-500 text-xs font-medium hover:bg-red-100 transition-colors"
                    >
                      <ThumbsDown size={12} /> No
                    </button>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </div>
    </div>
  );
}
