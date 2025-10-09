import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Box,
  IconButton,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Badge
} from '@material-ui/core';
import {
  ExpandMore as ExpandMoreIcon,
  Settings as SettingsIcon,
  Delete as DeleteIcon,
  Sync as SyncIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  CloudDownload as ImportIcon,
  CloudUpload as ExportIcon,
  BugReport as TestIcon
} from '@material-ui/icons';
import { makeStyles } from '@material-ui/core/styles';
import integrationService from '../../services/integrationService';
import { toast } from 'react-toastify';

const useStyles = makeStyles((theme) => ({
  dialogContent: {
    minWidth: 700,
    maxHeight: 600
  },
  integrationCard: {
    marginBottom: theme.spacing(2),
    border: '2px solid transparent',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    '&:hover': {
      borderColor: theme.palette.primary.light,
      transform: 'translateY(-2px)',
      boxShadow: theme.shadows[4]
    },
    '&.active': {
      borderColor: theme.palette.primary.main,
      backgroundColor: theme.palette.primary.light + '10'
    }
  },
  integrationIcon: {
    fontSize: '2rem',
    marginRight: theme.spacing(1)
  },
  categoryChip: {
    marginLeft: 'auto'
  },
  configForm: {
    padding: theme.spacing(2),
    backgroundColor: theme.palette.background.default,
    borderRadius: theme.shape.borderRadius,
    marginTop: theme.spacing(2)
  },
  statusBadge: {
    '&.success': {
      color: theme.palette.success.main
    },
    '&.error': {
      color: theme.palette.error.main
    },
    '&.warning': {
      color: theme.palette.warning.main
    }
  },
  syncButton: {
    minWidth: 120
  }
}));

