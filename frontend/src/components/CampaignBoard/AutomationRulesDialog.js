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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Fab,
  Tooltip
} from '@material-ui/core';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Computer as AIIcon,
  Schedule as ScheduleIcon,
  MoveToInbox as MoveIcon,
  Message as MessageIcon,
  Label as TagIcon
} from '@material-ui/icons';
import { makeStyles } from '@material-ui/core/styles';
import automationService from '../../services/automationService';
import aiService from '../../services/aiService';
import { toast } from 'react-toastify';

const useStyles = makeStyles((theme) => ({
  dialogContent: {
    minWidth: 600,
    maxHeight: 600
  },
  ruleCard: {
    marginBottom: theme.spacing(2),
    border: '1px solid',
    borderColor: theme.palette.divider,
    '&.active': {
      borderColor: theme.palette.primary.main,
      backgroundColor: theme.palette.primary.light + '10'
    }
  },
  ruleHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  ruleIcon: {
    marginRight: theme.spacing(1)
  },
  conditionChip: {
    margin: theme.spacing(0.5),
    fontSize: '0.75rem'
  },
  actionChip: {
    margin: theme.spacing(0.5),
    fontSize: '0.75rem'
  },
  aiSuggestion: {
    backgroundColor: theme.palette.secondary.light + '20',
    border: `1px dashed ${theme.palette.secondary.main}`,
    padding: theme.spacing(1),
    borderRadius: theme.shape.borderRadius,
    marginBottom: theme.spacing(1)
  },
  statsBox: {
    padding: theme.spacing(2),
    textAlign: 'center',
    backgroundColor: theme.palette.background.default
  },
  fab: {
    position: 'fixed',
    bottom: theme.spacing(2),
    right: theme.spacing(2)
  }
}));

