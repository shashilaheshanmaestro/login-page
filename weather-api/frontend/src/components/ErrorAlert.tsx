import React from 'react';
import { Alert, AlertTitle, Box, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

interface Props {
  message: string;
  onRetry?: () => void;
}

export const ErrorAlert: React.FC<Props> = ({ message, onRetry }) => {
  return (
    <Box sx={{ my: 3 }}>
      <Alert
        severity="error"
        sx={{
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.25)',
          borderRadius: '16px',
          color: '#fca5a5',
          '& .MuiAlert-icon': { color: '#f87171' },
        }}
        action={
          onRetry && (
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
              sx={{ fontWeight: 600 }}
            >
              Retry
            </Button>
          )
        }
      >
        <AlertTitle sx={{ color: '#f87171', fontWeight: 700 }}>Error</AlertTitle>
        {message}
      </Alert>
    </Box>
  );
};
