import { useState, useEffect } from 'react';
import {
  Cloud,
  CloudRain,
  Droplets,
  Wind,
  AlertTriangle,
  MapPin,
  Thermometer,
} from 'lucide-react';
import { weatherApi, authApi } from '../../services/api'; // ✅ Use authApi instead of userApi
import { Weather, WeatherForecast, WeatherAlert } from '../../types';

export default function WeatherPage() {
  const [currentWeather, setCurrentWeather] = useState<Weather | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadLocations();
  }, []);

  useEffect(() => {
    if (selectedLocation) {
      loadWeatherData(selectedLocation);
    }
  }, [selectedLocation]);

  const loadLocations = async () => {
    try {
      const [locationsData, userLocation] = await Promise.all([
        weatherApi.getLocations(),
        userApi.getLocation().catch(() => null),
      ]);

      setLocations(locationsData);

      if (userLocation?.location_id) {
        setSelectedLocation(userLocation.location_id);
      } else if (locationsData.length > 0) {
        setSelectedLocation(locationsData[0].id);
      }
    } catch (err) {
      setError('Failed to load locations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadWeatherData = async (locationId: number) => {
    try {
      const [current, forecastData, alertsData] = await Promise.all([
        weatherApi.getCurrent(locationId),
        weatherApi.getForecast(locationId, 7),
        weatherApi.getAlerts(locationId),
      ]);

      setCurrentWeather(current);
      setForecast(forecastData);
      setAlerts(alertsData);
    } catch (err) {
      setError('Failed to load weather data');
      console.error(err);
    }
  };

  const handleLocationChange = async (locationId: number) => {
    setSelectedLocation(locationId);
    try {
      await userApi.updateLocation(locationId);
    } catch (err) {
      console.error('Failed to update location:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">Loading weather data...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Location</h2>
          <select
            value={selectedLocation || ''}
            onChange={(e) => handleLocationChange(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          >
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
          {error}
        </div>
      )}

      {alerts.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl font-semibold text-gray-800">Weather Alerts</h2>
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg ${
                  alert.severity === 'high'
                    ? 'bg-red-100 border border-red-300'
                    : alert.severity === 'medium'
                    ? 'bg-orange-100 border border-orange-300'
                    : 'bg-yellow-100 border border-yellow-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-800 capitalize">
                    {alert.type.replace('_', ' ')}
                  </span>
                  <span className="text-sm text-gray-600">{alert.date}</span>
                </div>
                <p className="text-gray-700">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentWeather && (
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-sm p-6 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Cloud className="w-6 h-6" />
            <h2 className="text-2xl font-semibold">Current Conditions</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <WeatherStat
              icon={Thermometer}
              label="Temperature"
              value={`${currentWeather.temperature}°C`}
            />
            <WeatherStat
              icon={CloudRain}
              label="Rainfall"
              value={`${currentWeather.rainfall}mm`}
            />
            <WeatherStat icon={Droplets} label="Humidity" value={`${currentWeather.humidity}%`} />
            <WeatherStat
              icon={Wind}
              label="Wind Speed"
              value={`${currentWeather.wind_speed} km/h`}
            />
          </div>

          <div className="mt-4 text-center">
            <p className="text-3xl font-bold capitalize">{currentWeather.condition}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">7-Day Forecast</h2>
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {forecast.map((day, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 text-center"
            >
              <p className="text-sm font-medium text-gray-600 mb-2">
                {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <Cloud className="w-8 h-8 mx-auto text-gray-600 mb-2" />
              <p className="text-xs text-gray-600 mb-2 capitalize">{day.condition}</p>
              <div className="space-y-1">
                <p className="text-lg font-bold text-gray-800">{day.temperature_high}°</p>
                <p className="text-sm text-gray-600">{day.temperature_low}°</p>
              </div>
              <div className="mt-2 flex items-center justify-center gap-1 text-xs text-blue-600">
                <CloudRain className="w-3 h-3" />
                <span>{day.rainfall}mm</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Weather Tips for Farmers</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-1">•</span>
            <span>Monitor rainfall forecasts to plan irrigation schedules effectively</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-1">•</span>
            <span>Pay attention to frost warnings to protect sensitive crops</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-1">•</span>
            <span>Strong winds may require additional support for tall crops</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-1">•</span>
            <span>High humidity can increase disease risk - ensure proper ventilation</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

interface WeatherStatProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

function WeatherStat({ icon: Icon, label, value }: WeatherStatProps) {
  return (
    <div className="text-center">
      <Icon className="w-8 h-8 mx-auto mb-2 opacity-90" />
      <p className="text-sm opacity-90 mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
