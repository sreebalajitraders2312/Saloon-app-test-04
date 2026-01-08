import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';

// Layouts
import AdminLayout from './pages/admin/AdminLayout';
import ReceptionistLayout from './pages/receptionist/ReceptionistLayout';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ServicesPage from './pages/admin/ServicesPage';
import StylistsPage from './pages/admin/StylistsPage';
import PerformancePage from './pages/admin/PerformancePage';
import ExportPage from './pages/admin/ExportPage';
import PaymentHistoryPage from './pages/admin/PaymentHistoryPage';
import ReceiptSettingsPage from './pages/admin/ReceiptSettingsPage';

// Receptionist Pages
import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';
import NewEntryPage from './pages/receptionist/NewEntryPage';
import HistoryPage from './pages/receptionist/HistoryPage';
import PrintBillPage from './pages/receptionist/PrintBillPage';

import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="stylists" element={<StylistsPage />} />
              <Route path="performance" element={<PerformancePage />} />
              <Route path="history" element={<PaymentHistoryPage />} />
              <Route path="export" element={<ExportPage />} />
              <Route path="receipt-settings" element={<ReceiptSettingsPage />} />
            </Route>

            {/* Receptionist Routes */}
            <Route
              path="/receptionist"
              element={
                <ProtectedRoute allowedRoles={['receptionist']}>
                  <ReceptionistLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<ReceptionistDashboard />} />
              <Route path="new-entry" element={<NewEntryPage />} />
              <Route path="history" element={<HistoryPage />} />
            </Route>


            {/* Shared Routes */}
            <Route
              path="/print-bill/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist', 'stylist']}>
                  <PrintBillPage />
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
