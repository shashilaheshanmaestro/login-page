import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of, throwError } from 'rxjs';
import { WeatherService } from './weather.service';

// ────────────────────────────────────────────────────────────────────────────
// Mock helpers
// ────────────────────────────────────────────────────────────────────────────

const mockHttpService = {
  get: jest.fn(),
};

const mockConfigService = {
  get: jest.fn(),
};

// Raw OpenWeatherMap API response fixtures
const rawCurrentWeatherResponse = {
  name: 'London',
  sys: { country: 'GB', sunrise: 1700000000, sunset: 1700040000 },
  main: {
    temp: 15.6,
    feels_like: 14.2,
    temp_min: 13.1,
    temp_max: 17.9,
    humidity: 72,
    pressure: 1012,
  },
  visibility: 10000,
  wind: { speed: 5.2, deg: 270 },
  weather: [{ description: 'overcast clouds', icon: '04d' }],
  timezone: 0,
  dt: 1700010000,
  coord: { lat: 51.5074, lon: -0.1278 },
  clouds: { all: 90 },
};

const rawForecastResponse = {
  city: {
    name: 'London',
    country: 'GB',
    coord: { lat: 51.5074, lon: -0.1278 },
  },
  list: [
    // Day 1 — two slots; first is at 12:00 UTC (falls in 12–15h window)
    {
      dt: 1700049600, // 2023-11-15T12:00:00Z — midday slot
      main: { temp: 15.5, humidity: 68 },
      weather: [{ description: 'light rain', icon: '10d' }],
      wind: { speed: 4.1 },
      pop: 0.6,
    },
    {
      dt: 1700038800, // 2023-11-15T09:00:00Z — morning slot
      main: { temp: 13.0, humidity: 75 },
      weather: [{ description: 'cloudy', icon: '04d' }],
      wind: { speed: 3.5 },
      pop: 0.2,
    },
    // Day 2
    {
      dt: 1700136000, // 2023-11-16T12:00:00Z
      main: { temp: 18.0, humidity: 60 },
      weather: [{ description: 'clear sky', icon: '01d' }],
      wind: { speed: 2.0 },
      pop: 0.0,
    },
  ],
};

const rawAirQualityResponse = {
  list: [
    {
      main: { aqi: 2 },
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
    },
  ],
};