const AutomationRulesDialog = ({ open, onClose, campaignId, campaignData }) => {
  const classes = useStyles();
  const [rules, setRules] = useState([]);
  const [stats, setStats] = useState({});
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [showNewRuleForm, setShowNewRuleForm] = useState(false);
  const [newRule, setNewRule] = useState(getEmptyRule());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && campaignId) {
      loadRules();
      loadStats();
      generateAISuggestions();
    }
  }, [open, campaignId]);

  const loadRules = async () => {
    setLoading(true);
    try {
      await automationService.loadCampaignRules(campaignId);
      const campaignRules = automationService.rules.get(campaignId) || [];
      setRules(campaignRules);
    } catch (error) {
      console.error('Erro ao carregar regras:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const stats = await automationService.getAutomationStats(campaignId);
      setStats(stats);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const generateAISuggestions = async () => {
    try {
      const suggestions = await aiService.generateAutoMoveRules(campaignData, {});
      setAiSuggestions(suggestions);
    } catch (error) {
      console.error('Erro ao gerar sugestões:', error);
    }
  };

  const handleToggleRule = async (ruleId, active) => {
    const updatedRules = rules.map(rule => 
      rule.id === ruleId ? { ...rule, active } : rule
    );
    setRules(updatedRules);
    await saveRules(updatedRules);
  };

  const handleDeleteRule = async (ruleId) => {
    if (window.confirm('Tem certeza que deseja excluir esta regra?')) {
      const updatedRules = rules.filter(rule => rule.id !== ruleId);
      setRules(updatedRules);
      await saveRules(updatedRules);
    }
  };

  const handleAddRule = async () => {
    const ruleWithId = {
      ...newRule,
      id: `custom_${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const updatedRules = [...rules, ruleWithId];
    setRules(updatedRules);
    setNewRule(getEmptyRule());
    setShowNewRuleForm(false);
    await saveRules(updatedRules);
  };

  const handleApplyAISuggestion = async (suggestion) => {
    const updatedRules = [...rules, suggestion];
    setRules(updatedRules);
    await saveRules(updatedRules);
    
    // Remove sugestão aplicada
    setAiSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    toast.success(`Regra "${suggestion.name}" adicionada!`);
  };

  const saveRules = async (updatedRules) => {
    try {
      await automationService.saveCustomRules(campaignId, updatedRules);
    } catch (error) {
      toast.error('Erro ao salvar regras');
    }
  };

  const getRuleIcon = (rule) => {
    switch (rule.action?.type) {
      case 'move_stage':
        return <MoveIcon className={classes.ruleIcon} />;
      case 'send_message':
        return <MessageIcon className={classes.ruleIcon} />;
      case 'tag_contact':
        return <TagIcon className={classes.ruleIcon} />;
      case 'schedule_followup':
        return <ScheduleIcon className={classes.ruleIcon} />;
      default:
        return <AIIcon className={classes.ruleIcon} />;
    }
  };

  const getConditionText = (condition) => {
    switch (condition?.type) {
      case 'time_based':
        return `Após ${condition.value}h`;
      case 'message_received':
        return 'Recebeu mensagem';
      case 'no_response':
        return 'Não respondeu';
      case 'keyword_detected':
        return `Palavra: "${condition.value}"`;
      case 'stage_time':
        return `${condition.value}h no stage`;
      default:
        return 'Condição personalizada';
    }
  };

  const getActionText = (action) => {
    switch (action?.type) {
      case 'move_stage':
        return `Mover → ${action.toStage}`;
      case 'send_message':
        return 'Enviar mensagem';
      case 'tag_contact':
        return `Tag: ${action.tag}`;
      case 'schedule_followup':
        return 'Agendar follow-up';
      default:
        return 'Ação personalizada';
    }
  };

  function getEmptyRule() {
    return {
      name: '',
      description: '',
      active: true,
      fromStage: [],
      condition: { type: 'time_based', value: 24 },
      action: { type: 'move_stage', toStage: '' }
    };
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center">
          <AIIcon style={{ marginRight: 8 }} />
          Automação Inteligente
        </Box>
      </DialogTitle>

      <DialogContent className={classes.dialogContent}>
        {/* Estatísticas */}
        <Grid container spacing={2} style={{ marginBottom: 16 }}>
          <Grid item xs={3}>
            <Card className={classes.statsBox}>
              <Typography variant="h6">{stats.totalMoves || 0}</Typography>
              <Typography variant="caption">Movimentações</Typography>
            </Card>
          </Grid>
          <Grid item xs={3}>
            <Card className={classes.statsBox}>
              <Typography variant="h6">{stats.totalMessages || 0}</Typography>
              <Typography variant="caption">Mensagens</Typography>
            </Card>
          </Grid>
          <Grid item xs={3}>
            <Card className={classes.statsBox}>
              <Typography variant="h6">{stats.rulesExecuted || 0}</Typography>
              <Typography variant="caption">Execuções</Typography>
            </Card>
          </Grid>
          <Grid item xs={3}>
            <Card className={classes.statsBox}>
              <Typography variant="h6">
                {stats.lastExecution ? '✅' : '⏸️'}
              </Typography>
              <Typography variant="caption">Status</Typography>
            </Card>
          </Grid>
        </Grid>

        {/* Sugestões de IA */}
        {aiSuggestions.length > 0 && (
          <Box marginBottom={2}>
            <Typography variant="subtitle2" gutterBottom>
              🤖 Sugestões Inteligentes
            </Typography>
            {aiSuggestions.map((suggestion) => (
              <Card key={suggestion.id} className={classes.aiSuggestion}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" style={{ fontWeight: 500 }}>
                        {suggestion.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {suggestion.description}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      color="secondary"
                      variant="outlined"
                      onClick={() => handleApplyAISuggestion(suggestion)}
                    >
                      Aplicar
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Lista de Regras */}
        <Typography variant="subtitle1" gutterBottom>
          Regras Ativas ({rules.filter(r => r.active).length}/{rules.length})
        </Typography>

        {rules.map((rule) => (
          <Card 
            key={rule.id} 
            className={`${classes.ruleCard} ${rule.active ? 'active' : ''}`}
          >
            <CardContent>
              <Box className={classes.ruleHeader}>
                <Box display="flex" alignItems="center">
                  {getRuleIcon(rule)}
                  <Box>
                    <Typography variant="subtitle2">
                      {rule.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {rule.description}
                    </Typography>
                  </Box>
                </Box>
                
                <Box display="flex" alignItems="center">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={rule.active}
                        onChange={(e) => handleToggleRule(rule.id, e.target.checked)}
                        color="primary"
                        size="small"
                      />
                    }
                    label=""
                  />
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteRule(rule.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>

              <Box marginTop={1}>
                <Chip 
                  label={getConditionText(rule.condition)}
                  size="small"
                  color="default"
                  className={classes.conditionChip}
                />
                <Chip 
                  label={getActionText(rule.action)}
                  size="small"
                  color="primary"
                  className={classes.actionChip}
                />
              </Box>
            </CardContent>
          </Card>
        ))}

        {/* Formulário Nova Regra */}
        {showNewRuleForm && (
          <Card style={{ marginTop: 16, padding: 16 }}>
            <Typography variant="subtitle2" gutterBottom>
              ➕ Nova Regra
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Nome da Regra"
                  value={newRule.name}
                  onChange={(e) => setNewRule({...newRule, name: e.target.value})}
                  fullWidth
                  size="small"
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  label="Descrição"
                  value={newRule.description}
                  onChange={(e) => setNewRule({...newRule, description: e.target.value})}
                  fullWidth
                  size="small"
                />
              </Grid>
              
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Condição</InputLabel>
                  <Select
                    value={newRule.condition.type}
                    onChange={(e) => setNewRule({
                      ...newRule, 
                      condition: {...newRule.condition, type: e.target.value}
                    })}
                  >
                    <MenuItem value="time_based">Tempo decorrido</MenuItem>
                    <MenuItem value="message_received">Mensagem recebida</MenuItem>
                    <MenuItem value="no_response">Não respondeu</MenuItem>
                    <MenuItem value="keyword_detected">Palavra-chave</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Ação</InputLabel>
                  <Select
                    value={newRule.action.type}
                    onChange={(e) => setNewRule({
                      ...newRule,
                      action: {...newRule.action, type: e.target.value}
                    })}
                  >
                    <MenuItem value="move_stage">Mover stage</MenuItem>
                    <MenuItem value="send_message">Enviar mensagem</MenuItem>
                    <MenuItem value="tag_contact">Adicionar tag</MenuItem>
                    <MenuItem value="schedule_followup">Agendar follow-up</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12}>
                <Box display="flex" gap={1}>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    size="small"
                    onClick={handleAddRule}
                    disabled={!newRule.name}
                  >
                    Adicionar
                  </Button>
                  <Button 
                    variant="outlined" 
                    size="small"
                    onClick={() => {
                      setShowNewRuleForm(false);
                      setNewRule(getEmptyRule());
                    }}
                  >
                    Cancelar
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Card>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          Fechar
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={async () => {
            await automationService.startAutomation(campaignId);
            onClose();
          }}
        >
          🤖 Ativar Automação
        </Button>
      </DialogActions>

      {/* FAB para adicionar regra */}
      {!showNewRuleForm && (
        <Tooltip title="Nova Regra">
          <Fab
            color="secondary"
            size="small"
            className={classes.fab}
            onClick={() => setShowNewRuleForm(true)}
          >
            <AddIcon />
          </Fab>
        </Tooltip>
      )}
    </Dialog>
  );
};

export default AutomationRulesDialog;