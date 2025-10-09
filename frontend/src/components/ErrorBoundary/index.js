import React from 'react';
import { Paper, Typography, Button, Box } from '@material-ui/core';
import { ErrorOutline as ErrorIcon } from '@material-ui/icons';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Erro capturado pelo ErrorBoundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <Paper style={{ padding: 20, margin: 20, textAlign: 'center' }}>
          <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
            <ErrorIcon color="error" style={{ fontSize: 48 }} />
            <Typography variant="h6" color="error">
              Ops! Algo deu errado
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {this.props.fallbackMessage || 'Ocorreu um erro inesperado neste componente.'}
            </Typography>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <Box marginTop={2}>
                <Typography variant="subtitle2" color="error">
                  {this.state.error.toString()}
                </Typography>
                <pre style={{ fontSize: '12px', color: '#666', marginTop: 8 }}>
                  {this.state.errorInfo.componentStack}
                </pre>
              </Box>
            )}
            
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                this.setState({ hasError: false, error: null, errorInfo: null });
                if (this.props.onRetry) {
                  this.props.onRetry();
                }
              }}
            >
              Tentar Novamente
            </Button>
          </Box>
        </Paper>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;