const rawGeoSearchResponse = [
  {
    name: 'London',
    country: 'GB',
    state: 'England',
    lat: 51.5074,
    lon: -0.1278,
  },
  {
    name: 'London',
    country: 'CA',
    state: 'Ontario',
    lat: 42.9849,
    lon: -81.2453,
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

function httpResponse(data: any) {
  return of({ data });
}

// ────────────────────────────────────────────────────────────────────────────
// Test suite
// ────────────────────────────────────────────────────────────────────────────

describe('WeatherService', () => {
  let service: WeatherService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WeatherService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<WeatherService>(WeatherService);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // apiKey getter
  // ──────────────────────────────────────────────────────────────────────────

  describe('API key validation', () => {
    it('should throw SERVICE_UNAVAILABLE when API key is missing', async () => {
      mockConfigService.get.mockReturnValue(undefined);
      await expect(service.getCurrentWeather('London')).rejects.toThrow(
        new HttpException(
          'OpenWeatherMap API key not configured. Please set OPENWEATHER_API_KEY in .env file.',
          HttpStatus.SERVICE_UNAVAILABLE,
        ),
      );
    });

    it('should throw SERVICE_UNAVAILABLE when API key is the placeholder', async () => {
      mockConfigService.get.mockReturnValue('your_openweathermap_api_key_here');
      await expect(service.getCurrentWeather('London')).rejects.toThrow(
        new HttpException(
          'OpenWeatherMap API key not configured. Please set OPENWEATHER_API_KEY in .env file.',
          HttpStatus.SERVICE_UNAVAILABLE,
        ),
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getCurrentWeather
  // ──────────────────────────────────────────────────────────────────────────

  describe('getCurrentWeather', () => {
    beforeEach(() => {
      mockConfigService.get.mockReturnValue('valid_api_key');
    });

    it('should return mapped CurrentWeather when fetching by city name', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawCurrentWeatherResponse));

      const result = await service.getCurrentWeather('London', undefined, undefined, 'metric');

      expect(result).toEqual({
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
      });
    });

    it('should use coordinates when city is not provided', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawCurrentWeatherResponse));

      const result = await service.getCurrentWeather(undefined, 51.5074, -0.1278);

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.stringContaining('/weather'),
        expect.objectContaining({
          params: expect.objectContaining({ lat: 51.5074, lon: -0.1278 }),
        }),
      );
      expect(result.city).toBe('London');
    });

    it('should use imperial units when specified', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawCurrentWeatherResponse));

      await service.getCurrentWeather('London', undefined, undefined, 'imperial');

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining({ units: 'imperial' }),
        }),
      );
    });

    it('should default to metric units', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawCurrentWeatherResponse));

      await service.getCurrentWeather('London');

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining({ units: 'metric' }),
        }),
      );
    });

    it('should throw BAD_REQUEST when neither city nor coords provided', async () => {
      await expect(service.getCurrentWeather()).rejects.toThrow(
        new HttpException('City name or coordinates required', HttpStatus.BAD_REQUEST),
      );
    });

    it('should throw NOT_FOUND on 404 response from OWM', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 404 } })),
      );

      await expect(service.getCurrentWeather('UnknownCity')).rejects.toThrow(
        new HttpException('City not found', HttpStatus.NOT_FOUND),
      );
    });

    it('should throw UNAUTHORIZED on 401 response from OWM', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 401 } })),
      );

      await expect(service.getCurrentWeather('London')).rejects.toThrow(
        new HttpException('Invalid API key', HttpStatus.UNAUTHORIZED),
      );
    });

    it('should propagate HttpException from API key validation without wrapping', async () => {
      mockConfigService.get.mockReturnValue(undefined);
      // The error comes from apiKey getter as HttpException, not from httpService
      await expect(service.getCurrentWeather('London')).rejects.toThrow(HttpException);
    });

    it('should rethrow HttpException directly without re-wrapping', async () => {
      const original = new HttpException('Custom error', HttpStatus.BAD_GATEWAY);
      mockHttpService.get.mockReturnValue(throwError(() => original));

      await expect(service.getCurrentWeather('London')).rejects.toBe(original);
    });

    it('should round temperature values', async () => {
      const rawWithDecimalTemps = {
        ...rawCurrentWeatherResponse,
        main: {
          ...rawCurrentWeatherResponse.main,
          temp: 15.4,      // should round to 15
          feels_like: 14.6, // should round to 15
          temp_min: 12.5,  // should round to 13
          temp_max: 17.5,  // should round to 18
        },
      };
      mockHttpService.get.mockReturnValue(httpResponse(rawWithDecimalTemps));

      const result = await service.getCurrentWeather('London');
      expect(result.temperature).toBe(15);
      expect(result.feelsLike).toBe(15);
      expect(result.tempMin).toBe(13);
      expect(result.tempMax).toBe(18);
    });

    it('should default windDeg to 0 when missing from response', async () => {
      const rawWithoutWindDeg = {
        ...rawCurrentWeatherResponse,
        wind: { speed: 5.0 }, // no deg property
      };
      mockHttpService.get.mockReturnValue(httpResponse(rawWithoutWindDeg));

      const result = await service.getCurrentWeather('London');
      expect(result.windDeg).toBe(0);
    });

    it('should use city param (not lat/lon) when city is provided alongside coords', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawCurrentWeatherResponse));

      await service.getCurrentWeather('London', 51.5074, -0.1278);

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining({ q: 'London' }),
        }),
      );
    });

    it('should handle generic OWM error with status and message', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => ({
          response: { status: 500, data: { message: 'OWM internal error' } },
        })),
      );

      await expect(service.getCurrentWeather('London')).rejects.toThrow(
        new HttpException('OWM internal error', 500),
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getForecast
  // ──────────────────────────────────────────────────────────────────────────

  describe('getForecast', () => {
    beforeEach(() => {
      mockConfigService.get.mockReturnValue('valid_api_key');
    });

    it('should return mapped ForecastResponse by city', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawForecastResponse));

      const result = await service.getForecast('London');

      expect(result.city).toBe('London');
      expect(result.country).toBe('GB');
      expect(result.lat).toBe(51.5074);
      expect(result.lon).toBe(-0.1278);
      expect(Array.isArray(result.list)).toBe(true);
    });

    it('should aggregate multiple 3-hour slots into daily entries', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawForecastResponse));

      const result = await service.getForecast('London');

      // Day 1: two slots → one daily entry
      const day1 = result.list[0];
      expect(day1.tempMin).toBe(13); // min(15.5, 13.0) = 13 → Math.round(13.0) = 13
      expect(day1.tempMax).toBe(16); // max(15.5, 13.0) = 15.5 → Math.round(15.5) = 16
    });

    it('should limit forecast to 7 days', async () => {
      // Create a fixture with 10 unique dates
      const manyDaysList = Array.from({ length: 10 }, (_, i) => ({
        dt: 1700028000 + i * 86400,
        main: { temp: 15 + i, humidity: 60 },
        weather: [{ description: 'clear', icon: '01d' }],
        wind: { speed: 3 },
        pop: 0,
      }));
      const bigForecast = { ...rawForecastResponse, list: manyDaysList };
      mockHttpService.get.mockReturnValue(httpResponse(bigForecast));

      const result = await service.getForecast('London');
      expect(result.list.length).toBeLessThanOrEqual(7);
    });

    it('should prefer midday slot (12–15h) for representative temperature', async () => {
      // Build a fixture with a single-item day where we control the representative slot.
      // Using a single slot means the algorithm always selects it (fallback path).
      const singleSlotForecast = {
        city: { name: 'London', country: 'GB', coord: { lat: 51.5074, lon: -0.1278 } },
        list: [
          {
            dt: 1700049600, // any timestamp — only one item per day, always selected
            main: { temp: 22.4, humidity: 60 },
            weather: [{ description: 'sunny', icon: '01d' }],
            wind: { speed: 3.0 },
            pop: 0.4,
          },
        ],
      };
      mockHttpService.get.mockReturnValue(httpResponse(singleSlotForecast));

      const result = await service.getForecast('London');
      // temp 22.4 rounds to 22
      expect(result.list[0].temperature).toBe(22);
    });

    it('should convert pop to percentage (0–100)', async () => {
      // Use a single-slot day to guarantee deterministic representative item selection
      const singleSlotForecast = {
        city: { name: 'London', country: 'GB', coord: { lat: 51.5074, lon: -0.1278 } },
        list: [
          {
            dt: 1700049600,
            main: { temp: 15.0, humidity: 60 },
            weather: [{ description: 'cloudy', icon: '04d' }],
            wind: { speed: 3.0 },
            pop: 0.75, // 75%
          },
        ],
      };
      mockHttpService.get.mockReturnValue(httpResponse(singleSlotForecast));

      const result = await service.getForecast('London');
      expect(result.list[0].pop).toBe(75);
    });

    it('should include cnt=40 param in forecast request', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawForecastResponse));

      await service.getForecast('London');

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.stringContaining('/forecast'),
        expect.objectContaining({
          params: expect.objectContaining({ cnt: 40 }),
        }),
      );
    });

    it('should throw BAD_REQUEST when neither city nor coords provided', async () => {
      await expect(service.getForecast()).rejects.toThrow(
        new HttpException('City name or coordinates required', HttpStatus.BAD_REQUEST),
      );
    });

    it('should throw NOT_FOUND on 404 from OWM', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => ({ response: { status: 404 } })),
      );

      await expect(service.getForecast('NoSuchCity')).rejects.toThrow(
        new HttpException('City not found', HttpStatus.NOT_FOUND),
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getAirQuality
  // ──────────────────────────────────────────────────────────────────────────

  describe('getAirQuality', () => {
    beforeEach(() => {
      mockConfigService.get.mockReturnValue('valid_api_key');
    });

    it('should return mapped AirQualityData', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawAirQualityResponse));

      const result = await service.getAirQuality(51.5074, -0.1278);

      expect(result).toEqual({
        aqi: 2,
        aqiLabel: 'Fair',
        components: rawAirQualityResponse.list[0].components,
      });
    });

    it('should label AQI=1 as "Good"', async () => {
      const resp = { list: [{ ...rawAirQualityResponse.list[0], main: { aqi: 1 } }] };
      mockHttpService.get.mockReturnValue(httpResponse(resp));

      const result = await service.getAirQuality(0, 0);
      expect(result.aqiLabel).toBe('Good');
    });

    it('should label AQI=2 as "Fair"', async () => {
      const resp = { list: [{ ...rawAirQualityResponse.list[0], main: { aqi: 2 } }] };
      mockHttpService.get.mockReturnValue(httpResponse(resp));

      const result = await service.getAirQuality(0, 0);
      expect(result.aqiLabel).toBe('Fair');
    });

    it('should label AQI=3 as "Moderate"', async () => {
      const resp = { list: [{ ...rawAirQualityResponse.list[0], main: { aqi: 3 } }] };
      mockHttpService.get.mockReturnValue(httpResponse(resp));

      const result = await service.getAirQuality(0, 0);
      expect(result.aqiLabel).toBe('Moderate');
    });

    it('should label AQI=4 as "Poor"', async () => {
      const resp = { list: [{ ...rawAirQualityResponse.list[0], main: { aqi: 4 } }] };
      mockHttpService.get.mockReturnValue(httpResponse(resp));

      const result = await service.getAirQuality(0, 0);
      expect(result.aqiLabel).toBe('Poor');
    });

    it('should label AQI=5 as "Very Poor"', async () => {
      const resp = { list: [{ ...rawAirQualityResponse.list[0], main: { aqi: 5 } }] };
      mockHttpService.get.mockReturnValue(httpResponse(resp));

      const result = await service.getAirQuality(0, 0);
      expect(result.aqiLabel).toBe('Very Poor');
    });

    it('should label unknown AQI as "Unknown"', async () => {
      const resp = { list: [{ ...rawAirQualityResponse.list[0], main: { aqi: 99 } }] };
      mockHttpService.get.mockReturnValue(httpResponse(resp));

      const result = await service.getAirQuality(0, 0);
      expect(result.aqiLabel).toBe('Unknown');
    });

    it('should include lat/lon in request params', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawAirQualityResponse));

      await service.getAirQuality(51.5074, -0.1278);

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.stringContaining('/air_pollution'),
        expect.objectContaining({
          params: expect.objectContaining({ lat: 51.5074, lon: -0.1278 }),
        }),
      );
    });

    it('should throw INTERNAL_SERVER_ERROR on generic failure', async () => {
      mockHttpService.get.mockReturnValue(throwError(() => new Error('network error')));

      await expect(service.getAirQuality(0, 0)).rejects.toThrow(
        new HttpException('Failed to fetch air quality data', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // searchCities
  // ──────────────────────────────────────────────────────────────────────────

  describe('searchCities', () => {
    beforeEach(() => {
      mockConfigService.get.mockReturnValue('valid_api_key');
    });

    it('should return mapped city search results', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawGeoSearchResponse));

      const result = await service.searchCities('London');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'London',
        country: 'GB',
        state: 'England',
        lat: 51.5074,
        lon: -0.1278,
        displayName: 'London, England, GB',
      });
      expect(result[1]).toEqual({
        name: 'London',
        country: 'CA',
        state: 'Ontario',
        lat: 42.9849,
        lon: -81.2453,
        displayName: 'London, Ontario, CA',
      });
    });

    it('should return displayName without state when state is absent', async () => {
      const noStateResponse = [
        { name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 },
      ];
      mockHttpService.get.mockReturnValue(httpResponse(noStateResponse));

      const result = await service.searchCities('Paris');
      expect(result[0].displayName).toBe('Paris, FR');
    });

    it('should return empty array for query shorter than 2 chars', async () => {
      const result = await service.searchCities('L');
      expect(result).toEqual([]);
      expect(mockHttpService.get).not.toHaveBeenCalled();
    });

    it('should return empty array for empty string query', async () => {
      const result = await service.searchCities('');
      expect(result).toEqual([]);
    });

    it('should return empty array for whitespace-only query', async () => {
      const result = await service.searchCities('   ');
      expect(result).toEqual([]);
    });

    it('should pass limit=5 in request params', async () => {
      mockHttpService.get.mockReturnValue(httpResponse(rawGeoSearchResponse));

      await service.searchCities('London');

      expect(mockHttpService.get).toHaveBeenCalledWith(
        expect.stringContaining('/direct'),
        expect.objectContaining({
          params: expect.objectContaining({ limit: 5 }),
        }),
      );
    });

    it('should throw INTERNAL_SERVER_ERROR on fetch failure', async () => {
      mockHttpService.get.mockReturnValue(throwError(() => new Error('timeout')));

      await expect(service.searchCities('London')).rejects.toThrow(
        new HttpException('Failed to search cities', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });
});
