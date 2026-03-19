import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

// We import the module after setting up mocks so it uses the same axios instance.
// weatherApi.ts creates its own axios instance via `axios.create`, so we mock
// the adapter on the instance it creates by intercepting `axios.create`.

import { weatherApi } from '../services/weatherApi';

// ────────────────────────────────────────────────────────────────────────────
// Helpers: get the axios instance created inside weatherApi module
// We use axios-mock-adapter by hooking into the module's internal instance.
// Since weatherApi.ts creates `const api = axios.create(...)`, we mock the
// full axios module and capture the created instance.
// ────────────────────────────────────────────────────────────────────────────

// We'll use the real axios but intercept with MockAdapter applied to the
// default axios instance (weatherApi.ts uses `axios.create`, but MockAdapter
// on the default instance does NOT intercept created instances). We therefore
// re-export using a shared mock via vi.mock.

// Strategy: We mock the axios module so `axios.create` returns a controlled
// mock instance that we can inspect and control.

const mockGet = vi.fn();

vi.mock('axios', async (importOriginal) => {
  const actual = await importOriginal<typeof import('axios')>();
  return {
    ...actual,
    default: {
      ...actual.default,
      create: vi.fn(() => ({
        get: mockGet,
      })),
    },
  };
});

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
      mockGet.mockResolvedValue({ data: mockCurrentWeather });

      const result = await weatherApi.getCurrentWeather('London', undefined, undefined, 'metric');

      expect(mockGet).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'metric', city: 'London' },
      });
      expect(result).toEqual(mockCurrentWeather);
    });

    it('should fetch current weather by coordinates', async () => {
      mockGet.mockResolvedValue({ data: mockCurrentWeather });

      const result = await weatherApi.getCurrentWeather(undefined, 51.5074, -0.1278, 'metric');

      expect(mockGet).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'metric', lat: 51.5074, lon: -0.1278 },
      });
      expect(result).toEqual(mockCurrentWeather);
    });

    it('should default to metric units', async () => {
      mockGet.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather('London');

      expect(mockGet).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'metric', city: 'London' },
      });
    });

    it('should use imperial units when specified', async () => {
      mockGet.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather('London', undefined, undefined, 'imperial');

      expect(mockGet).toHaveBeenCalledWith('/weather/current', {
        params: { units: 'imperial', city: 'London' },
      });
    });

    it('should not include city param when city is undefined', async () => {
      mockGet.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather(undefined, 51.5074, -0.1278);

      const calledParams = mockGet.mock.calls[0][1].params;
      expect(calledParams).not.toHaveProperty('city');
    });

    it('should not include lat/lon params when not provided', async () => {
      mockGet.mockResolvedValue({ data: mockCurrentWeather });

      await weatherApi.getCurrentWeather('London');

      const calledParams = mockGet.mock.calls[0][1].params;
      expect(calledParams).not.toHaveProperty('lat');
      expect(calledParams).not.toHaveProperty('lon');
    });

    it('should propagate API errors', async () => {
      const error = new Error('Network Error');
      mockGet.mockRejectedValue(error);

      await expect(weatherApi.getCurrentWeather('London')).rejects.toThrow('Network Error');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getForecast
  // ──────────────────────────────────────────────────────────────────────────

  describe('getForecast', () => {
    it('should fetch forecast by city and return data', async () => {
      mockGet.mockResolvedValue({ data: mockForecast });

      const result = await weatherApi.getForecast('London', undefined, undefined, 'metric');

      expect(mockGet).toHaveBeenCalledWith('/weather/forecast', {
        params: { units: 'metric', city: 'London' },
      });
      expect(result).toEqual(mockForecast);
    });

    it('should fetch forecast by coordinates', async () => {
      mockGet.mockResolvedValue({ data: mockForecast });

      await weatherApi.getForecast(undefined, 51.5074, -0.1278, 'metric');

      expect(mockGet).toHaveBeenCalledWith('/weather/forecast', {
        params: { units: 'metric', lat: 51.5074, lon: -0.1278 },
      });
    });

    it('should default to metric units', async () => {
      mockGet.mockResolvedValue({ data: mockForecast });

      await weatherApi.getForecast('London');

      const calledParams = mockGet.mock.calls[0][1].params;
      expect(calledParams.units).toBe('metric');
    });

    it('should propagate API errors', async () => {
      mockGet.mockRejectedValue(new Error('Server Error'));

      await expect(weatherApi.getForecast('London')).rejects.toThrow('Server Error');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getAirQuality
  // ──────────────────────────────────────────────────────────────────────────

  describe('getAirQuality', () => {
    it('should fetch air quality with lat/lon params', async () => {
      mockGet.mockResolvedValue({ data: mockAirQuality });

      const result = await weatherApi.getAirQuality(51.5074, -0.1278);

      expect(mockGet).toHaveBeenCalledWith('/weather/air-quality', {
        params: { lat: 51.5074, lon: -0.1278 },
      });
      expect(result).toEqual(mockAirQuality);
    });

    it('should include both lat and lon in request', async () => {
      mockGet.mockResolvedValue({ data: mockAirQuality });

      await weatherApi.getAirQuality(35.6895, 139.6917);

      const calledParams = mockGet.mock.calls[0][1].params;
      expect(calledParams.lat).toBe(35.6895);
      expect(calledParams.lon).toBe(139.6917);
    });

    it('should propagate errors', async () => {
      mockGet.mockRejectedValue(new Error('AQI unavailable'));

      await expect(weatherApi.getAirQuality(0, 0)).rejects.toThrow('AQI unavailable');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // searchCities
  // ──────────────────────────────────────────────────────────────────────────

  describe('searchCities', () => {
    it('should fetch cities by query string', async () => {
      mockGet.mockResolvedValue({ data: mockSearchResults });

      const result = await weatherApi.searchCities('London');

      expect(mockGet).toHaveBeenCalledWith('/weather/search', {
        params: { q: 'London' },
      });
      expect(result).toEqual(mockSearchResults);
    });

    it('should return empty array when API returns empty', async () => {
      mockGet.mockResolvedValue({ data: [] });

      const result = await weatherApi.searchCities('xyz');
      expect(result).toEqual([]);
    });

    it('should propagate search errors', async () => {
      mockGet.mockRejectedValue(new Error('Search failed'));

      await expect(weatherApi.searchCities('London')).rejects.toThrow('Search failed');
    });

    it('should pass the exact query string to params', async () => {
      mockGet.mockResolvedValue({ data: [] });

      await weatherApi.searchCities('New York');

      expect(mockGet).toHaveBeenCalledWith('/weather/search', {
        params: { q: 'New York' },
      });
    });
  });
});
