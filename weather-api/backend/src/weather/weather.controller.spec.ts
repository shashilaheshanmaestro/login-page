import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { CurrentWeather, ForecastResponse, AirQualityData } from './interfaces/weather.interface';
import { WeatherQueryDto, CoordsQueryDto, CitySearchQueryDto } from './dto/weather-query.dto';

// ────────────────────────────────────────────────────────────────────────────
// Fixture data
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

const mockCitySearchResults = [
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
// Mock WeatherService
// ────────────────────────────────────────────────────────────────────────────

const mockWeatherService = {
  getCurrentWeather: jest.fn(),
  getForecast: jest.fn(),
  getAirQuality: jest.fn(),
  searchCities: jest.fn(),
};

// ────────────────────────────────────────────────────────────────────────────
// Tests
// ────────────────────────────────────────────────────────────────────────────

describe('WeatherController', () => {
  let controller: WeatherController;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WeatherController],
      providers: [
        { provide: WeatherService, useValue: mockWeatherService },
      ],
    }).compile();

    controller = module.get<WeatherController>(WeatherController);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getCurrentWeather
  // ──────────────────────────────────────────────────────────────────────────

  describe('getCurrentWeather', () => {
    it('should call service with city name and return result', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const query: WeatherQueryDto = { city: 'London', units: 'metric' };
      const result = await controller.getCurrentWeather(query);

      expect(mockWeatherService.getCurrentWeather).toHaveBeenCalledWith(
        'London', undefined, undefined, 'metric',
      );
      expect(result).toEqual(mockCurrentWeather);
    });

    it('should call service with coordinates and return result', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const query: WeatherQueryDto = { lat: 51.5074, lon: -0.1278, units: 'metric' };
      const result = await controller.getCurrentWeather(query);

      expect(mockWeatherService.getCurrentWeather).toHaveBeenCalledWith(
        undefined, 51.5074, -0.1278, 'metric',
      );
      expect(result).toEqual(mockCurrentWeather);
    });

    it('should throw BAD_REQUEST when neither city nor coordinates provided', async () => {
      const query: WeatherQueryDto = { units: 'metric' };
      await expect(controller.getCurrentWeather(query)).rejects.toThrow(
        new HttpException(
          'Provide city name or lat/lon coordinates',
          HttpStatus.BAD_REQUEST,
        ),
      );

      expect(mockWeatherService.getCurrentWeather).not.toHaveBeenCalled();
    });

    it('should throw BAD_REQUEST when only lat is provided (no lon)', async () => {
      const query: WeatherQueryDto = { lat: 51.5074, units: 'metric' };
      await expect(controller.getCurrentWeather(query)).rejects.toThrow(
        new HttpException(
          'Provide city name or lat/lon coordinates',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('should use metric as default unit', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const query: WeatherQueryDto = { city: 'London', units: 'metric' };
      await controller.getCurrentWeather(query);

      expect(mockWeatherService.getCurrentWeather).toHaveBeenCalledWith(
        'London', undefined, undefined, 'metric',
      );
    });

    it('should pass imperial units to service', async () => {
      mockWeatherService.getCurrentWeather.mockResolvedValue(mockCurrentWeather);

      const query: WeatherQueryDto = { city: 'London', units: 'imperial' };
      await controller.getCurrentWeather(query);

      expect(mockWeatherService.getCurrentWeather).toHaveBeenCalledWith(
        'London', undefined, undefined, 'imperial',
      );
    });

    it('should propagate HttpException from service', async () => {
      const serviceError = new HttpException('City not found', HttpStatus.NOT_FOUND);
      mockWeatherService.getCurrentWeather.mockRejectedValue(serviceError);

      const query: WeatherQueryDto = { city: 'UnknownCity', units: 'metric' };
      await expect(controller.getCurrentWeather(query)).rejects.toThrow(serviceError);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getForecast
  // ──────────────────────────────────────────────────────────────────────────

  describe('getForecast', () => {
    it('should call service with city and return forecast', async () => {
      mockWeatherService.getForecast.mockResolvedValue(mockForecast);

      const query: WeatherQueryDto = { city: 'London', units: 'metric' };
      const result = await controller.getForecast(query);

      expect(mockWeatherService.getForecast).toHaveBeenCalledWith(
        'London', undefined, undefined, 'metric',
      );
      expect(result).toEqual(mockForecast);
    });

    it('should call service with coordinates', async () => {
      mockWeatherService.getForecast.mockResolvedValue(mockForecast);

      const query: WeatherQueryDto = { lat: 51.5074, lon: -0.1278, units: 'metric' };
      await controller.getForecast(query);

      expect(mockWeatherService.getForecast).toHaveBeenCalledWith(
        undefined, 51.5074, -0.1278, 'metric',
      );
    });

    it('should throw BAD_REQUEST when no location provided', async () => {
      const query: WeatherQueryDto = { units: 'metric' };
      await expect(controller.getForecast(query)).rejects.toThrow(
        new HttpException(
          'Provide city name or lat/lon coordinates',
          HttpStatus.BAD_REQUEST,
        ),
      );

      expect(mockWeatherService.getForecast).not.toHaveBeenCalled();
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // getAirQuality
  // ──────────────────────────────────────────────────────────────────────────

  describe('getAirQuality', () => {
    it('should call service with parsed lat/lon and return result', async () => {
      mockWeatherService.getAirQuality.mockResolvedValue(mockAirQuality);

      const query: CoordsQueryDto = { lat: 51.5074, lon: -0.1278 };
      const result = await controller.getAirQuality(query);

      expect(mockWeatherService.getAirQuality).toHaveBeenCalledWith(51.5074, -0.1278);
      expect(result).toEqual(mockAirQuality);
    });

    it('should propagate service errors', async () => {
      const serviceError = new HttpException(
        'Failed to fetch air quality data',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      mockWeatherService.getAirQuality.mockRejectedValue(serviceError);

      const query: CoordsQueryDto = { lat: 51.5074, lon: -0.1278 };
      await expect(controller.getAirQuality(query)).rejects.toThrow(serviceError);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // searchCities
  // ──────────────────────────────────────────────────────────────────────────

  describe('searchCities', () => {
    it('should call service with query and return results', async () => {
      mockWeatherService.searchCities.mockResolvedValue(mockCitySearchResults);

      const query: CitySearchQueryDto = { q: 'London' };
      const result = await controller.searchCities(query);

      expect(mockWeatherService.searchCities).toHaveBeenCalledWith('London');
      expect(result).toEqual(mockCitySearchResults);
    });

    it('should return empty array for single char query', async () => {
      const query: CitySearchQueryDto = { q: 'L' };
      const result = await controller.searchCities(query);

      expect(result).toEqual([]);
      expect(mockWeatherService.searchCities).not.toHaveBeenCalled();
    });

    it('should return empty array for empty query', async () => {
      const query: CitySearchQueryDto = { q: '' };
      const result = await controller.searchCities(query);

      expect(result).toEqual([]);
      expect(mockWeatherService.searchCities).not.toHaveBeenCalled();
    });

    it('should call service for query of exactly 2 characters', async () => {
      mockWeatherService.searchCities.mockResolvedValue([]);

      const query: CitySearchQueryDto = { q: 'Lo' };
      await controller.searchCities(query);

      expect(mockWeatherService.searchCities).toHaveBeenCalledWith('Lo');
    });

    it('should propagate service errors', async () => {
      const serviceError = new HttpException(
        'Failed to search cities',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      mockWeatherService.searchCities.mockRejectedValue(serviceError);

      const query: CitySearchQueryDto = { q: 'London' };
      await expect(controller.searchCities(query)).rejects.toThrow(serviceError);
    });
  });
});
