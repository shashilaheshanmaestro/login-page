import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { WeatherService } from '../src/weather/weather.service';
import { CurrentWeather, ForecastResponse, AirQualityData } from '../src/weather/interfaces/weather.interface';

// ────────────────────────────────────────────────────────────────────────────
// Fixtures
// ────────────────────────────────────────────────────────────────────────────

const mockCurrentWeather: CurrentWeather = {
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

const mockForecast: ForecastResponse = {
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

const mockAirQuality: AirQualityData = {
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
// E2E Suite
// ────────────────────────────────────────────────────────────────────────────

describe('Weather API (e2e)', () => {
  let app: INestApplication;
  let weatherService: WeatherService;

  const mockWeatherService = {
    getCurrentWeather: jest.fn(),
    getForecast: jest.fn(),
    getAirQuality: jest.fn(),
    searchCities: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(WeatherService)
      .useValue(mockWeatherService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // GET /api/weather/current
  // ──────────────────────────────────────────────────────────────────────────

  describe('GET /api/weather/current', () => {
    it('should return 200 with weather data for valid city', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const response = await request(app.getHttpServer())
        .get('/api/weather/current')
        .query({ city: 'London', units: 'metric' });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        city: 'London',
        country: 'GB',
        temperature: 16,
      });
    });

    it('should return 200 with weather data for valid coordinates', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const response = await request(app.getHttpServer())
        .get('/api/weather/current')
        .query({ lat: '51.5074', lon: '-0.1278', units: 'metric' });

      expect(response.status).toBe(200);
      expect(response.body.city).toBe('London');
    });

    it('should return 400 when no location params provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/current');

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Provide city name or lat/lon coordinates');
    });

    it('should return 400 when only lat is provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/current')
        .query({ lat: '51.5074' });

      expect(response.status).toBe(400);
    });

    it('should return 404 when service throws NOT_FOUND', async () => {
      const { HttpException, HttpStatus } = await import('@nestjs/common');
      mockWeatherService.getCurrentWeather.mockRejectedValue(
        new HttpException('City not found', HttpStatus.NOT_FOUND),
      );

      const response = await request(app.getHttpServer())
        .get('/api/weather/current')
        .query({ city: 'NoSuchCity' });

      expect(response.status).toBe(404);
    });

    it('should return 503 when API key is not configured', async () => {
      const { HttpException, HttpStatus } = await import('@nestjs/common');
      mockWeatherService.getCurrentWeather.mockRejectedValue(
        new HttpException(
          'OpenWeatherMap API key not configured',
          HttpStatus.SERVICE_UNAVAILABLE,
        ),
      );

      const response = await request(app.getHttpServer())
        .get('/api/weather/current')
        .query({ city: 'London' });

      expect(response.status).toBe(503);
    });

    it('should accept imperial units', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const response = await request(app.getHttpServer())
        .get('/api/weather/current')
        .query({ city: 'London', units: 'imperial' });

      expect(response.status).toBe(200);
      expect(mockWeatherService.getCurrentWeather).toHaveBeenCalledWith(
        'London', undefined, undefined, 'imperial',
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // GET /api/weather/forecast
  // ──────────────────────────────────────────────────────────────────────────

  describe('GET /api/weather/forecast', () => {
    it('should return 200 with forecast data for valid city', async () => {
      mockWeatherService.getForecast.mockResolvedValue(mockForecast);

      const response = await request(app.getHttpServer())
        .get('/api/weather/forecast')
        .query({ city: 'London' });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        city: 'London',
        list: expect.any(Array),
      });
    });

    it('should return 200 with forecast for coordinates', async () => {
      mockWeatherService.getForecast.mockResolvedValue(mockForecast);

      const response = await request(app.getHttpServer())
        .get('/api/weather/forecast')
        .query({ lat: '51.5074', lon: '-0.1278' });

      expect(response.status).toBe(200);
    });

    it('should return 400 when no location provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/forecast');

      expect(response.status).toBe(400);
    });

    it('should return 404 when city not found', async () => {
      const { HttpException, HttpStatus } = await import('@nestjs/common');
      mockWeatherService.getForecast.mockRejectedValue(
        new HttpException('City not found', HttpStatus.NOT_FOUND),
      );

      const response = await request(app.getHttpServer())
        .get('/api/weather/forecast')
        .query({ city: 'UnknownCity' });

      expect(response.status).toBe(404);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // GET /api/weather/air-quality
  // ──────────────────────────────────────────────────────────────────────────

  describe('GET /api/weather/air-quality', () => {
    it('should return 200 with air quality data for valid coordinates', async () => {
      mockWeatherService.getAirQuality.mockResolvedValue(mockAirQuality);

      const response = await request(app.getHttpServer())
        .get('/api/weather/air-quality')
        .query({ lat: '51.5074', lon: '-0.1278' });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        aqi: 2,
        aqiLabel: 'Fair',
      });
    });

    it('should return 400 when lat is missing', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/air-quality')
        .query({ lon: '-0.1278' });

      expect(response.status).toBe(400);
    });

    it('should return 400 when lon is missing', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/air-quality')
        .query({ lat: '51.5074' });

      expect(response.status).toBe(400);
    });

    it('should return 400 when both coords are missing', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/air-quality');

      expect(response.status).toBe(400);
    });

    it('should pass parsed float coordinates to service', async () => {
      mockWeatherService.getAirQuality.mockResolvedValue(mockAirQuality);

      await request(app.getHttpServer())
        .get('/api/weather/air-quality')
        .query({ lat: '51.5074', lon: '-0.1278' });

      expect(mockWeatherService.getAirQuality).toHaveBeenCalledWith(51.5074, -0.1278);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // GET /api/weather/search
  // ──────────────────────────────────────────────────────────────────────────

  describe('GET /api/weather/search', () => {
    it('should return 200 with city results for valid query', async () => {
      mockWeatherService.searchCities.mockResolvedValue(mockSearchResults);

      const response = await request(app.getHttpServer())
        .get('/api/weather/search')
        .query({ q: 'London' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockSearchResults);
    });

    it('should return 200 with empty array for single-character query', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/search')
        .query({ q: 'L' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
      expect(mockWeatherService.searchCities).not.toHaveBeenCalled();
    });

    it('should return 200 with empty array for empty query', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/search')
        .query({ q: '' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return 200 with empty array for missing query', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/weather/search');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should call service for query with 2+ characters', async () => {
      mockWeatherService.searchCities.mockResolvedValue(mockSearchResults);

      await request(app.getHttpServer())
        .get('/api/weather/search')
        .query({ q: 'Lo' });

      expect(mockWeatherService.searchCities).toHaveBeenCalledWith('Lo');
    });
  });
});
