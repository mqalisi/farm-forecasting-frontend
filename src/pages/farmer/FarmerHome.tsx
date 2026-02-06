import { useState, useEffect } from 'react';
import { Users, TrendingUp, Sprout, ArrowUp, ArrowDown } from 'lucide-react';
import { forecastApi, analyticsApi, mapApi, mockApi } from '../../services/api';
import { Forecast, QuickStats, HistoricalData, CropDensity } from '../../types';

interface FarmerHomeProps {
  onNavigate: (page: string) => void;
}

export default function FarmerHome({ onNavigate }: FarmerHomeProps) {
  const [stats, setStats] = useState<QuickStats | null>(null);
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<number | null>(null);
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
  const [cropDensity, setCropDensity] = useState<CropDensity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCrop) {
      loadCropData(selectedCrop);
    }
  }, [selectedCrop]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use mock data for now since some endpoints might not be fully implemented
      const [mockStats, forecastsData] = await Promise.all([
        mockApi.getQuickStats(),
        forecastApi.getCropForecasts().catch(() => mockApi.getForecasts())
      ]);

      console.log('Loaded stats:', mockStats);
      console.log('Loaded forecasts:', forecastsData);

      // Transform mock stats to match QuickStats interface
      const transformedStats: QuickStats = {
        total_farmers: mockStats.total_farmers || 0,
        price_alerts: mockStats.price_alerts || 0,
        top_crops: Array.isArray(mockStats.top_crops) ? mockStats.top_crops : []
      };

      setStats(transformedStats);
      
      // Transform forecasts data to match Forecast interface
      const transformedForecasts: Forecast[] = forecastsData.map((forecast: any, index: number) => ({
        id: forecast.id || index,
        crop_id: forecast.crop_id || index,
        crop_name: forecast.crop || forecast.crop_name || `Crop ${index + 1}`,
        predicted_price: forecast.predicted_price || forecast.price || 0,
        predicted_volume: forecast.predicted_volume || forecast.volume || 0,
        trend: forecast.trend || 'stable',
        confidence: forecast.confidence || 0,
        // Add the required date property
        date: forecast.date || new Date().toISOString().split('T')[0]
      }));

      setForecasts(transformedForecasts);

      if (transformedForecasts.length > 0) {
        setSelectedCrop(transformedForecasts[0].crop_id);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      setError('Failed to load dashboard data. Please try again.');
      
      // Fallback to mock data
      const mockStats = await mockApi.getQuickStats();
      const mockForecasts = await mockApi.getForecasts();
      
      setStats({
        total_farmers: mockStats.total_farmers,
        price_alerts: mockStats.price_alerts,
        top_crops: []
      });
      
      const transformedForecasts: Forecast[] = mockForecasts.map((forecast: any, index: number) => ({
        id: index,
        crop_id: index,
        crop_name: forecast.crop,
        predicted_price: forecast.predicted_price,
        predicted_volume: forecast.predicted_volume,
        trend: forecast.trend,
        confidence: (forecast.confidence || 0.5) * 100, // Convert to percentage
        date: forecast.date || new Date().toISOString().split('T')[0]
      }));
      
      setForecasts(transformedForecasts);
      if (transformedForecasts.length > 0) {
        setSelectedCrop(transformedForecasts[0].crop_id);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadCropData = async (cropId: number) => {
    try {
      setError(null);
      
      const [historical, density] = await Promise.all([
        forecastApi.getHistoricalTrends(cropId, 30, 'price,volume').catch(() => []),
        mapApi.getCropDensity(cropId).catch(() => [])
      ]);

      console.log('Historical data:', historical);
      console.log('Crop density:', density);

      setHistoricalData(historical || []);
      setCropDensity(density || []);
    } catch (error) {
      console.error('Failed to load crop data:', error);
      // Don't show error for these as they might not be implemented yet
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="text-xl text-red-600">{error}</div>
        <button
          onClick={loadData}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={Users}
          label="Total Farmers"
          value={stats?.total_farmers || 0}
          iconColor="bg-blue-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Price Alerts"
          value={stats?.price_alerts || 0}
          iconColor="bg-orange-500"
        />
        <StatCard
          icon={Sprout}
          label="Active Crops"
          value={forecasts.length || 0}
          iconColor="bg-green-500"
        />
      </div>

      {/* Crop Forecasts Table */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Crop Forecasts</h2>
          {forecasts.length > 0 && (
            <select
              value={selectedCrop || ''}
              onChange={(e) => setSelectedCrop(Number(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {forecasts.map((forecast) => (
                <option key={forecast.crop_id} value={forecast.crop_id}>
                  {forecast.crop_name}
                </option>
              ))}
            </select>
          )}
        </div>

        {forecasts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No forecast data available
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Crop</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Price</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Volume</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Trend</th>
                  <th className="text-left py-3 px-4 text-gray-600 font-medium">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {forecasts.map((forecast) => (
                  <tr
                    key={forecast.id}
                    className={`border-b hover:bg-gray-50 cursor-pointer ${
                      forecast.crop_id === selectedCrop ? 'bg-green-50' : ''
                    }`}
                    onClick={() => setSelectedCrop(forecast.crop_id)}
                  >
                    <td className="py-3 px-4 font-medium">{forecast.crop_name}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold ${
                          forecast.trend === 'up' ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        ${(forecast.predicted_price || 0).toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {(forecast.predicted_volume || 0).toLocaleString()} kg
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          forecast.trend === 'up'
                            ? 'bg-green-100 text-green-700'
                            : forecast.trend === 'down'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {forecast.trend === 'up' ? (
                          <ArrowUp className="w-3 h-3" />
                        ) : forecast.trend === 'down' ? (
                          <ArrowDown className="w-3 h-3" />
                        ) : null}
                        {forecast.trend || 'stable'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${forecast.confidence || 0}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">{forecast.confidence || 0}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Crop Details */}
      {selectedCrop && (
        <>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              30-Day Price & Volume Trends
            </h2>
            {historicalData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>No historical data available for selected crop</p>
                  <p className="text-sm mt-2">Historical trends endpoint might not be implemented yet</p>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>Chart visualization for historical data</p>
                  <p className="text-sm mt-2">
                    {historicalData.length} data points available
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Crop Density Map
            </h2>
            {cropDensity.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>No density data available for selected crop</p>
                  <p className="text-sm mt-2">Crop density endpoint might not be implemented yet</p>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p>Map visualization for crop density</p>
                  <p className="text-sm mt-2">
                    {cropDensity.length} regions with data
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Quick Action */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-sm p-6 text-white">
        <h3 className="text-xl font-semibold mb-2">Quick Action</h3>
        <p className="mb-4 opacity-90">Record today's harvest and planting data</p>
        <button
          onClick={() => onNavigate('inputs')}
          className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
        >
          Go to Farmer Inputs
        </button>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  iconColor: string;
}

function StatCard({ icon: Icon, label, value, iconColor }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center gap-4">
        <div className={`${iconColor} p-3 rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-gray-600 text-sm">{label}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </div>
  );
}