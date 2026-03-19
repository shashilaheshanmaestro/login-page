import React from 'react';
import { Box, Typography, Button, Stack, Chip } from '@mui/material';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import SearchIcon from '@mui/icons-material/Search';
import MyLocationIcon from '@mui/icons-material/MyLocation';

interface Props {
  onLocationRequest: () => void;
  /** Trigger a weather search for a city name */
  onCitySelect: (city: string) => void;
  /** Focus the AppBar search input */
  onSearchFocus: () => void;
}

const popularCities = ['London', 'New York', 'Tokyo', 'Paris', 'Sydney', 'Dubai'];

export const WelcomeScreen: React.FC<Props> = ({
  onLocationRequest,
  onCitySelect,
  onSearchFocus,
}) => {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: { xs: 8, md: 12 },
        px: 3,
      }}
    >
      {/* Animated icon */}
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(96,165,250,0.25) 0%, rgba(96,165,250,0.05) 70%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 4,
          border: '1px solid rgba(96,165,250,0.2)',
          boxShadow: '0 0 60px rgba(96,165,250,0.15)',
          animation: 'pulse 3s ease-in-out infinite',
          '@keyframes pulse': {
            '0%, 100%': { boxShadow: '0 0 60px rgba(96,165,250,0.15)' },
            '50%': { boxShadow: '0 0 80px rgba(96,165,250,0.3)' },
          },
        }}
      >
        <WbSunnyIcon sx={{ fontSize: 56, color: '#fbbf24' }} />
      </Box>

      <Typography
        variant="h3"
        sx={{
          fontWeight: 800,
          color: '#f1f5f9',
          mb: 2,
          background: 'linear-gradient(135deg, #f1f5f9 0%, #60a5fa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}
      >
        WeatherFlow
      </Typography>

      <Typography
        variant="h6"
        sx={{
          color: 'rgba(255,255,255,0.5)',
          fontWeight: 400,
          mb: 5,
          maxWidth: 480,
          mx: 'auto',
          lineHeight: 1.6,
        }}
      >
        Real-time weather data, 7-day forecasts, and air quality insights
        for any city worldwide.
      </Typography>

      <Stack direction="row" spacing={2} justifyContent="center" sx={{ mb: 5 }}>
        <Button
          variant="contained"
          startIcon={<MyLocationIcon />}
          onClick={onLocationRequest}
          sx={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            px: 3,
            py: 1.25,
            fontSize: '0.95rem',
            boxShadow: '0 8px 24px rgba(59,130,246,0.35)',
            '&:hover': {
              background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
              boxShadow: '0 12px 32px rgba(59,130,246,0.45)',
              transform: 'translateY(-1px)',
            },
            transition: 'all 0.2s ease',
          }}
        >
          Use My Location
        </Button>
        <Button
          variant="outlined"
          startIcon={<SearchIcon />}
          onClick={onSearchFocus}
          sx={{
            borderColor: 'rgba(96,165,250,0.4)',
            color: '#60a5fa',
            px: 3,
            py: 1.25,
            fontSize: '0.95rem',
            '&:hover': {
              borderColor: '#60a5fa',
              background: 'rgba(96,165,250,0.08)',
            },
          }}
        >
          Search a City
        </Button>
      </Stack>

      <Box>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.35)', mb: 2 }}>
          Popular cities
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={1} justifyContent="center">
          {popularCities.map((city) => (
            <Chip
              key={city}
              label={city}
              clickable
              onClick={() => onCitySelect(city)}
              sx={{
                background: 'rgba(255,255,255,0.06)',
                color: 'rgba(255,255,255,0.6)',
                border: '1px solid rgba(255,255,255,0.08)',
                '&:hover': {
                  background: 'rgba(96,165,250,0.12)',
                  color: '#93c5fd',
                  borderColor: 'rgba(96,165,250,0.25)',
                },
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </Stack>
      </Box>
    </Box>
  );
};
