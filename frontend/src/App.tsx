import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/useAuthStore';
import ErrorBoundary from './components/ErrorBoundary';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardLayout = lazy(() => import('./layouts/DashboardLayout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Reports = lazy(() => import('./pages/Reports'));
const CreateReport = lazy(() => import('./pages/CreateReport'));
const PersonDetails = lazy(() => import('./pages/PersonDetails'));
const Alerts = lazy(() => import('./pages/Alerts'));
const Persons = lazy(() => import('./pages/Persons'));
const Shops = lazy(() => import('./pages/Shops'));
const EditReport = lazy(() => import('./pages/EditReport'));
const Blacklist = lazy(() => import('./pages/Blacklist'));
const Investigations = lazy(() => import('./pages/Investigations'));
const ReportDetails = lazy(() => import('./pages/ReportDetails'));
const ShopDetails = lazy(() => import('./pages/ShopDetails'));
const Notifications = lazy(() => import('./pages/Notifications'));
const StolenItems = lazy(() => import('./pages/StolenItems'));
const PoliceStations = lazy(() => import('./pages/PoliceStations'));
const OCRScans = lazy(() => import('./pages/OCRScans'));
const IDScanner = lazy(() => import('./pages/IDScanner'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));
const Logs = lazy(() => import('./pages/Logs'));
const CreateInvestigation = lazy(() => import('./pages/CreateInvestigation'));
const InvestigationDetails = lazy(() => import('./pages/InvestigationDetails'));
const Settings = lazy(() => import('./pages/Settings'));
const RequireRole = lazy(() => import('./components/RequireRole'));
const ToastContainer = lazy(() => import('./components/Toast'));

const queryClient = new QueryClient();

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <Router>
        <Suspense fallback={<div className="min-h-screen grid place-items-center text-sm font-black" style={{ color: 'var(--text-primary)' }}>تحميل...</div>}>
          <ToastContainer />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
            <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/login" />}
            >
              <Route index element={<Dashboard />} />
              <Route path="reports" element={<Reports />} />
              <Route path="reports/create" element={<CreateReport />} />
              <Route path="reports/:id/edit" element={<EditReport />} />
              <Route path="alerts" element={<Alerts />} />
              <Route path="persons" element={<Persons />} />
              <Route path="persons/:id" element={<PersonDetails />} />
              <Route path="shops" element={<Shops />} />
              <Route path="blacklist" element={<Blacklist />} />
              <Route path="investigations" element={<Investigations />} />
              <Route path="investigations/create" element={<CreateInvestigation />} />
              <Route path="investigations/:id" element={<InvestigationDetails />} />
              <Route path="settings" element={<Settings />} />
              <Route path="reports/:id" element={<ReportDetails />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="stolen-items" element={<StolenItems />} />
              <Route path="ocr-scans" element={<OCRScans />} />
              <Route path="scanner" element={<IDScanner />} />
              <Route
                path="police-stations"
                element={
                  <RequireRole role="supervisor">
                    <PoliceStations />
                  </RequireRole>
                }
              />
              <Route
                path="audit-logs"
                element={
                  <RequireRole role="supervisor">
                    <AuditLogs />
                  </RequireRole>
                }
              />
              <Route path="shops/:id" element={<ShopDetails />} />
              <Route
                path="logs"
                element={
                  <RequireRole role="supervisor">
                    <Logs />
                  </RequireRole>
                }
              />
              {/* Fallback for other routes until implemented */}
              <Route path="*" element={<Dashboard />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      </Router>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
