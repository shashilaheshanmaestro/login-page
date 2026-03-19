import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useWeather } from '../hooks/useWeather';

// ────────────────────────────────────────────────────────────────────────────
// Mock the weatherApi service
// ────────────────────────────────────────────────────────────────────────────

vi.mock('../services/weatherApi', () => ({
  weatherApi: {
    getCurrentWeather: vi.fn(),
    getForecast: vi.fn(),
    getAirQuality: vi.fn(),
    searchCities: vi.fn(),
  },
}));

import { weatherApi } from '../services/weatherApi';

const mockGetCurrentWeather = vi.mocked(weatherApi.getCurrentWeather);
const mockGetForecast = vi.mocked(weatherApi.getForecast);
const mockGetAirQuality = vi.mocked(weatherApi.getAirQuality);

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

// ────────────────────────────────────────────────────────────────────────────
// Tests
// ────────────────────────────────────────────────────────────────────────────

describe('useWeather', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Initial state
  // ──────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should initialise with null data and no errors', () => {
      const { result } = renderHook(() => useWeather());

      expect(result.current.current).toBeNull();
      expect(result.current.forecast).toBeNull();
      expect(result.current.airQuality).toBeNull();
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should initialise with metric units', () => {
      const { result } = renderHook(() => useWeather());
      expect(result.current.units).toBe('metric');
    });

    it('should expose fetchByCity, fetchByCoords, and toggleUnits', () => {
      const { result } = renderHook(() => useWeather());
      expect(typeof result.current.fetchByCity).toBe('function');
      expect(typeof result.current.fetchByCoords).toBe('function');
      expect(typeof result.current.toggleUnits).toBe('function');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // fetchByCity
  // ──────────────────────────────────────────────────────────────────────────

  describe('fetchByCity', () => {
    it('should set loading to true while fetching', async () => {
      let resolveCurrent: (v: any) => void;
      let resolveForecast: (v: any) => void;

      mockGetCurrentWeather.mockReturnValue(
        new Promise((r) => (resolveCurrent = r)),
      );
      mockGetForecast.mockReturnValue(
        new Promise((r) => (resolveForecast = r)),
      );

      const { result } = renderHook(() => useWeather());

      act(() => {
        result.current.fetchByCity('London');
      });

      expect(result.current.loading).toBe(true);

      // Clean up pending promises
      act(() => {
        resolveCurrent({ data: mockCurrentWeather });
        resolveForecast({ data: mockForecast });
      });
    });

    it('should populate current and forecast on success', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(result.current.current).toEqual(mockCurrentWeather);
      expect(result.current.forecast).toEqual(mockForecast);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should populate airQuality when available', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(result.current.airQuality).toEqual(mockAirQuality);
    });

    it('should leave airQuality null when getAirQuality throws (non-critical)', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockRejectedValue(new Error('AQI unavailable'));

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      // Air quality failure should be silently swallowed
      expect(result.current.airQuality).toBeNull();
      expect(result.current.current).toEqual(mockCurrentWeather);
      expect(result.current.error).toBeNull();
      expect(result.current.loading).toBe(false);
    });

    it('should set error message when getCurrentWeather fails', async () => {
      const axiosError = {
        response: { data: { message: 'City not found' } },
        message: 'Request failed with status 404',
      };
      mockGetCurrentWeather.mockRejectedValue(axiosError);
      mockGetForecast.mockRejectedValue(axiosError);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('NoSuchCity');
      });

      expect(result.current.error).toBe('City not found');
      expect(result.current.loading).toBe(false);
    });

    it('should fall back to error.message when response data message is absent', async () => {
      mockGetCurrentWeather.mockRejectedValue(new Error('Network Error'));
      mockGetForecast.mockRejectedValue(new Error('Network Error'));

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(result.current.error).toBe('Network Error');
    });

    it('should use default message when error has no message property', async () => {
      mockGetCurrentWeather.mockRejectedValue({});
      mockGetForecast.mockRejectedValue({});

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(result.current.error).toBe('Failed to fetch weather data');
    });

    it('should call getCurrentWeather and getForecast in parallel with city', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('Tokyo');
      });

      expect(mockGetCurrentWeather).toHaveBeenCalledWith('Tokyo', undefined, undefined, 'metric');
      expect(mockGetForecast).toHaveBeenCalledWith('Tokyo', undefined, undefined, 'metric');
    });

    it('should clear previous error on new fetch', async () => {
      // First fetch fails
      mockGetCurrentWeather.mockRejectedValue(new Error('City not found'));
      mockGetForecast.mockRejectedValue(new Error('City not found'));

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('BadCity');
      });

      expect(result.current.error).toBeTruthy();

      // Second fetch succeeds
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(result.current.error).toBeNull();
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // fetchByCoords
  // ──────────────────────────────────────────────────────────────────────────

  describe('fetchByCoords', () => {
    it('should call service with lat/lon (no city)', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCoords(51.5074, -0.1278);
      });

      expect(mockGetCurrentWeather).toHaveBeenCalledWith(
        undefined, 51.5074, -0.1278, 'metric',
      );
      expect(mockGetForecast).toHaveBeenCalledWith(
        undefined, 51.5074, -0.1278, 'metric',
      );
    });

    it('should populate state on success', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCoords(51.5074, -0.1278);
      });

      expect(result.current.current).toEqual(mockCurrentWeather);
      expect(result.current.forecast).toEqual(mockForecast);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // toggleUnits
  // ──────────────────────────────────────────────────────────────────────────

  describe('toggleUnits', () => {
    it('should toggle from metric to imperial', () => {
      const { result } = renderHook(() => useWeather());

      expect(result.current.units).toBe('metric');

      act(() => {
        result.current.toggleUnits();
      });

      expect(result.current.units).toBe('imperial');
    });

    it('should toggle from imperial back to metric', () => {
      const { result } = renderHook(() => useWeather());

      act(() => { result.current.toggleUnits(); });
      expect(result.current.units).toBe('imperial');

      act(() => { result.current.toggleUnits(); });
      expect(result.current.units).toBe('metric');
    });

    it('should use updated units on subsequent fetches', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      // Toggle to imperial
      act(() => { result.current.toggleUnits(); });

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(mockGetCurrentWeather).toHaveBeenCalledWith(
        'London', undefined, undefined, 'imperial',
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getAirQuality uses current weather's lat/lon
  // ──────────────────────────────────────────────────────────────────────────

  describe('air quality coordinates', () => {
    it('should call getAirQuality with lat/lon from current weather response', async () => {
      mockGetCurrentWeather.mockResolvedValue(mockCurrentWeather);
      mockGetForecast.mockResolvedValue(mockForecast);
      mockGetAirQuality.mockResolvedValue(mockAirQuality);

      const { result } = renderHook(() => useWeather());

      await act(async () => {
        await result.current.fetchByCity('London');
      });

      expect(mockGetAirQuality).toHaveBeenCalledWith(
        mockCurrentWeather.lat,
        mockCurrentWeather.lon,
      );
    });
  });
});
