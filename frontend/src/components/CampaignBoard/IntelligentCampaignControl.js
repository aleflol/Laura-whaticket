import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Switch,
  FormControlLabel,
  LinearProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@material-ui/core';
import {
  Computer as AIIcon,
  Memory as BrainIcon,
  Speed as SpeedIcon,
  Refresh as RefreshIcon
} from '@material-ui/icons';
import { makeStyles } from '@material-ui/core/styles';

import aiService from '../../services/aiService';
import automationService from '../../services/automationService';
import integrationService from '../../services/integrationService';

const useStyles = makeStyles((theme) => ({
  controlPanel: {
    padding: theme.spacing(3),
    minHeight: '80vh'
  },
  sectionCard: {
    marginBottom: theme.spacing(3),
    padding: theme.spacing(2)
  },
  aiCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    '& .MuiTypography-root': {
      color: 'white'
    }
  },
  automationCard: {
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    color: 'white',
    '& .MuiTypography-root': {
      color: 'white'
    }
  },
  integrationCard: {
    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    color: 'white',
    '& .MuiTypography-root': {
      color: 'white'
    }
  },
  statsGrid: {
    textAlign: 'center'
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: theme.palette.primary.main
  },
  actionButton: {
    margin: theme.spacing(1)
  },
  progressContainer: {
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(2)
  },
  chartContainer: {
    height: 300,
    marginTop: theme.spacing(2)
  }
}));

