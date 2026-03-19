import React from 'react';
import { Box, Card, CardContent, Skeleton, Grid, Stack } from '@mui/material';

export const WeatherSkeleton: React.FC = () => {
  return (
    <Box>
      {/* Current Weather Skeleton */}
      <Card
        sx={{
          background: 'rgba(15,23,42,0.6)',
          borderRadius: '24px',
          border: '1px solid rgba(255,255,255,0.08)',
          mb: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Skeleton variant="text" width="40%" height={48} sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: 1 }} />
          <Skeleton variant="text" width="25%" height={24} sx={{ bgcolor: 'rgba(255,255,255,0.07)', mb: 3 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" height={120} sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
              <Skeleton variant="rounded" width={120} height={32} sx={{ bgcolor: 'rgba(255,255,255,0.07)', borderRadius: 4 }} />
            </Box>
            <Skeleton variant="circular" width={140} height={140} sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />
          </Box>
          <Grid container spacing={2}>
            {[...Array(6)].map((_, i) => (
              <Grid item xs={6} sm={4} key={i}>
                <Skeleton variant="rounded" height={64} sx={{ bgcolor: 'rgba(255,255,255,0.07)', borderRadius: 2 }} />
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Forecast Skeleton */}
      <Card
        sx={{
          background: 'rgba(15,23,42,0.6)',
          borderRadius: '24px',
          border: '1px solid rgba(255,255,255,0.08)',
          mb: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Skeleton variant="text" width="25%" height={24} sx={{ bgcolor: 'rgba(255,255,255,0.07)', mb: 2 }} />
          <Stack spacing={1.5}>
            {[...Array(7)].map((_, i) => (
              <Skeleton key={i} variant="rounded" height={60} sx={{ bgcolor: 'rgba(255,255,255,0.07)', borderRadius: 2 }} />
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
