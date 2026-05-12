import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Search, Phone, ChevronRight, Star, Package, X, Zap } from 'lucide-react';
import { pharmacyAPI } from '../api';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StarRating from '../components/ui/StarRating';
import toast from 'react-hot-toast';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const userIcon = new L.DivIcon({
  html: `<div style="width:16px;height:16px;background:#0ea5e9;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(14,165,233,0.6)"></div>`,
  iconSize: [16, 16], iconAnchor: [8, 8], className: '',
});

const makePharmacyIcon = (selected) => new L.DivIcon({
  html: `<div style="width:32px;height:32px;background:${selected ? '#0ea5e9' : '#22c55e'};border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 10px rgba(0,0,0,0.3)"><div style="transform:rotate(45deg);display:flex;align-items:center;justify-content:center;height:100%;color:white;font-size:14px">+</div></div>`,
  iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32], className: '',
});

const realPharmacyIcon = new L.DivIcon({
  html: `<div style="width:28px;height:28px;background:#a855f7;border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 10px rgba(0,0,0,0.3)"><div style="transform:rotate(45deg);display:flex;align-items:center;justify-content:center;height:100%;color:white;font-size:12px">+</div></div>`,
  iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -28], className: '',
});

function MapCenter({ center, zoom = 14 }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, zoom); }, [center, map, zoom]);
  return null;
}

// Fetch real pharmacies from OpenStreetMap Overpass API
async function fetchRealPharmacies(lat, lng, radiusKm) {
  const r = radiusKm * 1000;
  const query = `[out:json][timeout:10];node["amenity"="pharmacy"](around:${r},${lat},${lng});out body;`;
  try {
    const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
    const data = await res.json();
    return (data.elements || []).map(el => ({
      id: `osm-${el.id}`,
      name: el.tags?.name || 'Pharmacy',
      address: [el.tags?.['addr:street'], el.tags?.['addr:city']].filter(Boolean).join(', ') || 'Address not available',
      latitude: el.lat,
      longitude: el.lon,
      phone: el.tags?.phone || el.tags?.['contact:phone'] || null,
      opening_hours: el.tags?.opening_hours || null,
      isReal: true,
    }));
  } catch {
    return [];
  }
}

