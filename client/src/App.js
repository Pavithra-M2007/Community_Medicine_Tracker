import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SearchPage from './pages/SearchPage';
import MedicineDetailPage from './pages/MedicineDetailPage';
import NearbyPage from './pages/NearbyPage';
import PharmacyDetailPage from './pages/PharmacyDetailPage';
import ProfilePage from './pages/ProfilePage';
import UserDashboard from './pages/user/UserDashboard';
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import PharmacyRegister from './pages/pharmacy/PharmacyRegister';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { borderRadius: '12px', background: '#fff', color: '#1e293b', boxShadow: '0 4px 24px -4px rgba(0,0,0,0.12)', fontSize: '14px' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Layout><LandingPage /></Layout>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/search" element={<Layout><SearchPage /></Layout>} />
          <Route path="/medicines/:id" element={<Layout><MedicineDetailPage /></Layout>} />
          <Route path="/nearby" element={<Layout><NearbyPage /></Layout>} />
          <Route path="/pharmacies/:id" element={<Layout><PharmacyDetailPage /></Layout>} />

          {/* Protected - User */}
          <Route path="/dashboard" element={<ProtectedRoute roles={['user']}><Layout><UserDashboard /></Layout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />

          {/* Protected - Pharmacy Owner */}
          <Route path="/pharmacy/dashboard" element={<ProtectedRoute roles={['pharmacy_owner']}><Layout><PharmacyDashboard /></Layout></ProtectedRoute>} />
          <Route path="/pharmacy/register" element={<ProtectedRoute roles={['pharmacy_owner']}><Layout><PharmacyRegister /></Layout></ProtectedRoute>} />

          {/* Protected - Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
