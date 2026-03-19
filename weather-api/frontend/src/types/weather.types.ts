export interface CurrentWeather {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  visibility: number;
  windSpeed: number;
  windDeg: number;
  description: string;
  icon: string;
  sunrise: number;
  sunset: number;
  timezone: number;
  dt: number;
  lat: number;
  lon: number;
  clouds: number;
  uvIndex?: number;
}

export interface ForecastItem {
  dt: number;
  date: string;
  tempMin: number;
  tempMax: number;
  temperature: number;
  humidity: number;
  description: string;
  icon: string;
  windSpeed: number;
  pop: number;
}

export interface ForecastResponse {
  city: string;
  country: string;
  lat: number;
  lon: number;
  list: ForecastItem[];
}

export interface AirQualityData {
  aqi: number;
  aqiLabel: string;
  components: {
    co: number;
    no: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
    nh3: number;
  };
}

export interface CitySearchResult {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
  displayName: string;
}

export type TemperatureUnit = 'metric' | 'imperial';