function PharmacyCard({ ph, selected, onClick }) {
  return (
    <motion.div
      whileHover={{ x: 3 }}
      onClick={onClick}
      className={`bg-white rounded-2xl p-4 cursor-pointer border-2 transition-all duration-200 ${
        selected ? 'border-primary-400 shadow-glow' : 'border-transparent shadow-soft hover:shadow-card'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {ph.isReal ? (
              <span className="text-xs px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-700 font-medium">OSM</span>
            ) : (
              <span className="text-xs px-2 py-0.5 rounded-full bg-mint-100 text-mint-700 font-medium">Registered</span>
            )}
          </div>
          <p className="font-semibold text-slate-800 text-sm truncate">{ph.name}</p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{ph.address}</p>
          {ph.distance != null && (
            <p className="text-xs text-primary-600 font-medium mt-1 flex items-center gap-1">
              <MapPin size={10} /> {parseFloat(ph.distance).toFixed(1)} km away
            </p>
          )}
        </div>
        {!ph.isReal ? (
          <Link to={`/pharmacies/${ph.id}`} onClick={e => e.stopPropagation()} className="flex-shrink-0">
            <ChevronRight size={16} className="text-slate-400 hover:text-primary-500 transition-colors" />
          </Link>
        ) : (
          <ChevronRight size={16} className="text-slate-300 flex-shrink-0" />
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
        {ph.rating > 0 ? (
          <div className="flex items-center gap-1">
            <StarRating score={ph.rating} size={11} />
            <span className="text-xs text-slate-500">{parseFloat(ph.rating).toFixed(1)}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 flex items-center gap-1"><Star size={10} /> No ratings</span>
        )}
        <div className="flex items-center gap-2">
          {ph.phone && (
            <a href={`tel:${ph.phone}`} onClick={e => e.stopPropagation()} className="flex items-center gap-1 text-xs text-primary-600 hover:underline">
              <Phone size={10} /> Call
            </a>
          )}
          {!ph.isReal && (
            <Link to={`/pharmacies/${ph.id}`} onClick={e => e.stopPropagation()} className="text-xs text-primary-600 hover:underline flex items-center gap-1">
              <Package size={10} /> Medicines
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function NearbyPage() {
  const [location, setLocation] = useState(null);
  const [registeredPharmacies, setRegisteredPharmacies] = useState([]);
  const [realPharmacies, setRealPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [radius, setRadius] = useState(10);
  const [medicine, setMedicine] = useState('');
  const [selected, setSelected] = useState(null);
  const [showReal, setShowReal] = useState(true);
  const [showRegistered, setShowRegistered] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchAll = useCallback(async (lat, lng, rad = radius, med = medicine) => {
    setLoading(true);
    try {
      const [regRes, realRes] = await Promise.all([
        pharmacyAPI.getNearby({ lat, lng, radius: rad, medicine: med, limit: 50 }),
        fetchRealPharmacies(lat, lng, rad),
      ]);
      setRegisteredPharmacies(regRes.data || []);
      setRealPharmacies(realRes);
    } catch {
      toast.error('Failed to fetch pharmacies');
    } finally {
      setLoading(false);
    }
  }, [radius, medicine]);

  const getLocation = useCallback(() => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const loc = [coords.latitude, coords.longitude];
        setLocation(loc);
        fetchAll(coords.latitude, coords.longitude);
        setLocating(false);
      },
      () => {
        toast('Using New Delhi as default location', { icon: '📍' });
        const def = [28.6139, 77.2090];
        setLocation(def);
        fetchAll(def[0], def[1]);
        setLocating(false);
      }
    );
  }, [fetchAll]);

  useEffect(() => { getLocation(); }, [getLocation]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (location) fetchAll(location[0], location[1], radius, medicine);
  };

  const allPharmacies = [
    ...(showRegistered ? registeredPharmacies : []),
    ...(showReal ? realPharmacies : []),
  ];

  const totalCount = registeredPharmacies.length + realPharmacies.length;

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-slate-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 shadow-soft z-10">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3 items-center max-w-7xl mx-auto">
          <div className="flex items-center gap-2 flex-1 min-w-48">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text" className="input pl-9 py-2 text-sm"
                placeholder="Filter by medicine name..."
                value={medicine} onChange={e => setMedicine(e.target.value)}
              />
              {medicine && (
                <button type="button" onClick={() => setMedicine('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
          <select className="input py-2 text-sm w-32" value={radius} onChange={e => { setRadius(+e.target.value); }}>
            {[2, 5, 10, 20, 50].map(r => <option key={r} value={r}>{r} km</option>)}
          </select>
          <button type="submit" className="btn-primary py-2 text-sm flex items-center gap-2">
            <Search size={14} /> Search
          </button>
          <button type="button" onClick={getLocation} disabled={locating} className="btn-secondary py-2 text-sm flex items-center gap-2">
            <Navigation size={14} /> {locating ? 'Locating...' : 'My Location'}
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <button type="button" onClick={() => setShowRegistered(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${showRegistered ? 'bg-mint-100 text-mint-700 border-mint-200' : 'bg-white text-slate-400 border-slate-200'}`}>
              <span className="w-2 h-2 rounded-full bg-mint-500 inline-block" /> Registered ({registeredPharmacies.length})
            </button>
            <button type="button" onClick={() => setShowReal(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${showReal ? 'bg-lavender-100 text-lavender-700 border-lavender-200' : 'bg-white text-slate-400 border-slate-200'}`}>
              <span className="w-2 h-2 rounded-full bg-lavender-500 inline-block" /> Real Nearby ({realPharmacies.length})
            </button>
          </div>
        </form>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 340, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white border-r border-slate-100 flex flex-col overflow-hidden z-10 shadow-soft"
              style={{ minWidth: 0 }}
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-800">{totalCount} pharmacies found</h2>
                  <p className="text-xs text-slate-500 mt-0.5">within {radius} km radius</p>
                </div>
                {loading && <LoadingSpinner size="sm" />}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide">
                {allPharmacies.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <MapPin size={36} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 font-medium">No pharmacies found</p>
                    <p className="text-xs text-slate-400 mt-1">Try increasing the radius</p>
                  </div>
                )}
                {allPharmacies.map(ph => (
                  <PharmacyCard
                    key={ph.id}
                    ph={ph}
                    selected={selected?.id === ph.id}
                    onClick={() => setSelected(ph)}
                  />
                ))}
              </div>

              {/* Legend */}
              <div className="p-3 border-t border-slate-100 bg-slate-50">
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-mint-500 inline-block" /> Registered
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-lavender-500 inline-block" /> Real (OSM)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-primary-500 inline-block" /> You
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle sidebar button */}
        <button
          onClick={() => setSidebarOpen(v => !v)}
          className="absolute left-0 top-1/2 z-20 bg-white border border-slate-200 rounded-r-xl p-1.5 shadow-soft hover:bg-slate-50 transition-all"
          style={{ marginTop: 64 }}
        >
          <ChevronRight size={16} className={`text-slate-500 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Map */}
        <div className="flex-1 relative">
          {location ? (
            <MapContainer center={location} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapCenter center={location} />

              {/* User location */}
              <Marker position={location} icon={userIcon}>
                <Popup>
                  <div className="text-center p-1">
                    <p className="font-semibold text-primary-600">📍 Your Location</p>
                  </div>
                </Popup>
              </Marker>

              {/* Radius circle */}
              <Circle
                center={location}
                radius={radius * 1000}
                pathOptions={{ color: '#0ea5e9', fillColor: '#0ea5e9', fillOpacity: 0.04, weight: 1.5, dashArray: '6 4' }}
              />

              {/* Registered pharmacies */}
              {showRegistered && registeredPharmacies.map(ph => ph.latitude && ph.longitude && (
                <Marker
                  key={ph.id}
                  position={[parseFloat(ph.latitude), parseFloat(ph.longitude)]}
                  icon={makePharmacyIcon(selected?.id === ph.id)}
                  eventHandlers={{ click: () => setSelected(ph) }}
                >
                  <Popup>
                    <div className="min-w-52 p-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-mint-100 text-mint-700 font-medium">Registered</span>
                        {ph.rating > 0 && <span className="text-xs text-yellow-600">★ {parseFloat(ph.rating).toFixed(1)}</span>}
                      </div>
                      <p className="font-bold text-slate-800 text-sm">{ph.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{ph.address}</p>
                      {ph.distance && <p className="text-xs text-primary-600 mt-1 font-medium">{parseFloat(ph.distance).toFixed(1)} km away</p>}
                      {ph.phone && <p className="text-xs text-slate-500 mt-1">📞 {ph.phone}</p>}
                      <Link to={`/pharmacies/${ph.id}`} className="mt-2 block text-xs text-white bg-primary-500 hover:bg-primary-600 text-center py-1.5 rounded-lg font-medium transition-colors">
                        View Medicines →
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Real OSM pharmacies */}
              {showReal && realPharmacies.map(ph => (
                <Marker
                  key={ph.id}
                  position={[ph.latitude, ph.longitude]}
                  icon={realPharmacyIcon}
                  eventHandlers={{ click: () => setSelected(ph) }}
                >
                  <Popup>
                    <div className="min-w-48 p-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-700 font-medium">Real Pharmacy</span>
                      </div>
                      <p className="font-bold text-slate-800 text-sm">{ph.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{ph.address}</p>
                      {ph.phone && <p className="text-xs text-slate-500 mt-1">📞 {ph.phone}</p>}
                      {ph.opening_hours && <p className="text-xs text-slate-500 mt-0.5">🕐 {ph.opening_hours}</p>}
                      <p className="text-xs text-lavender-600 mt-2 font-medium">Source: OpenStreetMap</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div className="h-full flex items-center justify-center bg-slate-100">
              <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="text-slate-500 mt-4 text-sm">Detecting your location...</p>
              </div>
            </div>
          )}

          {/* Map info badge */}
          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-card text-xs text-slate-600 flex items-center gap-2">
            <Zap size={12} className="text-primary-500" />
            {registeredPharmacies.length} registered · {realPharmacies.length} real nearby
          </div>
        </div>
      </div>
    </div>
  );
}
