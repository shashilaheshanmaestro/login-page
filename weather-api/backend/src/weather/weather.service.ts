import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { CurrentWeather, ForecastResponse, AirQualityData } from './interfaces/weather.interface';

/** Narrow an unknown catch value to an Axios-like error shape */
function toAxiosError(err: unknown): {
  response?: { status?: number; data?: { message?: string } };
} {
  return err as { response?: { status?: number; data?: { message?: string } } };
}

@Injectable()
export class WeatherService {
  private readonly BASE_URL = 'https://api.openweathermap.org/data/2.5';
  private readonly GEO_URL = 'https://api.openweathermap.org/geo/1.0';

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private get apiKey(): string {
    const key = this.configService.get<string>('OPENWEATHER_API_KEY');
    if (!key || key === 'your_openweathermap_api_key_here') {
      throw new HttpException(
        'OpenWeatherMap API key not configured. Please set OPENWEATHER_API_KEY in .env file.',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
    return key;
  }

  async getCurrentWeather(
    city?: string,
    lat?: number,
    lon?: number,
    units: string = 'metric',
  ): Promise<CurrentWeather> {
    const params: Record<string, any> = {
      appid: this.apiKey,
      units,
    };

    if (city) {
      params.q = city;
    } else if (lat !== undefined && lon !== undefined) {
      params.lat = lat;
      params.lon = lon;
    } else {
      throw new HttpException('City name or coordinates required', HttpStatus.BAD_REQUEST);
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.BASE_URL}/weather`, { params }),
      );

      return this.mapCurrentWeather(data);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      const error = toAxiosError(err);
      if (error.response?.status === 404) {
        throw new HttpException('City not found', HttpStatus.NOT_FOUND);
      }
      if (error.response?.status === 401) {
        throw new HttpException('Invalid API key', HttpStatus.UNAUTHORIZED);
      }
      throw new HttpException(
        error.response?.data?.message || 'Failed to fetch weather data',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getForecast(
    city?: string,
    lat?: number,
    lon?: number,
    units: string = 'metric',
  ): Promise<ForecastResponse> {
    const params: Record<string, any> = {
      appid: this.apiKey,
      units,
      cnt: 40,
    };

    if (city) {
      params.q = city;
    } else if (lat !== undefined && lon !== undefined) {
      params.lat = lat;
      params.lon = lon;
    } else {
      throw new HttpException('City name or coordinates required', HttpStatus.BAD_REQUEST);
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.BASE_URL}/forecast`, { params }),
      );

      return this.mapForecast(data);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      const error = toAxiosError(err);
      if (error.response?.status === 404) {
        throw new HttpException('City not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        error.response?.data?.message || 'Failed to fetch forecast data',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAirQuality(lat: number, lon: number): Promise<AirQualityData> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.BASE_URL}/air_pollution`, {
          params: { lat, lon, appid: this.apiKey },
        }),
      );

      const item = data.list[0];
      const aqi = item.main.aqi;
      const aqiLabels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

      return {
        aqi,
        aqiLabel: aqiLabels[aqi] || 'Unknown',
        components: item.components,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Failed to fetch air quality data',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async searchCities(query: string): Promise<any[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.GEO_URL}/direct`, {
          params: {
            q: query,
            limit: 5,
            appid: this.apiKey,
          },
        }),
      );

      return data.map((item: any) => ({
        name: item.name,
        country: item.country,
        state: item.state,
        lat: item.lat,
        lon: item.lon,
        displayName: item.state
          ? `${item.name}, ${item.state}, ${item.country}`
          : `${item.name}, ${item.country}`,
      }));
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        'Failed to search cities',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private mapCurrentWeather(data: any): CurrentWeather {
    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      tempMin: Math.round(data.main.temp_min),
      tempMax: Math.round(data.main.temp_max),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      visibility: data.visibility,
      windSpeed: data.wind.speed,
      windDeg: data.wind.deg || 0,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      timezone: data.timezone,
      dt: data.dt,
      lat: data.coord.lat,
      lon: data.coord.lon,
      clouds: data.clouds.all,
    };
  }

  private mapForecast(data: any): ForecastResponse {
    const dailyMap = new Map<string, any[]>();

    data.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, []);
      }
      dailyMap.get(date)!.push(item);
    });

    const dailyList: any[] = [];
    dailyMap.forEach((items, date) => {
      const temps = items.map((i) => i.main.temp);
      const middayItem = items.find((i) => {
        const hour = new Date(i.dt * 1000).getHours();
        return hour >= 12 && hour <= 15;
      }) || items[Math.floor(items.length / 2)];

      dailyList.push({
        dt: middayItem.dt,
        date,
        tempMin: Math.round(Math.min(...temps)),
        tempMax: Math.round(Math.max(...temps)),
        temperature: Math.round(middayItem.main.temp),
        humidity: middayItem.main.humidity,
        description: middayItem.weather[0].description,
        icon: middayItem.weather[0].icon,
        windSpeed: middayItem.wind.speed,
        pop: Math.round((middayItem.pop || 0) * 100),
      });
    });

    return {
      city: data.city.name,
      country: data.city.country,
      lat: data.city.coord.lat,
      lon: data.city.coord.lon,
      list: dailyList.slice(0, 7),
    };
  }
}
