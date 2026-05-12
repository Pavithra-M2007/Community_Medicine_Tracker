import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Pill, ChevronRight, Tag, X } from 'lucide-react';
import { medicineAPI } from '../api';
import { FadeIn, StaggerList, StaggerItem } from '../components/ui/Animations';
import { SkeletonCard } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    medicineAPI.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const search = useCallback(async () => {
    setLoading(true);
    setSearched(true);
    try {
      const res = await medicineAPI.search({ q: query, category });
      setMedicines(res.data.medicines);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  useEffect(() => {
    const t = setTimeout(() => { if (query.length >= 2 || category) search(); }, 400);
    return () => clearTimeout(t);
  }, [query, category, search]);

  const handleSubmit = (e) => { e.preventDefault(); search(); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <FadeIn>
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-slate-900 mb-3">Search Medicines</h1>
            <p className="text-slate-500">Find any medicine and check availability at nearby pharmacies</p>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <form onSubmit={handleSubmit} className="card shadow-card mb-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  className="input pl-11 text-base"
                  placeholder="Search by medicine name or generic name..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  autoFocus
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                )}
              </div>
              <motion.button type="submit" whileTap={{ scale: 0.97 }} className="btn-primary px-6">
                Search
              </motion.button>
            </div>

            {/* Category filters */}
            {categories.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${!category ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  <Filter size={11} /> All
                </button>
                {categories.map(cat => (
                  <button
                    key={cat} type="button"
                    onClick={() => setCategory(cat === category ? '' : cat)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${category === cat ? 'bg-primary-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    <Tag size={11} /> {cat}
                  </button>
                ))}
              </div>
            )}
          </form>
        </FadeIn>

        {/* Results */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : searched && medicines.length === 0 ? (
          <FadeIn>
            <div className="card text-center py-16">
              <Pill size={48} className="text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No medicines found</h3>
              <p className="text-slate-500 text-sm">Try a different search term or category</p>
            </div>
          </FadeIn>
        ) : (
          <StaggerList className="space-y-3">
            {medicines.map(med => (
              <StaggerItem key={med.id}>
                <Link to={`/medicines/${med.id}`}>
                  <motion.div whileHover={{ x: 4 }} className="card hover:shadow-card transition-all duration-200 cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-100 to-lavender-100 flex items-center justify-center flex-shrink-0">
                          <Pill size={20} className="text-primary-500" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">{med.name}</h3>
                          <p className="text-sm text-slate-500">{med.generic_name} · {med.dosage_form}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {med.category && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary-50 text-primary-600 font-medium">{med.category}</span>
                            )}
                            {med.requires_prescription && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 font-medium">Rx Required</span>
                            )}
                            <span className="text-xs text-slate-400">{med.pharmacy_count} pharmacies</span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-slate-400 flex-shrink-0" />
                    </div>
                  </motion.div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerList>
        )}

        {!searched && (
          <FadeIn delay={0.2}>
            <div className="card text-center py-16">
              <Search size={48} className="text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-2">Start searching</h3>
              <p className="text-slate-500 text-sm">Type a medicine name to see availability across pharmacies</p>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
