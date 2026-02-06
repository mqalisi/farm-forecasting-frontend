import { useState } from 'react';
import { Calendar, Leaf, TrendingUp, MapPin } from 'lucide-react';
import { farmerApi } from '../../services/api';
import { PlantingData, HarvestRecord } from '../../types';

export default function FarmerInputs() {
  const [activeTab, setActiveTab] = useState<'planting' | 'harvest'>('planting');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [plantingData, setPlantingData] = useState<PlantingData>({
    crop_type: '',
    planting_date: '',
    expected_harvest_date: '',
    estimated_volume: 0,
    area_planted: 0,
  });

  const [harvestData, setHarvestData] = useState<HarvestRecord>({
    crop_type: '',
    harvest_date: '',
    actual_volume: 0,
    price_per_unit: 0,
  });

  const handlePlantingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await farmerApi.submitPlantingData(plantingData);
      setSuccess('Planting data recorded successfully!');
      setPlantingData({
        crop_type: '',
        planting_date: '',
        expected_harvest_date: '',
        estimated_volume: 0,
        area_planted: 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit planting data');
    } finally {
      setLoading(false);
    }
  };

  const handleHarvestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await farmerApi.submitHarvestRecord(harvestData);
      setSuccess('Harvest record saved successfully!');
      setHarvestData({
        crop_type: '',
        harvest_date: '',
        actual_volume: 0,
        price_per_unit: 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit harvest record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('planting')}
            className={`flex-1 px-6 py-4 font-semibold transition-colors ${
              activeTab === 'planting'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Leaf className="w-5 h-5" />
              Planting Data
            </div>
          </button>
          <button
            onClick={() => setActiveTab('harvest')}
            className={`flex-1 px-6 py-4 font-semibold transition-colors ${
              activeTab === 'harvest'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Harvest Record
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

          {activeTab === 'planting' ? (
            <form onSubmit={handlePlantingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4" />
                    Crop Type
                  </div>
                </label>
                <select
                  value={plantingData.crop_type}
                  onChange={(e) =>
                    setPlantingData({ ...plantingData, crop_type: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Select a crop</option>
                  <option value="maize">Maize</option>
                  <option value="wheat">Wheat</option>
                  <option value="tomatoes">Tomatoes</option>
                  <option value="potatoes">Potatoes</option>
                  <option value="beans">Beans</option>
                  <option value="cabbage">Cabbage</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Planting Date
                    </div>
                  </label>
                  <input
                    type="date"
                    value={plantingData.planting_date}
                    onChange={(e) =>
                      setPlantingData({ ...plantingData, planting_date: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Expected Harvest Date
                    </div>
                  </label>
                  <input
                    type="date"
                    value={plantingData.expected_harvest_date}
                    onChange={(e) =>
                      setPlantingData({
                        ...plantingData,
                        expected_harvest_date: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Volume (kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={plantingData.estimated_volume || ''}
                    onChange={(e) =>
                      setPlantingData({
                        ...plantingData,
                        estimated_volume: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Area Planted (hectares)
                    </div>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={plantingData.area_planted || ''}
                    onChange={(e) =>
                      setPlantingData({
                        ...plantingData,
                        area_planted: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Record Planting Data'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleHarvestSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4" />
                    Crop Type
                  </div>
                </label>
                <select
                  value={harvestData.crop_type}
                  onChange={(e) =>
                    setHarvestData({ ...harvestData, crop_type: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Select a crop</option>
                  <option value="maize">Maize</option>
                  <option value="wheat">Wheat</option>
                  <option value="tomatoes">Tomatoes</option>
                  <option value="potatoes">Potatoes</option>
                  <option value="beans">Beans</option>
                  <option value="cabbage">Cabbage</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Harvest Date
                  </div>
                </label>
                <input
                  type="date"
                  value={harvestData.harvest_date}
                  onChange={(e) =>
                    setHarvestData({ ...harvestData, harvest_date: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Actual Volume (kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={harvestData.actual_volume || ''}
                    onChange={(e) =>
                      setHarvestData({
                        ...harvestData,
                        actual_volume: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price per Unit ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={harvestData.price_per_unit || ''}
                    onChange={(e) =>
                      setHarvestData({
                        ...harvestData,
                        price_per_unit: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Record Harvest Data'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
