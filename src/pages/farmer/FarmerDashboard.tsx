import { useState } from 'react';
import Layout from '../../components/Layout';
import FarmerHome from './FarmerHome';
import FarmerInputs from './FarmerInputs';
import Weather from './Weather';

export default function FarmerDashboard() {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <FarmerHome onNavigate={setCurrentPage} />;
      case 'inputs':
        return <FarmerInputs />;
      case 'weather':
        return <Weather />;
      case 'alerts':
        return (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Alerts</h2>
            <p className="text-gray-600">Price and market alerts will appear here</p>
          </div>
        );
      case 'settings':
        return (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Settings</h2>
            <p className="text-gray-600">User settings and preferences</p>
          </div>
        );
      default:
        return <FarmerHome onNavigate={setCurrentPage} />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}
