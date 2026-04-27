import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Layout/Navbar';
import { ProtectedRoute } from './components/Layout/ProtectedRoute';
import { RiderDashboard } from './pages/RiderDashboard';
import { DriverDashboard } from './pages/DriverDashboard';

// Custom home route to redirect based on auth status
const Home = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user) return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] text-center p-4">
      <h1 className="text-5xl font-bold mb-6 tracking-tight">Welcome to SecureRide</h1>
      <p className="text-xl text-gray-600 mb-8 max-w-2xl">
        The most secure way to ride. Please use the buttons in the black navigation bar above to sign in or create an account via Clerk!
      </p>
    </div>
  );
  
  // If user exists but role is somehow missing, default to rider
  const role = user.role || 'rider';
  return <Navigate to={`/${role}-dashboard`} replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/register" element={<Navigate to="/" replace />} />
              
              {/* Protected Routes with RBAC */}
              <Route 
                path="/rider-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['rider']}>
                    <RiderDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/driver-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['driver']}>
                    <DriverDashboard />
                  </ProtectedRoute>
                } 
              />
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
