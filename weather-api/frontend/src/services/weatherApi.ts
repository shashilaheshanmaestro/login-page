import axios from 'axios';
import {
  CurrentWeather,
  ForecastResponse,
  AirQualityData,
  CitySearchResult,
  TemperatureUnit,
} from '../types/weather.types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export const weatherApi = {
  async getCurrentWeather(
    city?: string,
    lat?: number,
    lon?: number,
    units: TemperatureUnit = 'metric',
  ): Promise<CurrentWeather> {
    const params: Record<string, any> = { units };
    if (city) params.city = city;
    if (lat !== undefined) params.lat = lat;
    if (lon !== undefined) params.lon = lon;

    const { data } = await api.get<CurrentWeather>('/weather/current', { params });
    return data;
  },

  async getForecast(
    city?: string,
    lat?: number,
    lon?: number,
    units: TemperatureUnit = 'metric',
  ): Promise<ForecastResponse> {
    const params: Record<string, any> = { units };
    if (city) params.city = city;
    if (lat !== undefined) params.lat = lat;
    if (lon !== undefined) params.lon = lon;

    const { data } = await api.get<ForecastResponse>('/weather/forecast', { params });
    return data;
  },

  async getAirQuality(lat: number, lon: number): Promise<AirQualityData> {
    const { data } = await api.get<AirQualityData>('/weather/air-quality', {
      params: { lat, lon },
    });
    return data;
  },

  async searchCities(query: string): Promise<CitySearchResult[]> {
    const { data } = await api.get<CitySearchResult[]>('/weather/search', {
      params: { q: query },
    });
    return data;
  },
};
