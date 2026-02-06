import { useState, useEffect } from 'react'; 
import { Upload, Plus, Database, FileText, LogOut} from 'lucide-react';
import { managerApi, cropApi } from '../../services/api';

export default function ManagerDashboard() {
  const [activeTab, setActiveTab] = useState<'manual' | 'csv'>('manual');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [crops, setCrops] = useState<any[]>([]); // ✅ Added crops state

  const [marketData, setMarketData] = useState({
    crop: '',
    price: 0,
    volume: 0,
    date: '',
  });

  const [csvFile, setCsvFile] = useState<File | null>(null);

  useEffect(() => {
    const loadCrops = async () => {
      try {
        const cropsData = await cropApi.getCrops();
        setCrops(cropsData);
      } catch (err) {
        console.error('Failed to load crops:', err);
      }
    };
    loadCrops();
  }, []);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
  
    try {
      // ✅ Add debug logging to see what's being sent
      console.log('Submitting market data:', marketData);
      
      await managerApi.submitMarketData(marketData);
      setSuccess('Market data recorded successfully!');
      setMarketData({
        crop: '',
        price: 0,
        volume: 0,
        date: '',
      });
    } catch (err) {
      console.error('Submission error:', err); // ✅ Add error logging
      setError(err instanceof Error ? err.message : 'Failed to submit market data');
    } finally {
      setLoading(false);
    }
  };


  const handleCsvUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) {
      setError('Please select a CSV file');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await managerApi.importCSV(csvFile);
      setSuccess('CSV file imported successfully!');
      setCsvFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import CSV file');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        setCsvFile(file);
        setError('');
      } else {
        setError('Please select a valid CSV file');
        setCsvFile(null);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
      // Clear local storage
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      // Redirect to login page
      window.location.href = '/login';
    } catch (err) {
      console.error('Logout error:', err);
      // Still clear local storage and redirect even if API call fails
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Database className="w-8 h-8" />
          <h1 className="text-3xl font-bold">Manager Dashboard</h1>
        </div>
        <p className="opacity-90">Manage market data and farmer records</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 px-6 py-4 font-semibold transition-colors ${
              activeTab === 'manual'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Plus className="w-5 h-5" />
              Manual Entry
            </div>
          </button>
          <button
            onClick={() => setActiveTab('csv')}
            className={`flex-1 px-6 py-4 font-semibold transition-colors ${
              activeTab === 'csv'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Upload className="w-5 h-5" />
              CSV Import
            </div>
          </button>
        </div>

        <div className="p-6">
          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {activeTab === 'manual' ? (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">
                 Crop Type
               </label>
               <select
                 value={marketData.crop}
                 onChange={(e) => setMarketData({ ...marketData, crop: e.target.value })}
                 className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 required
                >
                 <option value="">Select a crop</option>
                 {crops.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                   {crop.name} {crop.variety ? `(${crop.variety})` : ''}
                  </option>
                 ))}
               </select>
               {crops.length === 0 && (
                <p className="text-sm text-red-500 mt-1">No crops available. Please add crops first.</p>
               )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price ($ per kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={marketData.price || ''}
                    onChange={(e) =>
                      setMarketData({
                        ...marketData,
                        price: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Volume (kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={marketData.volume || ''}
                    onChange={(e) =>
                      setMarketData({
                        ...marketData,
                        volume: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={marketData.date}
                  onChange={(e) => setMarketData({ ...marketData, date: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Market Data'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCsvUpload} className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <label className="cursor-pointer">
                  <span className="text-blue-600 hover:text-blue-700 font-medium">
                    Click to upload
                  </span>
                  <span className="text-gray-600"> or drag and drop</span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <p className="text-sm text-gray-500 mt-2">CSV files only (max 10MB)</p>
                {csvFile && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg inline-flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span className="text-sm text-blue-800 font-medium">{csvFile.name}</span>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
               <h4 className="font-semibold text-gray-800 mb-2">CSV Format Requirements:</h4>
                <p className="text-sm text-gray-600 mb-2">
                  Your CSV file should have the following columns:
                </p>
                <code className="text-xs bg-white px-2 py-1 rounded block">
                  crop_name,price_per_kg,volume_kg,date,market_location
                </code>
                <p className="text-xs text-gray-500 mt-2">
                  Example: Maize,2.50,1000,2025-11-15,Default Market
                </p>
                <p className="text-xs text-red-500 mt-1">
                   Note: Use exact crop names from the system (Maize, Wheat, Tomatoes, etc.)
                </p>
              </div>


              <button
                type="submit"
                disabled={loading || !csvFile}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Uploading...' : 'Upload CSV File'}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <StatRow label="Total Records" value="1,247" />
            <StatRow label="Active Farmers" value="342" />
            <StatRow label="Crops Tracked" value="12" />
            <StatRow label="Last Update" value="2 hours ago" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-3 text-sm">
            <ActivityItem
              text="Market data updated for Maize"
              time="10 minutes ago"
            />
            <ActivityItem
              text="CSV import completed - 50 records"
              time="1 hour ago"
            />
            <ActivityItem
              text="New farmer registration"
              time="2 hours ago"
            />
            <ActivityItem
              text="Price forecast generated"
              time="3 hours ago"
            />
          </div>
        </div>
      </div>
      <div className="flex justify-center pt-6 border-t">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-6 py-3 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>

    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b">
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold text-gray-800">{value}</span>
    </div>
  );
}

function ActivityItem({ text, time }: { text: string; time: string }) {
  return (
    <div className="flex items-start gap-2 pb-2 border-b last:border-0">
      <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5" />
      <div className="flex-1">
        <p className="text-gray-800">{text}</p>
        <p className="text-xs text-gray-500 mt-0.5">{time}</p>
      </div>
    </div>
  );
}
