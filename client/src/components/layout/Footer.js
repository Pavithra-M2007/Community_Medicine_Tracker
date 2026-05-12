import { Link } from 'react-router-dom';
import { Pill, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-lavender-500 flex items-center justify-center">
                <Pill size={16} className="text-white" />
              </div>
              <span className="font-bold text-lg text-gradient">MedTrack</span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs">
              Smart medicine availability tracking for your community. Find medicines nearby, instantly.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-700 mb-3 text-sm">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/search" className="hover:text-primary-600 transition-colors">Search Medicines</Link></li>
              <li><Link to="/nearby" className="hover:text-primary-600 transition-colors">Nearby Pharmacies</Link></li>
              <li><Link to="/register" className="hover:text-primary-600 transition-colors">Register Pharmacy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-700 mb-3 text-sm">Account</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/login" className="hover:text-primary-600 transition-colors">Login</Link></li>
              <li><Link to="/register" className="hover:text-primary-600 transition-colors">Register</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            Made with <Heart size={12} className="text-red-400 fill-red-400" /> for community health
          </p>
          <p className="text-xs text-slate-400">© 2024 MedTrack. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
