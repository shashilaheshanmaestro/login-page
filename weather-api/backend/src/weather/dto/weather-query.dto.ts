export class WeatherQueryDto {
  city?: string;
  lat?: number;
  lon?: number;
  units?: 'metric' | 'imperial' | 'standard';
}
