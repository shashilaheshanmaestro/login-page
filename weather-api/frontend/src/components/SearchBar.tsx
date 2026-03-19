import React, { useState, useCallback, useRef, RefObject } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Typography,
  Fade,
  ClickAwayListener,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import ClearIcon from '@mui/icons-material/Clear';
import { weatherApi } from '../services/weatherApi';
import { CitySearchResult } from '../types/weather.types';

interface SearchBarProps {
  onCitySelect: (city: string) => void;
  onLocationSelect: (lat: number, lon: number) => void;
  loading?: boolean;
  /** Optional ref forwarded to the underlying <input> element */
  inputRef?: RefObject<HTMLInputElement>;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onCitySelect,
  onLocationSelect,
  loading,
  inputRef,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CitySearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (value.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await weatherApi.searchCities(value);
        setSuggestions(results);
        setOpen(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  }, []);

  const handleSelect = (city: CitySearchResult) => {
    setQuery(city.displayName);
    setSuggestions([]);
    setOpen(false);
    // Use exact coordinates from geocoding result for precise lookup
    onLocationSelect(city.lat, city.lon);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setOpen(false);
      onCitySelect(query.trim());
    }
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onLocationSelect(coords.latitude, coords.longitude);
        setGeoLoading(false);
        setQuery('');
      },
      () => {
        setGeoLoading(false);
      },
    );
  };

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box sx={{ position: 'relative', width: '100%', maxWidth: 600, mx: 'auto' }}>
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search for a city..."
            variant="outlined"
            autoComplete="off"
            inputRef={inputRef}
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255,255,255,0.07)',
                backdropFilter: 'blur(20px)',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.12)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(96,165,250,0.4)',
                },
                '&.Mui-focused': {
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(96,165,250,0.6)',
                  boxShadow: '0 0 0 3px rgba(96,165,250,0.15)',
                },
                '& fieldset': { border: 'none' },
              },
              '& input': {
                fontSize: '1rem',
                color: '#f1f5f9',
                '&::placeholder': { color: 'rgba(255,255,255,0.4)' },
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  {searching || loading ? (
                    <CircularProgress size={20} sx={{ color: '#60a5fa' }} />
                  ) : (
                    <SearchIcon sx={{ color: 'rgba(255,255,255,0.5)' }} />
                  )}
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end" sx={{ gap: 0.5 }}>
                  {query && (
                    <IconButton
                      size="small"
                      onClick={() => { setQuery(''); setSuggestions([]); setOpen(false); }}
                      sx={{ color: 'rgba(255,255,255,0.5)' }}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  )}
                  <IconButton
                    onClick={handleGeolocation}
                    disabled={geoLoading}
                    sx={{
                      color: '#60a5fa',
                      '&:hover': { background: 'rgba(96,165,250,0.1)' },
                    }}
                  >
                    {geoLoading ? (
                      <CircularProgress size={20} sx={{ color: '#60a5fa' }} />
                    ) : (
                      <MyLocationIcon />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Fade in={open}>
          <Paper
            elevation={24}
            sx={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              mt: 1,
              zIndex: 1300,
              background: 'rgba(15,23,42,0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '14px',
              overflow: 'hidden',
            }}
          >
            <List dense disablePadding>
              {suggestions.map((city, index) => (
                <ListItemButton
                  key={`${city.lat}-${city.lon}-${index}`}
                  onClick={() => handleSelect(city)}
                  sx={{
                    py: 1.5,
                    px: 2,
                    transition: 'background 0.2s',
                    '&:hover': {
                      background: 'rgba(96,165,250,0.1)',
                    },
                    borderBottom: index < suggestions.length - 1
                      ? '1px solid rgba(255,255,255,0.05)'
                      : 'none',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <LocationOnIcon sx={{ color: '#60a5fa', fontSize: 20 }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: 500 }}>
                        {city.displayName}
                      </Typography>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          </Paper>
        </Fade>
      </Box>
    </ClickAwayListener>
  );
};
