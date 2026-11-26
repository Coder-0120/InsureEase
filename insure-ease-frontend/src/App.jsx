import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import PlansPage from './pages/PlansPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AdminPlansPage from './pages/AdminPlansPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminCorporateClientsPage from './pages/AdminCorporateClientsPage';
import AdminReportsPage from './pages/AdminReportsPage';
import CorporateEmployeesPage from './pages/CorporateEmployeesPage';
import CorporatePoliciesPage from './pages/CorporatePoliciesPage';
import EmployeeCoveragePage from './pages/EmployeeCoveragePage';
import UnderwritingPage from './pages/UnderwritingPage';
import RenewalsPage from './pages/RenewalsPage';
import ClaimsPage from './pages/ClaimsPage';
import FinancePage from './pages/FinancePage';
import AdminGroupPoliciesPage from './pages/AdminGroupPoliciesPage';
import MyPoliciesPage from './pages/MyPoliciesPage';
import PolicyReviewPage from './pages/PolicyReviewPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/plans" element={<PlansPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/my/policies" element={
                <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}><MyPoliciesPage /></ProtectedRoute>
              } />
              <Route path="/workflows/policies" element={
                <ProtectedRoute allowedRoles={['ROLE_INSURANCE_MANAGER', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
                  <PolicyReviewPage />
                </ProtectedRoute>
              } />

              <Route
                path="/admin/plans"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminPlansPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />

              <Route path="/admin/corporate-clients" element={
                <ProtectedRoute adminOnly><AdminCorporateClientsPage /></ProtectedRoute>
              } />
              <Route path="/admin/reports" element={
                <ProtectedRoute adminOnly><AdminReportsPage /></ProtectedRoute>
              } />
              <Route path="/admin/group-policies" element={
                <ProtectedRoute adminOnly><AdminGroupPoliciesPage /></ProtectedRoute>
              } />
              <Route path="/corporate/employees" element={
                <ProtectedRoute allowedRoles={['ROLE_CORPORATE_CLIENT']}><CorporateEmployeesPage /></ProtectedRoute>
              } />
              <Route path="/corporate/policies" element={
                <ProtectedRoute allowedRoles={['ROLE_CORPORATE_CLIENT']}><CorporatePoliciesPage /></ProtectedRoute>
              } />
              <Route path="/corporate/underwriting" element={
                <ProtectedRoute allowedRoles={['ROLE_CORPORATE_CLIENT', 'ROLE_INSURANCE_MANAGER', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><UnderwritingPage /></ProtectedRoute>
              } />
              <Route path="/workflows/underwriting" element={
                <ProtectedRoute allowedRoles={['ROLE_INSURANCE_MANAGER', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><UnderwritingPage /></ProtectedRoute>
              } />
              <Route path="/workflows/renewals" element={
                <ProtectedRoute allowedRoles={['ROLE_INSURANCE_MANAGER', 'ROLE_CORPORATE_CLIENT', 'ROLE_CUSTOMER', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><RenewalsPage /></ProtectedRoute>
              } />
              <Route path="/my/coverage" element={
                <ProtectedRoute allowedRoles={['ROLE_EMPLOYEE']}><EmployeeCoveragePage /></ProtectedRoute>
              } />
              <Route path="/my/claims" element={
                <ProtectedRoute allowedRoles={['ROLE_EMPLOYEE', 'ROLE_CUSTOMER']}><ClaimsPage /></ProtectedRoute>
              } />
              <Route path="/workflows/claims" element={
                <ProtectedRoute allowedRoles={['ROLE_CLAIMS_OFFICER', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><ClaimsPage /></ProtectedRoute>
              } />
              <Route path="/corporate/renewals" element={
                <ProtectedRoute allowedRoles={['ROLE_CORPORATE_CLIENT']}><RenewalsPage /></ProtectedRoute>
              } />
              <Route path="/corporate/billing" element={
                <ProtectedRoute allowedRoles={['ROLE_CORPORATE_CLIENT']}><FinancePage /></ProtectedRoute>
              } />
              <Route path="/corporate/claims" element={
                <ProtectedRoute allowedRoles={['ROLE_CORPORATE_CLIENT']}><ClaimsPage /></ProtectedRoute>
              } />
              <Route path="/finance" element={
                <ProtectedRoute allowedRoles={['ROLE_FINANCE_OFFICER', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><FinancePage /></ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <ToastContainer position="top-right" autoClose={3000} theme="colored" />
      </BrowserRouter>
    </AuthProvider>
  );
}
