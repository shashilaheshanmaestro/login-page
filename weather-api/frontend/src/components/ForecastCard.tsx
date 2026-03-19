import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Tooltip,
} from '@mui/material';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import AirIcon from '@mui/icons-material/Air';
import { ForecastResponse } from '../types/weather.types';

interface Props {
  forecast: ForecastResponse;
  units: 'metric' | 'imperial';
}

const getDayName = (dateStr: string): string => {
  const date = new Date(dateStr + 'T12:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targetDate = new Date(dateStr);
  targetDate.setHours(0, 0, 0, 0);

  if (targetDate.getTime() === today.getTime()) return 'Today';
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (targetDate.getTime() === tomorrow.getTime()) return 'Tomorrow';

  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

export const ForecastCard: React.FC<Props> = ({ forecast, units }) => {
  const unitSymbol = units === 'metric' ? '°C' : '°F';

  return (
    <Card
      sx={{
        background: 'rgba(15,23,42,0.6)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
        <Typography
          variant="h6"
          sx={{ color: '#94a3b8', fontWeight: 600, mb: 2.5, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.8rem' }}
        >
          7-Day Forecast
        </Typography>

        <Stack spacing={1.5}>
          {forecast.list.map((item, index) => (
            <Box
              key={item.dt}
              sx={{
                display: 'flex',
                alignItems: 'center',
                background: index === 0
                  ? 'rgba(96,165,250,0.08)'
                  : 'rgba(255,255,255,0.03)',
                borderRadius: '14px',
                p: { xs: 1.5, md: 2 },
                border: index === 0
                  ? '1px solid rgba(96,165,250,0.15)'
                  : '1px solid rgba(255,255,255,0.05)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: 'rgba(96,165,250,0.06)',
                  border: '1px solid rgba(96,165,250,0.12)',
                  transform: 'translateX(4px)',
                },
              }}
            >
              {/* Day */}
              <Typography
                sx={{
                  color: index === 0 ? '#f1f5f9' : '#94a3b8',
                  fontWeight: index === 0 ? 600 : 500,
                  minWidth: { xs: 80, md: 110 },
                  fontSize: { xs: '0.85rem', md: '0.9rem' },
                }}
              >
                {getDayName(item.date)}
              </Typography>

              {/* Icon */}
              <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, gap: 1 }}>
                <Box
                  component="img"
                  src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
                  alt={item.description}
                  sx={{ width: 44, height: 44, filter: 'drop-shadow(0 2px 8px rgba(96,165,250,0.3))' }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    color: 'rgba(255,255,255,0.5)',
                    display: { xs: 'none', sm: 'block' },
                    fontSize: '0.8rem',
                    textTransform: 'capitalize',
                  }}
                >
                  {item.description}
                </Typography>
              </Box>

              {/* Stats */}
              <Stack direction="row" spacing={2} alignItems="center">
                <Tooltip title="Chance of rain">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <WaterDropIcon sx={{ fontSize: 14, color: '#60a5fa' }} />
                    <Typography variant="caption" sx={{ color: '#60a5fa', fontWeight: 500 }}>
                      {item.pop}%
                    </Typography>
                  </Box>
                </Tooltip>

                <Tooltip title="Wind speed">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, display: { xs: 'none', md: 'flex' } }}>
                    <AirIcon sx={{ fontSize: 14, color: '#94a3b8' }} />
                    <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                      {item.windSpeed.toFixed(1)}
                    </Typography>
                  </Box>
                </Tooltip>

                {/* Temp Range */}
                <Box sx={{ display: 'flex', gap: 0.5, minWidth: { xs: 80, md: 100 }, justifyContent: 'flex-end' }}>
                  <Typography
                    variant="body2"
                    sx={{ color: '#94a3b8', fontWeight: 500, minWidth: 36, textAlign: 'right' }}
                  >
                    {item.tempMin}{unitSymbol}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.2)' }}>/</Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: '#f1f5f9', fontWeight: 700, minWidth: 36 }}
                  >
                    {item.tempMax}{unitSymbol}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};
