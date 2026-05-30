import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginRegister from './pages/LoginRegister';
import VoterStatus from './pages/VoterStatus';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ResultsView from './pages/ResultsView';

// Helper component to handle smart wildcard home redirects
const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null; // Let ProtectedRoute spinner handle startup checking
  if (!user) return <Navigate to="/login" replace />;
  
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  } else if (user.status === 'APPROVED') {
    return <Navigate to="/dashboard" replace />;
  } else {
    return <Navigate to="/voter-status" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginRegister />} />
          <Route path="/register" element={<Navigate to="/login" replace />} />

          {/* Protected Student Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/voter-status" 
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <VoterStatus />
              </ProtectedRoute>
            } 
          />

          {/* Protected Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Protected General Results Route */}
          <Route 
            path="/results/:id" 
            element={
              <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                <ResultsView />
              </ProtectedRoute>
            } 
          />

          {/* Fallbacks */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
