import { describe, it, expect, vi, beforeEach } from 'vitest';

// ────────────────────────────────────────────────────────────────────────────
// Use vi.hoisted() so the mock instance is available inside the vi.mock factory.
// vi.mock() calls are hoisted to the very top of the file by Vitest; any
// module-level variable declared with const/let is NOT available inside the
// factory. vi.hoisted() runs its callback during the hoisting phase, so the
// returned value IS available inside the vi.mock factory.
// ────────────────────────────────────────────────────────────────────────────

const { mockAxiosInstance } = vi.hoisted(() => {
  return { mockAxiosInstance: { get: vi.fn() } };
});

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => mockAxiosInstance),
  },
}));

// Import AFTER vi.mock so the module picks up our mocked axios.create
import { weatherApi } from '../services/weatherApi';

// ────────────────────────────────────────────────────────────────────────────
// Fixtures
// ────────────────────────────────────────────────────────────────────────────

const mockCurrentWeather = {
  city: 'London',
  country: 'GB',
  temperature: 16,
  feelsLike: 14,
  tempMin: 13,
  tempMax: 18,
  humidity: 72,
  pressure: 1012,
  visibility: 10000,
  windSpeed: 5.2,
  windDeg: 270,
  description: 'overcast clouds',
  icon: '04d',
  sunrise: 1700000000,
  sunset: 1700040000,
  timezone: 0,
  dt: 1700010000,
  lat: 51.5074,
  lon: -0.1278,
  clouds: 90,
};

const mockForecast = {
  city: 'London',
  country: 'GB',
  lat: 51.5074,
  lon: -0.1278,
  list: [
    {
      dt: 1700028000,
      date: '2023-11-15',
      tempMin: 13,
      tempMax: 18,
      temperature: 16,
      humidity: 68,
      description: 'light rain',
      icon: '10d',
      windSpeed: 4.1,
      pop: 60,
    },
  ],
};

const mockAirQuality = {
  aqi: 2,
  aqiLabel: 'Fair',
  components: {
    co: 201.9,
    no: 0.0,
    no2: 0.78,
    o3: 68.66,
    so2: 0.64,
    pm2_5: 0.5,
    pm10: 0.54,
    nh3: 0.12,
  },
};

const mockSearchResults = [
  {
    name: 'London',
    country: 'GB',
    state: 'England',
    lat: 51.5074,
    lon: -0.1278,
    displayName: 'London, England, GB',
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Tests
// ────────────────────────────────────────────────────────────────────────────

describe('weatherApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getCurrentWeather
  // ──────────────────────────────────────────────────────────────────────────

  describe('getCurrentWeather', () => {
    it('should fetch current weather by city and return data', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockCurrentWeather });

      const result = await weatherApi.getCurrentWeather('London', undefined, undefined, 'metric');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'metric', city: 'London' },
      });
      expect(result).toEqual(mockCurrentWeather);
    });

    it('should fetch current weather by coordinates', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockCurrentWeather });

      const result = await weatherApi.getCurrentWeather(undefined, 51.5074, -0.1278, 'metric');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'metric', lat: 51.5074, lon: -0.1278 },
      });
      expect(result).toEqual(mockCurrentWeather);
    });

    it('should default to metric units', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather('London');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'metric', city: 'London' },
      });
    });

    it('should use imperial units when specified', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather('London', undefined, undefined, 'imperial');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'imperial', city: 'London' },
      });
    });

    it('should not include city param when city is undefined', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather(undefined, 51.5074, -0.1278);

      const calledParams = mockAxiosInstance.get.mock.calls[0][1].params;
      expect(calledParams).not.toHaveProperty('city');
    });

    it('should not include lat/lon params when not provided', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather('London');

      const calledParams = mockAxiosInstance.get.mock.calls[0][1].params;
      expect(calledParams).not.toHaveProperty('lat');
      expect(calledParams).not.toHaveProperty('lon');
    });

    it('should propagate API errors', async () => {
      const error = new Error('Network Error');
      mockAxiosInstance.get.mockRejectedValue(error);

      await expect(weatherApi.getCurrentWeather('London')).rejects.toThrow('Network Error');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getForecast
  // ──────────────────────────────────────────────────────────────────────────

  describe('getForecast', () => {
    it('should fetch forecast by city and return data', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockForecast });

      const result = await weatherApi.getForecast('London', undefined, undefined, 'metric');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/forecast', {
        params: { units: 'metric', city: 'London' },
      });
      expect(result).toEqual(mockForecast);
    });

    it('should fetch forecast by coordinates', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockForecast });

      await weatherApi.getForecast(undefined, 51.5074, -0.1278, 'metric');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/forecast', {
        params: { units: 'metric', lat: 51.5074, lon: -0.1278 },
      });
    });

    it('should default to metric units', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockForecast });

      await weatherApi.getForecast('London');

      const calledParams = mockAxiosInstance.get.mock.calls[0][1].params;
      expect(calledParams.units).toBe('metric');
    });

    it('should propagate API errors', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Server Error'));

      await expect(weatherApi.getForecast('London')).rejects.toThrow('Server Error');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getAirQuality
  // ──────────────────────────────────────────────────────────────────────────

  describe('getAirQuality', () => {
    it('should fetch air quality with lat/lon params', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockAirQuality });

      const result = await weatherApi.getAirQuality(51.5074, -0.1278);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/air-quality', {
        params: { lat: 51.5074, lon: -0.1278 },
      });
      expect(result).toEqual(mockAirQuality);
    });

    it('should include both lat and lon in request', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockAirQuality });

      await weatherApi.getAirQuality(35.6895, 139.6917);

      const calledParams = mockAxiosInstance.get.mock.calls[0][1].params;
      expect(calledParams.lat).toBe(35.6895);
      expect(calledParams.lon).toBe(139.6917);
    });

    it('should propagate errors', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('AQI unavailable'));

      await expect(weatherApi.getAirQuality(0, 0)).rejects.toThrow('AQI unavailable');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // searchCities
  // ──────────────────────────────────────────────────────────────────────────

  describe('searchCities', () => {
    it('should fetch cities by query string', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: mockSearchResults });

      const result = await weatherApi.searchCities('London');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/search', {
        params: { q: 'London' },
      });
      expect(result).toEqual(mockSearchResults);
    });

    it('should return empty array when API returns empty', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: [] });

      const result = await weatherApi.searchCities('xyz');
      expect(result).toEqual([]);
    });

    it('should propagate search errors', async () => {
      mockAxiosInstance.get.mockRejectedValue(new Error('Search failed'));

      await expect(weatherApi.searchCities('London')).rejects.toThrow('Search failed');
    });

    it('should pass the exact query string to params', async () => {
      mockAxiosInstance.get.mockResolvedValue({ data: [] });

      await weatherApi.searchCities('New York');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/weather/search', {
        params: { q: 'New York' },
      });
    });
  });
});
