import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import Login from './pages/Login';

function App() {
  const { user, isLoading } = useAuth();

  console.log('🔍 App Component - User:', user);
  console.log('🔍 App Component - isLoading:', isLoading);
  console.log('🔍 App Component - localStorage user:', localStorage.getItem('user'));

  // Show loading while checking authentication
  if (isLoading) {
    console.log('🔄 App: Showing loading state...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  // If no user and not loading, show login
  if (!user) {
    console.log('🚪 App: No user - showing Login page');
    return <Login />;
  }

  console.log('✅ App: User authenticated - showing dashboard for role:', user.role);

  // User is authenticated - show appropriate dashboard
  return (
    <>
      {user.role === 'manager' ? (
        <ProtectedRoute role="manager">
          <ManagerDashboard />
        </ProtectedRoute>
      ) : (
        <ProtectedRoute role="farmer">
          <FarmerDashboard />
        </ProtectedRoute>
      )}
    </>
  );
}

export default App;