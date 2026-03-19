import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  async getCurrentWeather(
    @Query('city') city?: string,
    @Query('lat') lat?: string,
    @Query('lon') lon?: string,
    @Query('units') units: string = 'metric',
  ) {
    const latNum = lat ? parseFloat(lat) : undefined;
    const lonNum = lon ? parseFloat(lon) : undefined;

    if (!city && (latNum === undefined || lonNum === undefined)) {
      throw new HttpException(
        'Provide city name or lat/lon coordinates',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.weatherService.getCurrentWeather(city, latNum, lonNum, units);
  }

  @Get('forecast')
  async getForecast(
    @Query('city') city?: string,
    @Query('lat') lat?: string,
    @Query('lon') lon?: string,
    @Query('units') units: string = 'metric',
  ) {
    const latNum = lat ? parseFloat(lat) : undefined;
    const lonNum = lon ? parseFloat(lon) : undefined;

    if (!city && (latNum === undefined || lonNum === undefined)) {
      throw new HttpException(
        'Provide city name or lat/lon coordinates',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.weatherService.getForecast(city, latNum, lonNum, units);
  }

  @Get('air-quality')
  async getAirQuality(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
  ) {
    if (!lat || !lon) {
      throw new HttpException(
        'lat and lon coordinates are required',
        HttpStatus.BAD_REQUEST,
      );
    }
    return this.weatherService.getAirQuality(parseFloat(lat), parseFloat(lon));
  }

  @Get('search')
  async searchCities(@Query('q') query: string) {
    if (!query || query.trim().length < 2) {
      return [];
    }
    return this.weatherService.searchCities(query);
  }
}