const IntelligentCampaignControl = ({ campaignId, boardData, onRefresh }) => {
  const classes = useStyles();
  const [aiStats, setAiStats] = useState({});
  const [automationStats, setAutomationStats] = useState({});
  const [integrationStats, setIntegrationStats] = useState({});
  const [systemStatus, setSystemStatus] = useState({
    ai: false,
    automation: false,
    integrations: 0
  });
  const [loading, setLoading] = useState(false);
  const [detailsDialog, setDetailsDialog] = useState({ open: false, type: '', data: {} });

  useEffect(() => {
    if (campaignId) {
      loadDashboardData();
    }
  }, [campaignId]);

  const loadDashboardData = async () => {
    if (!campaignId) return;
    
    setLoading(true);
    try {
      // Carrega estatísticas dos serviços com fallbacks
      const [automation, integrations] = await Promise.all([
        automationService.getAutomationStats(campaignId).catch(() => ({})),
        integrationService.getActiveIntegrations(campaignId).catch(() => [])
      ]);

      setAutomationStats(automation || {});
      setIntegrationStats({ 
        active: Array.isArray(integrations) ? integrations.length : 0,
        total: integrationService.getAvailableIntegrations?.()?.length || 0,
        lastSync: Array.isArray(integrations) && integrations[0]?.lastSync
      });

      // Simula análise de IA baseada nos dados do board
      if (boardData) {
        const aiAnalysis = analyzeWithAI(boardData);
        setAiStats(aiAnalysis);
      }

    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeWithAI = (data) => {
    const totalContacts = data.stages?.reduce((sum, stage) => sum + (stage.contacts?.length || 0), 0) || 0;
    const convertedContacts = data.stages?.find(s => s.slug === 'converted')?.contacts?.length || 0;
    const conversionRate = totalContacts > 0 ? (convertedContacts / totalContacts) * 100 : 0;

    return {
      totalContacts,
      conversionRate: conversionRate.toFixed(1),
      bestPerformingStage: data.stages?.reduce((best, current) => 
        (current.contacts?.length || 0) > (best?.contacts?.length || 0) ? current : best
      )?.name || 'N/A',
      aiScore: Math.random() * 40 + 60, // Score simulado 60-100
      recommendations: [
        'Aumentar follow-up em "Não Respondeu"',
        'Otimizar mensagens para "Produtos"',
        'Automatizar movimentação por tempo'
      ]
    };
  };

  const handleToggleAI = async () => {
    setSystemStatus(prev => ({ ...prev, ai: !prev.ai }));
  };

  const handleToggleAutomation = async () => {
    try {
      const newState = !systemStatus.automation;
      if (newState) {
        await automationService.startAutomation(campaignId, boardData?.id);
      } else {
        await automationService.stopAutomation(campaignId);
      }
      setSystemStatus(prev => ({ ...prev, automation: newState }));
    } catch (error) {
      console.error('Erro ao alternar automação:', error);
    }
  };

  const openDetails = (type, data) => {
    setDetailsDialog({ open: true, type, data });
  };

  return (
    <Box className={classes.controlPanel}>
      <Typography variant="h4" gutterBottom>
        🧠 Painel de Controle Inteligente
      </Typography>

      {loading && <LinearProgress className={classes.progressContainer} />}

      {/* Status Cards */}
      <Grid container spacing={3}>
        {/* IA Card */}
        <Grid item xs={12} md={4}>
          <Card className={`${classes.sectionCard} ${classes.aiCard}`}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6">
                    🤖 Inteligência Artificial
                  </Typography>
                  <Typography variant="body2">
                    Score: {aiStats.aiScore?.toFixed(1) || '0.0'}%
                  </Typography>
                </Box>
                <Switch
                  checked={systemStatus.ai}
                  onChange={handleToggleAI}
                  color="default"
                />
              </Box>
              
              <Box marginTop={2}>
                <Typography variant="body2">
                  Taxa Conversão: {aiStats.conversionRate || '0.0'}%
                </Typography>
                <Typography variant="body2">
                  Melhor Stage: {aiStats.bestPerformingStage}
                </Typography>
              </Box>

              <Button
                variant="outlined"
                size="small"
                style={{ marginTop: 8, color: 'white', borderColor: 'white' }}
                onClick={() => openDetails('ai', aiStats)}
              >
                Ver Análise
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Automação Card */}
        <Grid item xs={12} md={4}>
          <Card className={`${classes.sectionCard} ${classes.automationCard}`}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6">
                    ⚡ Automação
                  </Typography>
                  <Typography variant="body2">
                    {automationStats.rulesExecuted || 0} execuções
                  </Typography>
                </Box>
                <Switch
                  checked={systemStatus.automation}
                  onChange={handleToggleAutomation}
                  color="default"
                />
              </Box>
              
              <Box marginTop={2}>
                <Typography variant="body2">
                  Movimentações: {automationStats.totalMoves || 0}
                </Typography>
                <Typography variant="body2">
                  Mensagens: {automationStats.totalMessages || 0}
                </Typography>
              </Box>

              <Button
                variant="outlined"
                size="small"
                style={{ marginTop: 8, color: 'white', borderColor: 'white' }}
                onClick={() => openDetails('automation', automationStats)}
              >
                Configurar
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Integrações Card */}
        <Grid item xs={12} md={4}>
          <Card className={`${classes.sectionCard} ${classes.integrationCard}`}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h6">
                    🔗 Integrações
                  </Typography>
                  <Typography variant="body2">
                    {integrationStats.active || 0} ativas
                  </Typography>
                </Box>
                <Chip 
                  label={`${integrationStats.active}/${integrationStats.total}`}
                  color="default"
                />
              </Box>
              
              <Box marginTop={2}>
                <Typography variant="body2">
                  Última Sync: {integrationStats.lastSync ? 
                    new Date(integrationStats.lastSync).toLocaleString() : 
                    'Nunca'
                  }
                </Typography>
              </Box>

              <Button
                variant="outlined"
                size="small"
                style={{ marginTop: 8, color: 'white', borderColor: 'white' }}
                onClick={() => openDetails('integrations', integrationStats)}
              >
                Gerenciar
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Estatísticas Simplificadas */}
      <Grid container spacing={3} style={{ marginTop: 16 }}>
        <Grid item xs={12} md={6}>
          <Card className={classes.sectionCard}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Distribuição por Stage
              </Typography>
              <Box padding={2}>
                {boardData?.stages?.map((stage, index) => (
                  <Box key={stage.id} display="flex" justifyContent="space-between" marginBottom={1}>
                    <Typography variant="body2">{stage.name}</Typography>
                    <Chip 
                      label={stage.contacts?.length || 0}
                      size="small" 
                      color="primary"
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card className={classes.sectionCard}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📈 Métricas Gerais
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="primary">
                      {boardData?.stages?.reduce((sum, stage) => sum + (stage.contacts?.length || 0), 0) || 0}
                    </Typography>
                    <Typography variant="caption">Total Contatos</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="secondary">
                      {((boardData?.stages?.find(s => s.slug === 'converted')?.contacts?.length || 0) / 
                        Math.max(1, boardData?.stages?.reduce((sum, stage) => sum + (stage.contacts?.length || 0), 0)) * 100).toFixed(1)}%
                    </Typography>
                    <Typography variant="caption">Taxa Conversão</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recomendações da IA */}
      {aiStats.recommendations && (
        <Card className={classes.sectionCard}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              💡 Recomendações Inteligentes
            </Typography>
            <Grid container spacing={2}>
              {aiStats.recommendations.map((rec, index) => (
                <Grid item xs={12} md={4} key={index}>
                  <Box display="flex" alignItems="center">
                    <BrainIcon color="primary" style={{ marginRight: 8 }} />
                    <Typography variant="body2">
                      {rec}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Detalhes */}
      <Dialog 
        open={detailsDialog.open} 
        onClose={() => setDetailsDialog({ open: false, type: '', data: {} })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Detalhes - {detailsDialog.type}
        </DialogTitle>
        <DialogContent>
          <pre>{JSON.stringify(detailsDialog.data, null, 2)}</pre>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsDialog({ open: false, type: '', data: {} })}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IntelligentCampaignControl;