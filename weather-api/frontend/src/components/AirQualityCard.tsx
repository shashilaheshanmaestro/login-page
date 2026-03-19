import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Grid,
  Chip,
} from '@mui/material';
import MasksIcon from '@mui/icons-material/Masks';
import { AirQualityData } from '../types/weather.types';

interface Props {
  airQuality: AirQualityData;
}

const aqiColors: Record<number, { color: string; bg: string; label: string }> = {
  1: { color: '#4ade80', bg: 'rgba(74,222,128,0.15)', label: 'Good' },
  2: { color: '#a3e635', bg: 'rgba(163,230,53,0.15)', label: 'Fair' },
  3: { color: '#fbbf24', bg: 'rgba(251,191,36,0.15)', label: 'Moderate' },
  4: { color: '#f97316', bg: 'rgba(249,115,22,0.15)', label: 'Poor' },
  5: { color: '#f87171', bg: 'rgba(248,113,113,0.15)', label: 'Very Poor' },
};

export const AirQualityCard: React.FC<Props> = ({ airQuality }) => {
  const aqiInfo = aqiColors[airQuality.aqi] || aqiColors[1];
  const aqiPercent = (airQuality.aqi / 5) * 100;

  const pollutants = [
    { label: 'PM2.5', value: airQuality.components.pm2_5, unit: 'μg/m³', max: 75 },
    { label: 'PM10', value: airQuality.components.pm10, unit: 'μg/m³', max: 150 },
    { label: 'O₃', value: airQuality.components.o3, unit: 'μg/m³', max: 180 },
    { label: 'NO₂', value: airQuality.components.no2, unit: 'μg/m³', max: 200 },
    { label: 'SO₂', value: airQuality.components.so2, unit: 'μg/m³', max: 350 },
    { label: 'CO', value: airQuality.components.co, unit: 'μg/m³', max: 10000 },
  ];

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
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MasksIcon sx={{ color: '#94a3b8' }} />
            <Typography
              variant="h6"
              sx={{ color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.8rem' }}
            >
              Air Quality Index
            </Typography>
          </Box>
          <Chip
            label={aqiInfo.label}
            size="small"
            sx={{
              background: aqiInfo.bg,
              color: aqiInfo.color,
              border: `1px solid ${aqiInfo.color}40`,
              fontWeight: 600,
            }}
          />
        </Box>

        {/* AQI Score */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1.5 }}>
            <Typography
              sx={{
                fontSize: '3.5rem',
                fontWeight: 800,
                color: aqiInfo.color,
                lineHeight: 1,
                textShadow: `0 0 20px ${aqiInfo.color}50`,
              }}
            >
              {airQuality.aqi}
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '1rem' }}>
              / 5
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={aqiPercent}
            sx={{
              height: 8,
              borderRadius: 4,
              background: 'rgba(255,255,255,0.1)',
              '& .MuiLinearProgress-bar': {
                background: `linear-gradient(90deg, #4ade80, ${aqiInfo.color})`,
                borderRadius: 4,
              },
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>Good</Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>Very Poor</Typography>
          </Box>
        </Box>

        {/* Pollutants */}
        <Grid container spacing={1.5}>
          {pollutants.map((p) => (
            <Grid item xs={6} key={p.label}>
              <Box
                sx={{
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: '10px',
                  p: 1.5,
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block', mb: 0.5 }}>
                  {p.label}
                </Typography>
                <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 600, fontSize: '0.85rem' }}>
                  {p.value.toFixed(1)} <span style={{ color: '#64748b', fontSize: '0.7rem' }}>{p.unit}</span>
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={Math.min((p.value / p.max) * 100, 100)}
                  sx={{
                    mt: 0.75,
                    height: 3,
                    borderRadius: 2,
                    background: 'rgba(255,255,255,0.08)',
                    '& .MuiLinearProgress-bar': {
                      background: aqiInfo.color,
                      borderRadius: 2,
                    },
                  }}
                />
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};
