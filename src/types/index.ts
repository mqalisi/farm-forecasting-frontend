export interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  address: string;
  role: 'farmer' | 'manager';
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface Forecast {
  id: number;
  crop_id: number;
  crop_name: string;
  predicted_price: number;
  predicted_volume: number;
  confidence: number;
  date: string;
  trend: 'up' | 'down' | 'stable';
}

export interface HistoricalData {
  date: string;
  price: number;
  volume: number;
}

export interface CropDensity {
  region: string;
  density: number;
  coordinates: [number, number];
}

export interface Weather {
  temperature: number;
  rainfall: number;
  humidity: number;
  wind_speed: number;
  condition: string;
}

export interface WeatherForecast {
  date: string;
  temperature_high: number;
  temperature_low: number;
  rainfall: number;
  condition: string;
}

export interface WeatherAlert {
  id: number;
  type: 'frost' | 'heavy_rain' | 'drought' | 'storm';
  severity: 'low' | 'medium' | 'high';
  message: string;
  date: string;
}

export interface PlantingData {
  crop_type: string;
  planting_date: string;
  expected_harvest_date: string;
  estimated_volume: number;
  area_planted: number;
}

export interface HarvestRecord {
  crop_type: string;
  harvest_date: string;
  actual_volume: number;
  price_per_unit: number;
}

export interface QuickStats {
  total_farmers: number;
  price_alerts: number;
  top_crops: Array<{ name: string; count: number }>;
}
