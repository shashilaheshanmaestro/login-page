import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { WeatherService } from './weather.service';
import { WeatherQueryDto, CoordsQueryDto, CitySearchQueryDto } from './dto/weather-query.dto';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  async getCurrentWeather(@Query() query: WeatherQueryDto) {
    const { city, lat, lon, units } = query;

    if (!city && (lat === undefined || lon === undefined)) {
      throw new HttpException(
        'Provide city name or lat/lon coordinates',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.weatherService.getCurrentWeather(city, lat, lon, units);
  }

  @Get('forecast')
  async getForecast(@Query() query: WeatherQueryDto) {
    const { city, lat, lon, units } = query;

    if (!city && (lat === undefined || lon === undefined)) {
      throw new HttpException(
        'Provide city name or lat/lon coordinates',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.weatherService.getForecast(city, lat, lon, units);
  }

  @Get('air-quality')
  async getAirQuality(@Query() query: CoordsQueryDto) {
    const { lat, lon } = query;
    return this.weatherService.getAirQuality(lat, lon);
  }

  @Get('search')
  async searchCities(@Query() query: CitySearchQueryDto) {
    if (!query.q || query.q.trim().length < 2) {
      return [];
    }
    return this.weatherService.searchCities(query.q);
  }
}
