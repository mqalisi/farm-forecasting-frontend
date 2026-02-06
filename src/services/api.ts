import { AuthResponse, Forecast, HistoricalData, CropDensity, Weather, WeatherForecast, WeatherAlert, PlantingData, HarvestRecord } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || 'Request failed');
  }

  return response.json();
}

export const authApi = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(error.detail || error.message || 'Login failed');
    }

    return response.json();
  },

  register: async (email: string, password: string, name: string, address: string): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name, address }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(error.detail || error.message || 'Registration failed');
    }

    return response.json();
  },

  getProfile: async () => {
    return fetchWithAuth('/api/auth/me/');
  },

  resetPassword: async (email: string): Promise<void> => {
    return fetchWithAuth('/api/auth/password/reset/', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  logout: async (): Promise<void> => {
    return fetchWithAuth('/api/auth/logout/', { method: 'POST' });
  },
};

export const forecastApi = {
  getCropForecasts: async (): Promise<Forecast[]> => {
    return fetchWithAuth('/api/forecasts/crops/');
  },

  getHistoricalTrends: async (cropId: number, days: number = 30, metrics: string = 'price,volume'): Promise<HistoricalData[]> => {
    return fetchWithAuth(`/api/analytics/historical-trends/?crop_id=${cropId}&days=${days}&metrics=${metrics}`);
  },
};

export const mapApi = {
  getCropDensity: async (cropId: number, regionId?: number): Promise<CropDensity[]> => {
    const regionParam = regionId ? `&region_id=${regionId}` : '';
    return fetchWithAuth(`/api/maps/crop-density/?crop_id=${cropId}${regionParam}`);
  },
};

export const farmerApi = {
  submitPlantingData: async (data: PlantingData): Promise<void> => {
    return fetchWithAuth('/api/farmers/planting-data/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  submitHarvestRecord: async (data: HarvestRecord): Promise<void> => {
    return fetchWithAuth('/api/farmers/harvest-records/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getMyData: async () => {
    return fetchWithAuth('/api/farmers/my-data/');
  },
};

export const weatherApi = {
  getCurrent: async (locationId: number): Promise<Weather> => {
    return fetchWithAuth(`/api/weather/current/?location_id=${locationId}`);
  },

  getForecast: async (locationId: number, days: number = 7): Promise<WeatherForecast[]> => {
    return fetchWithAuth(`/api/weather/forecast/?location_id=${locationId}&days=${days}`);
  },

  getAlerts: async (locationId: number): Promise<WeatherAlert[]> => {
    return fetchWithAuth(`/api/weather/alerts/?location_id=${locationId}`);
  },
};

export const managerApi = {
  submitMarketData: async (data: any): Promise<void> => {
    const marketData = {
      crop: data.crop,
      price_per_kg: parseFloat(data.price),
      volume_kg: parseFloat(data.volume),
      market_location: 'Default Market',
      date: data.date + 'T12:00:00Z',
      source: 'Manager Dashboard'
    };

    console.log('Sending market data:', marketData);

    return fetchWithAuth('/api/manager/market-data/', {
      method: 'POST',
      body: JSON.stringify(marketData),
    });
  },

  importCSV: async (file: File): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('access_token');
    const response = await fetch(`${API_BASE_URL}/api/manager/import-csv/`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('CSV import failed');
    }

    return response.json();
  },

  getFarmersList: async () => {
    return fetchWithAuth('/api/manager/farmers-list/');
  },

  getAggregatedData: async () => {
    return fetchWithAuth('/api/manager/aggregated-data/');
  },
};

export const analyticsApi = {
  // ✅ FIXED: Use endpoints that actually exist
  getTotalFarmers: async (): Promise<any> => {
    return fetchWithAuth('/api/analytics/total-farmers/');
  },

  getTopCrops: async (): Promise<any> => {
    return fetchWithAuth('/api/analytics/top-crops/');
  },

  getPriceAlerts: async (): Promise<any> => {
    return fetchWithAuth('/api/analytics/price-alerts/');
  },

  getHistoricalTrends: async (): Promise<any> => {
    return fetchWithAuth('/api/analytics/historical-trends/');
  },

  // ✅ ADDED: Get comprehensive analytics
  getAnalytics: async (): Promise<any> => {
    return fetchWithAuth('/api/analytics/historical-trends/');
  },

  // ❌ REMOVED: This endpoint doesn't exist
  // getQuickStats: async (): Promise<QuickStats> => {
  //   return fetchWithAuth('/api/analytics/quick-stats/');
  // },
};

// ✅ REMOVED: userApi entirely - endpoints don't exist
// Use authApi.getProfile() instead

export const cropApi = {
  getCrops: async (): Promise<any[]> => {
    return fetchWithAuth('/api/crops/');
  },
};

// ✅ ADDED: Mock data for development
export const mockApi = {
  getQuickStats: async (): Promise<any> => {
    return {
      total_farmers: 156,
      price_alerts: 3,
      top_crops_count: 8,
      total_plantings: 342,
      total_transactions: 1247
    };
  },

  getForecasts: async (): Promise<any[]> => {
    return [
      {
        crop: "Maize",
        date: new Date().toISOString().split('T')[0],
        predicted_price: 2.50,
        predicted_volume: 1200,
        confidence: 0.85,
        trend: "up"
      },
      {
        crop: "Tomatoes", 
        date: new Date().toISOString().split('T')[0],
        predicted_price: 3.20,
        predicted_volume: 800,
        confidence: 0.78,
        trend: "stable"
      },
      {
        crop: "Wheat",
        date: new Date().toISOString().split('T')[0],
        predicted_price: 1.80,
        predicted_volume: 1500,
        confidence: 0.92,
        trend: "up"
      }
    ];
  }
};