const IntegrationsDialog = ({ open, onClose, campaignId, campaignData }) => {
  const classes = useStyles();
  const [activeTab, setActiveTab] = useState(0);
  const [availableIntegrations, setAvailableIntegrations] = useState([]);
  const [activeIntegrations, setActiveIntegrations] = useState([]);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [config, setConfig] = useState({});
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState({});

  useEffect(() => {
    if (open && campaignId) {
      loadIntegrations();
    }
  }, [open, campaignId]);

  const loadIntegrations = async () => {
    setLoading(true);
    try {
      // Carrega integrações disponíveis
      const available = integrationService.getAvailableIntegrations();
      setAvailableIntegrations(available);

      // Carrega integrações ativas
      const active = await integrationService.getActiveIntegrations(campaignId);
      setActiveIntegrations(active);

    } catch (error) {
      console.error('Erro ao carregar integrações:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetupIntegration = async () => {
    if (!selectedIntegration || !config) return;

    setLoading(true);
    try {
      const result = await integrationService.setupIntegration(
        selectedIntegration.id,
        config,
        campaignId
      );

      if (result.success) {
        await loadIntegrations();
        setSelectedIntegration(null);
        setConfig({});
      }

    } catch (error) {
      console.error('Erro ao configurar integração:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    if (!selectedIntegration || !config) return;

    setTesting(true);
    try {
      await integrationService.testIntegration(selectedIntegration.id, config);
    } catch (error) {
      console.error('Erro ao testar conexão:', error);
    } finally {
      setTesting(false);
    }
  };

  const handleManualSync = async (integrationType) => {
    setSyncing({...syncing, [integrationType]: true});
    try {
      await integrationService.manualSync(campaignId, integrationType);
      await loadIntegrations();
    } catch (error) {
      console.error('Erro na sincronização:', error);
    } finally {
      setSyncing({...syncing, [integrationType]: false});
    }
  };

  const handleRemoveIntegration = async (integrationType) => {
    if (window.confirm('Tem certeza que deseja remover esta integração?')) {
      try {
        await integrationService.removeIntegration(campaignId, integrationType);
        await loadIntegrations();
      } catch (error) {
        console.error('Erro ao remover integração:', error);
      }
    }
  };

  const renderConfigForm = () => {
    if (!selectedIntegration) return null;

    const { id } = selectedIntegration;

    switch (id) {
      case 'apify':
        return (
          <Box className={classes.configForm}>
            <Typography variant="subtitle2" gutterBottom>
              🕷️ Configuração Apify
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="API Token"
                  value={config.apiToken || ''}
                  onChange={(e) => setConfig({...config, apiToken: e.target.value})}
                  fullWidth
                  type="password"
                  helperText="Token da API do Apify"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Usuários Instagram"
                  value={config.instagramUsers || ''}
                  onChange={(e) => setConfig({...config, instagramUsers: e.target.value})}
                  fullWidth
                  helperText="@usuario1, @usuario2"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Hashtags"
                  value={config.hashtags || ''}
                  onChange={(e) => setConfig({...config, hashtags: e.target.value})}
                  fullWidth
                  helperText="#tag1, #tag2"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Páginas Facebook"
                  value={config.facebookPages || ''}
                  onChange={(e) => setConfig({...config, facebookPages: e.target.value})}
                  fullWidth
                  helperText="página1, página2"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Termos Google Maps"
                  value={config.googleMapsTerms || ''}
                  onChange={(e) => setConfig({...config, googleMapsTerms: e.target.value})}
                  fullWidth
                  helperText="restaurante, loja"
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 'facebook':
        return (
          <Box className={classes.configForm}>
            <Typography variant="subtitle2" gutterBottom>
              📘 Configuração Facebook Lead Ads
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Access Token"
                  value={config.accessToken || ''}
                  onChange={(e) => setConfig({...config, accessToken: e.target.value})}
                  fullWidth
                  type="password"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Page ID"
                  value={config.pageId || ''}
                  onChange={(e) => setConfig({...config, pageId: e.target.value})}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Form IDs"
                  value={config.formIds || ''}
                  onChange={(e) => setConfig({...config, formIds: e.target.value})}
                  fullWidth
                  helperText="form1, form2"
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 'googleSheets':
        return (
          <Box className={classes.configForm}>
            <Typography variant="subtitle2" gutterBottom>
              📋 Configuração Google Sheets
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Spreadsheet ID"
                  value={config.spreadsheetId || ''}
                  onChange={(e) => setConfig({...config, spreadsheetId: e.target.value})}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Sheet Name"
                  value={config.sheetName || 'Leads'}
                  onChange={(e) => setConfig({...config, sheetName: e.target.value})}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Direção Sync</InputLabel>
                  <Select
                    value={config.syncDirection || 'import'}
                    onChange={(e) => setConfig({...config, syncDirection: e.target.value})}
                  >
                    <MenuItem value="import">Importar</MenuItem>
                    <MenuItem value="export">Exportar</MenuItem>
                    <MenuItem value="both">Ambos</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 'hubspot':
        return (
          <Box className={classes.configForm}>
            <Typography variant="subtitle2" gutterBottom>
              📊 Configuração HubSpot
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="API Key"
                  value={config.apiKey || ''}
                  onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                  fullWidth
                  type="password"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Portal ID"
                  value={config.portalId || ''}
                  onChange={(e) => setConfig({...config, portalId: e.target.value})}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={config.syncDeals || false}
                      onChange={(e) => setConfig({...config, syncDeals: e.target.checked})}
                    />
                  }
                  label="Sincronizar Deals"
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 'webhook':
        return (
          <Box className={classes.configForm}>
            <Typography variant="subtitle2" gutterBottom>
              🔗 Configuração Webhook
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="URL do Webhook"
                  value={config.url || ''}
                  onChange={(e) => setConfig({...config, url: e.target.value})}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Método</InputLabel>
                  <Select
                    value={config.method || 'POST'}
                    onChange={(e) => setConfig({...config, method: e.target.value})}
                  >
                    <MenuItem value="POST">POST</MenuItem>
                    <MenuItem value="PUT">PUT</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Secret"
                  value={config.secret || ''}
                  onChange={(e) => setConfig({...config, secret: e.target.value})}
                  fullWidth
                  type="password"
                />
              </Grid>
            </Grid>
          </Box>
        );

      default:
        return null;
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      scraping: 'primary',
      automation: 'secondary',
      crm: 'default',
      social: 'primary',
      productivity: 'secondary',
      custom: 'default'
    };
    return colors[category] || 'default';
  };

  const isIntegrationActive = (integrationId) => {
    return activeIntegrations.some(active => active.type === integrationId);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        🔗 Integrações Avançadas
      </DialogTitle>

      <DialogContent className={classes.dialogContent}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label={`Disponíveis (${availableIntegrations.length})`} />
          <Tab label={
            <Badge badgeContent={activeIntegrations.length} color="primary">
              Ativas
            </Badge>
          } />
        </Tabs>

        {/* Tab: Integrações Disponíveis */}
        {activeTab === 0 && (
          <Box padding={2}>
            <Grid container spacing={2}>
              {availableIntegrations.map((integration) => (
                <Grid item xs={12} md={6} key={integration.id}>
                  <Card 
                    className={`${classes.integrationCard} ${
                      selectedIntegration?.id === integration.id ? 'active' : ''
                    }`}
                    onClick={() => {
                      setSelectedIntegration(integration);
                      setConfig({});
                    }}
                  >
                    <CardContent>
                      <Box display="flex" alignItems="center">
                        <span className={classes.integrationIcon}>
                          {integration.icon}
                        </span>
                        <Box flexGrow={1}>
                          <Typography variant="h6">
                            {integration.name}
                            {isIntegrationActive(integration.id) && (
                              <CheckIcon color="primary" style={{ marginLeft: 8 }} />
                            )}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            {integration.description}
                          </Typography>
                        </Box>
                        <Chip 
                          label={integration.category}
                          size="small"
                          color={getCategoryColor(integration.category)}
                          className={classes.categoryChip}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Formulário de Configuração */}
            {selectedIntegration && (
              <Box marginTop={3}>
                <Typography variant="h6" gutterBottom>
                  ⚙️ Configurar {selectedIntegration.name}
                </Typography>
                
                {renderConfigForm()}

                <Box marginTop={2} display="flex" gap={1}>
                  <Button
                    variant="outlined"
                    startIcon={<TestIcon />}
                    onClick={handleTestConnection}
                    disabled={testing}
                    className={classes.syncButton}
                  >
                    {testing ? 'Testando...' : 'Testar'}
                  </Button>
                  
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SettingsIcon />}
                    onClick={handleSetupIntegration}
                    disabled={loading}
                  >
                    {loading ? 'Configurando...' : 'Instalar'}
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        )}

        {/* Tab: Integrações Ativas */}
        {activeTab === 1 && (
          <Box padding={2}>
            {activeIntegrations.length === 0 ? (
              <Box textAlign="center" padding={4}>
                <Typography variant="h6" color="textSecondary">
                  Nenhuma integração ativa
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Configure uma integração na aba "Disponíveis"
                </Typography>
              </Box>
            ) : (
              activeIntegrations.map((integration) => (
                <Accordion key={integration.id}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box display="flex" alignItems="center" width="100%">
                      <span style={{ fontSize: '1.5rem', marginRight: 8 }}>
                        {availableIntegrations.find(a => a.id === integration.type)?.icon}
                      </span>
                      <Typography variant="h6" style={{ flexGrow: 1 }}>
                        {availableIntegrations.find(a => a.id === integration.type)?.name}
                      </Typography>
                      <Chip 
                        label={integration.active ? 'Ativa' : 'Inativa'}
                        color={integration.active ? 'primary' : 'default'}
                        size="small"
                      />
                    </Box>
                  </AccordionSummary>
                  
                  <AccordionDetails>
                    <Box width="100%">
                      <Typography variant="body2" gutterBottom>
                        Status: {integration.lastSync ? 
                          `Última sincronização: ${new Date(integration.lastSync).toLocaleString()}` :
                          'Nunca sincronizada'
                        }
                      </Typography>

                      <Box marginTop={2} display="flex" gap={1}>
                        <Button
                          variant="outlined"
                          startIcon={<SyncIcon />}
                          onClick={() => handleManualSync(integration.type)}
                          disabled={syncing[integration.type]}
                          className={classes.syncButton}
                        >
                          {syncing[integration.type] ? (
                            <LinearProgress style={{ width: 60 }} />
                          ) : (
                            'Sincronizar'
                          )}
                        </Button>

                        <Button
                          variant="outlined"
                          color="secondary"
                          startIcon={<DeleteIcon />}
                          onClick={() => handleRemoveIntegration(integration.type)}
                        >
                          Remover
                        </Button>
                      </Box>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          Fechar
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            toast.success('🚀 Integrações configuradas!');
            onClose();
          }}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default IntegrationsDialog;