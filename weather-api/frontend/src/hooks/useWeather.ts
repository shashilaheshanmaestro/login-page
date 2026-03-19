import { useState, useCallback } from 'react';
import { weatherApi } from '../services/weatherApi';
import {
  CurrentWeather,
  ForecastResponse,
  AirQualityData,
  TemperatureUnit,
} from '../types/weather.types';

interface WeatherState {
  current: CurrentWeather | null;
  forecast: ForecastResponse | null;
  airQuality: AirQualityData | null;
  loading: boolean;
  error: string | null;
}

export function useWeather() {
  const [state, setState] = useState<WeatherState>({
    current: null,
    forecast: null,
    airQuality: null,
    loading: false,
    error: null,
  });

  const [units, setUnits] = useState<TemperatureUnit>('metric');

  const fetchWeather = useCallback(
    async (city?: string, lat?: number, lon?: number) => {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const [current, forecast] = await Promise.all([
          weatherApi.getCurrentWeather(city, lat, lon, units),
          weatherApi.getForecast(city, lat, lon, units),
        ]);

        let airQuality: AirQualityData | null = null;
        try {
          airQuality = await weatherApi.getAirQuality(current.lat, current.lon);
        } catch {
          // Air quality is optional
        }

        setState({
          current,
          forecast,
          airQuality,
          loading: false,
          error: null,
        });
      } catch (err: any) {
        const message =
          err.response?.data?.message ||
          err.message ||
          'Failed to fetch weather data';
        setState((prev) => ({
          ...prev,
          loading: false,
          error: message,
        }));
      }
    },
    [units],
  );

  const fetchByCity = useCallback(
    (city: string) => fetchWeather(city),
    [fetchWeather],
  );

  const fetchByCoords = useCallback(
    (lat: number, lon: number) => fetchWeather(undefined, lat, lon),
    [fetchWeather],
  );

  const toggleUnits = useCallback(() => {
    setUnits((prev) => (prev === 'metric' ? 'imperial' : 'metric'));
  }, []);

  return {
    ...state,
    units,
    fetchByCity,
    fetchByCoords,
    toggleUnits,
  };
}
