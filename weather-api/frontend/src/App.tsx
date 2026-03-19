import React, { useCallback, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Tooltip,
  Switch,
  Grid,
  Fade,
} from '@mui/material';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastCard } from './components/ForecastCard';
import { AirQualityCard } from './components/AirQualityCard';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { ErrorAlert } from './components/ErrorAlert';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useWeather } from './hooks/useWeather';

function App() {
  const {
    current,
    forecast,
    airQuality,
    loading,
    error,
    units,
    fetchByCity,
    fetchByCoords,
    toggleUnits,
  } = useWeather();

  const lastFetchRef = useRef<{ city?: string; lat?: number; lon?: number } | null>(null);
  /** Ref forwarded to the search <input> so WelcomeScreen can focus it */
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleCitySelect = useCallback(
    (city: string) => {
      lastFetchRef.current = { city };
      fetchByCity(city);
    },
    [fetchByCity],
  );

  const handleLocationSelect = useCallback(
    (lat: number, lon: number) => {
      lastFetchRef.current = { lat, lon };
      fetchByCoords(lat, lon);
    },
    [fetchByCoords],
  );

  const handleLocationRequest = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      handleLocationSelect(coords.latitude, coords.longitude);
    });
  }, [handleLocationSelect]);

  const handleRetry = useCallback(() => {
    if (!lastFetchRef.current) return;
    const { city, lat, lon } = lastFetchRef.current;
    if (city) fetchByCity(city);
    else if (lat !== undefined && lon !== undefined) fetchByCoords(lat, lon);
  }, [fetchByCity, fetchByCoords]);

  /** Focus the AppBar search input when WelcomeScreen "Search a City" is clicked */
  const handleFocusSearch = useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  // Re-fetch with new units when toggled — include stable callback refs in deps
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (lastFetchRef.current) {
      const { city, lat, lon } = lastFetchRef.current;
      if (city) fetchByCity(city);
      else if (lat !== undefined && lon !== undefined) fetchByCoords(lat, lon);
    }
  }, [units, fetchByCity, fetchByCoords]);

  const hasData = current && forecast;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #0f172a 0%, #1e1b4b 40%, #0f172a 100%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(96,165,250,0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 80%, rgba(167,139,250,0.08) 0%, transparent 50%)
          `,
          pointerEvents: 'none',
          zIndex: 0,
        },
      }}
    >
      {/* Stars background effect */}
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          backgroundImage: `
            radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.15) 0%, transparent 100%),
            radial-gradient(1px 1px at 60% 70%, rgba(255,255,255,0.1) 0%, transparent 100%),
            radial-gradient(1px 1px at 80% 20%, rgba(255,255,255,0.12) 0%, transparent 100%)
          `,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* App Bar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'rgba(15,23,42,0.7)',
          backdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          zIndex: 100,
        }}
      >
        <Toolbar sx={{ gap: 2, py: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WbSunnyIcon sx={{ color: '#fbbf24', fontSize: 28 }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #f1f5f9 0%, #60a5fa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              WeatherFlow
            </Typography>
          </Box>

          <Box sx={{ flex: 1, maxWidth: 560 }}>
            <SearchBar
              onCitySelect={handleCitySelect}
              onLocationSelect={handleLocationSelect}
              loading={loading}
              inputRef={searchInputRef}
            />
          </Box>

          <Tooltip title={`Switch to ${units === 'metric' ? 'Fahrenheit' : 'Celsius'}`}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
              <Typography variant="body2" sx={{ color: units === 'metric' ? '#60a5fa' : '#94a3b8', fontWeight: 600, fontSize: '0.85rem' }}>
                °C
              </Typography>
              <Switch
                checked={units === 'imperial'}
                onChange={toggleUnits}
                size="small"
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: '#60a5fa' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#3b82f6' },
                }}
              />
              <Typography variant="body2" sx={{ color: units === 'imperial' ? '#60a5fa' : '#94a3b8', fontWeight: 600, fontSize: '0.85rem' }}>
                °F
              </Typography>
            </Box>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container
        maxWidth="lg"
        sx={{ position: 'relative', zIndex: 1, pb: 6, pt: { xs: 3, md: 4 } }}
      >
        {!hasData && !loading && !error && (
          <WelcomeScreen
            onLocationRequest={handleLocationRequest}
            onCitySelect={handleCitySelect}
            onSearchFocus={handleFocusSearch}
          />
        )}

        {error && <ErrorAlert message={error} onRetry={handleRetry} />}

        {loading && <WeatherSkeleton />}

        {hasData && !loading && (
          <Fade in timeout={600}>
            <Grid container spacing={3}>
              {/* Current Weather - Full Width */}
              <Grid item xs={12}>
                <CurrentWeatherCard weather={current} units={units} />
              </Grid>

              {/* Forecast - 2/3 width on desktop */}
              <Grid item xs={12} md={8}>
                <ForecastCard forecast={forecast} units={units} />
              </Grid>

              {/* Air Quality - 1/3 width on desktop */}
              <Grid item xs={12} md={4}>
                {airQuality ? (
                  <AirQualityCard airQuality={airQuality} />
                ) : (
                  <Box
                    sx={{
                      background: 'rgba(15,23,42,0.6)',
                      backdropFilter: 'blur(20px)',
                      borderRadius: '24px',
                      border: '1px solid rgba(255,255,255,0.08)',
                      p: 4,
                      textAlign: 'center',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Typography sx={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.9rem' }}>
                      Air quality data unavailable
                    </Typography>
                  </Box>
                )}
              </Grid>

              {/* Footer */}
              <Grid item xs={12}>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'rgba(255,255,255,0.2)',
                    textAlign: 'center',
                    display: 'block',
                    mt: 2,
                  }}
                >
                  Powered by OpenWeatherMap • Data updated at{' '}
                  {new Date(current.dt * 1000).toLocaleTimeString()}
                </Typography>
              </Grid>
            </Grid>
          </Fade>
        )}
      </Container>
    </Box>
  );
}

export default App;
