import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Divider,
  Stack,
} from '@mui/material';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import AirIcon from '@mui/icons-material/Air';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CompressIcon from '@mui/icons-material/Compress';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import NightsStayIcon from '@mui/icons-material/NightsStay';
import CloudIcon from '@mui/icons-material/Cloud';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import { CurrentWeather } from '../types/weather.types';

interface Props {
  weather: CurrentWeather;
  units: 'metric' | 'imperial';
}

const getWeatherBackground = (icon: string): string => {
  const code = icon.slice(0, 2);
  const backgrounds: Record<string, string> = {
    '01': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)',
    '02': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #1e3a5f 100%)',
    '03': 'linear-gradient(135deg, #1c2333 0%, #2d3748 50%, #3d4a5c 100%)',
    '04': 'linear-gradient(135deg, #1a1a2e 0%, #232b3e 50%, #2d3a4a 100%)',
    '09': 'linear-gradient(135deg, #0d1b2a 0%, #1b2a3b 50%, #2a3f55 100%)',
    '10': 'linear-gradient(135deg, #0d1b2a 0%, #1b2a3b 50%, #2a3f55 100%)',
    '11': 'linear-gradient(135deg, #0d0d1a 0%, #1a1a2e 50%, #2d1b4e 100%)',
    '13': 'linear-gradient(135deg, #1a2a3a 0%, #2a3a4a 50%, #3a4a5a 100%)',
    '50': 'linear-gradient(135deg, #1a1a2e 0%, #2d2d4a 50%, #3d3d5a 100%)',
  };
  return backgrounds[code] || backgrounds['01'];
};

const formatTime = (timestamp: number, timezone: number): string => {
  const date = new Date((timestamp + timezone) * 1000);
  const hours = date.getUTCHours().toString().padStart(2, '0');
  const minutes = date.getUTCMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

const getWindDirection = (deg: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(deg / 45) % 8];
};

export const CurrentWeatherCard: React.FC<Props> = ({ weather, units }) => {
  const unitSymbol = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'm/s' : 'mph';
  const bg = getWeatherBackground(weather.icon);

  const stats = [
    {
      icon: <WaterDropIcon sx={{ fontSize: 20, color: '#60a5fa' }} />,
      label: 'Humidity',
      value: `${weather.humidity}%`,
    },
    {
      icon: <AirIcon sx={{ fontSize: 20, color: '#60a5fa' }} />,
      label: 'Wind',
      value: `${weather.windSpeed} ${speedUnit} ${getWindDirection(weather.windDeg)}`,
    },
    {
      icon: <VisibilityIcon sx={{ fontSize: 20, color: '#60a5fa' }} />,
      label: 'Visibility',
      value: `${(weather.visibility / 1000).toFixed(1)} km`,
    },
    {
      icon: <CompressIcon sx={{ fontSize: 20, color: '#60a5fa' }} />,
      label: 'Pressure',
      value: `${weather.pressure} hPa`,
    },
    {
      icon: <CloudIcon sx={{ fontSize: 20, color: '#60a5fa' }} />,
      label: 'Clouds',
      value: `${weather.clouds}%`,
    },
    {
      icon: <ThermostatIcon sx={{ fontSize: 20, color: '#f87171' }} />,
      label: 'Feels Like',
      value: `${weather.feelsLike}${unitSymbol}`,
    },
  ];

  return (
    <Card
      sx={{
        background: bg,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '24px',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(ellipse at top right, rgba(96,165,250,0.12) 0%, transparent 60%)',
          pointerEvents: 'none',
        },
      }}
    >
      <CardContent sx={{ p: { xs: 3, md: 4 } }}>
        {/* Location & Date */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: 700, color: '#f1f5f9', mb: 0.5 }}
          >
            {weather.city}, {weather.country}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.55)' }}>
            {new Date(weather.dt * 1000).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Typography>
        </Box>

        {/* Main Temperature */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
              <Typography
                sx={{
                  fontSize: { xs: '5rem', md: '7rem' },
                  fontWeight: 800,
                  lineHeight: 1,
                  color: '#ffffff',
                  letterSpacing: '-4px',
                  textShadow: '0 4px 20px rgba(96,165,250,0.3)',
                }}
              >
                {weather.temperature}
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: '2rem', md: '2.5rem' },
                  fontWeight: 300,
                  color: 'rgba(255,255,255,0.7)',
                  mt: 1,
                  ml: 0.5,
                }}
              >
                {unitSymbol}
              </Typography>
            </Box>
            <Chip
              label={weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
              sx={{
                background: 'rgba(96,165,250,0.15)',
                color: '#93c5fd',
                border: '1px solid rgba(96,165,250,0.25)',
                fontWeight: 500,
                mt: 1,
              }}
            />
          </Box>

          {/* Weather Icon */}
          <Box sx={{ textAlign: 'center' }}>
            <Box
              component="img"
              src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`}
              alt={weather.description}
              sx={{
                width: { xs: 100, md: 140 },
                height: { xs: 100, md: 140 },
                filter: 'drop-shadow(0 8px 24px rgba(96,165,250,0.4))',
              }}
            />
            <Typography
              variant="body2"
              sx={{ color: 'rgba(255,255,255,0.5)', mt: -1 }}
            >
              {weather.tempMin}{unitSymbol} / {weather.tempMax}{unitSymbol}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 2.5 }} />

        {/* Stats Grid */}
        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          {stats.map((stat) => (
            <Grid item xs={6} sm={4} key={stat.label}>
              <Box
                sx={{
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '12px',
                  p: 1.5,
                  border: '1px solid rgba(255,255,255,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                {stat.icon}
                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: 'rgba(255,255,255,0.45)', display: 'block', lineHeight: 1.2 }}
                  >
                    {stat.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: '#f1f5f9', fontWeight: 600, fontSize: '0.85rem' }}
                  >
                    {stat.value}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Sunrise/Sunset */}
        <Box
          sx={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '14px',
            p: 2,
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <Stack direction="row" justifyContent="space-around">
            <Box sx={{ textAlign: 'center' }}>
              <WbSunnyIcon sx={{ color: '#fbbf24', fontSize: 28, mb: 0.5 }} />
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)', display: 'block' }}>
                Sunrise
              </Typography>
              <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600 }}>
                {formatTime(weather.sunrise, weather.timezone)}
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
            <Box sx={{ textAlign: 'center' }}>
              <NightsStayIcon sx={{ color: '#a78bfa', fontSize: 28, mb: 0.5 }} />
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)', display: 'block' }}>
                Sunset
              </Typography>
              <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600 }}>
                {formatTime(weather.sunset, weather.timezone)}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};
