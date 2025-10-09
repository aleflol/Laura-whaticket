import React, { useState, useEffect } from "react";
import {
  Paper,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Fab
} from "@material-ui/core";
import {
  MoreVert as MoreVertIcon,
  Send as SendIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  Computer as AIIcon,
  Extension as IntegrationIcon,
  Autorenew as AutomationIcon,
  Timeline as AnalyticsIcon
} from "@material-ui/icons";
import { makeStyles } from "@material-ui/core/styles";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { toast } from "react-toastify";

import {
  getCampaignBoard,
  moveContactInBoard,
  bulkSendToStage
} from "../../services/campaignBoards";
import BulkSendDialog from "./BulkSendDialog";
import ContactCard from "./ContactCard";
import StageMetrics from "./StageMetrics";
import AutomationRulesDialog from "./AutomationRulesDialog";
import IntegrationsDialog from "./IntegrationsDialog";
import aiService from "../../services/aiService";
import automationService from "../../services/automationService";
import realtimeService from "../../services/realtimeService";

const useStyles = makeStyles((theme) => ({
  boardContainer: {
    padding: theme.spacing(2),
    height: "calc(100vh - 200px)",
    overflow: "hidden"
  },
  stageColumn: {
    height: "100%",
    display: "flex",
    flexDirection: "column"
  },
  stageHeader: {
    padding: theme.spacing(2),
    borderRadius: theme.spacing(1),
    marginBottom: theme.spacing(1),
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  stageList: {
    flex: 1,
    overflowY: "auto",
    padding: theme.spacing(1),
    backgroundColor: "#f5f5f5",
    borderRadius: theme.spacing(1),
    minHeight: "200px"
  },
  contactCard: {
    marginBottom: theme.spacing(1),
    cursor: "pointer",
    transition: "transform 0.2s",
    "&:hover": {
      transform: "scale(1.02)"
    }
  },
  stageTitle: {
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1)
  },
  stageCount: {
    minWidth: 24,
    height: 24
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "400px"
  },
  refreshFab: {
    position: "fixed",
    bottom: theme.spacing(2),
    right: theme.spacing(2)
  },
  metricsContainer: {
    marginBottom: theme.spacing(2)
  }
}));

const CampaignBoard = ({ campaignId }) => {
  const classes = useStyles();
  const [boardData, setBoardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [draggedContact, setDraggedContact] = useState(null);
  const [bulkSendOpen, setBulkSendOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState(null);
  
  // Novos states para funcionalidades inteligentes
  const [automationDialogOpen, setAutomationDialogOpen] = useState(false);
  const [integrationsDialogOpen, setIntegrationsDialogOpen] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [automationActive, setAutomationActive] = useState(false);
  const [realtimeMetrics, setRealtimeMetrics] = useState({});
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [stageMenus, setStageMenus] = useState({});
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);

  useEffect(() => {
    loadBoardData();
  }, [campaignId]);

  const loadBoardData = async () => {
    try {
      setLoading(true);
      const { data } = await getCampaignBoard(campaignId);
      setBoardData(data);
    } catch (error) {
      console.error("Erro ao carregar board:", error);
      toast.error("Erro ao carregar o board da campanha");
    } finally {
      setLoading(false);
    }
  };

  // Inicializa conexão real-time e listeners de IA
  useEffect(() => {
    if (!campaignId) return;

    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    // Conecta ao real-time service se não estiver conectado
    if (!realtimeService.isSocketConnected()) {
      realtimeService.connect(token);
    }

    // Entra na sala da campanha
    realtimeService.joinCampaignRoom(campaignId);
    realtimeService.subscribeToMetrics(campaignId);

    // Listeners para eventos real-time
    const handleContactMoved = (data) => {
      if (data.campaignId === parseInt(campaignId)) {
        loadBoardData(); // Recarrega dados do board
        setRealtimeMetrics(prev => ({
          ...prev,
          lastActivity: new Date().toISOString()
        }));
      }
    };

    const handleMetricsUpdated = (data) => {
      if (data.campaignId === parseInt(campaignId)) {
        setRealtimeMetrics(data.metrics);
      }
    };

    const handleAutomationExecuted = (data) => {
      if (data.campaignId === parseInt(campaignId)) {
        loadBoardData();
        // Atualiza indicador de automação ativa
        setAutomationActive(data.active);
      }
    };

    const handleLeadsCollected = (data) => {
      if (data.campaignId === parseInt(campaignId)) {
        loadBoardData();
        toast.success(`🎯 ${data.count} novos leads coletados!`);
      }
    };

    const handleIntegrationSynced = (data) => {
      if (data.campaignId === parseInt(campaignId)) {
        loadBoardData();
      }
    };

    // Registra listeners
    realtimeService.on('contactMoved', handleContactMoved);
    realtimeService.on('metricsUpdated', handleMetricsUpdated);
    realtimeService.on('automationExecuted', handleAutomationExecuted);
    realtimeService.on('leadsCollected', handleLeadsCollected);
    realtimeService.on('integrationSynced', handleIntegrationSynced);

    // Verifica status de conexão
    const connectionInterval = setInterval(() => {
      const isConnected = realtimeService.isSocketConnected();
      setConnectionStatus(isConnected ? 'connected' : 'disconnected');
    }, 5000);

    // Cleanup ao desmontar
    return () => {
      realtimeService.off('contactMoved', handleContactMoved);
      realtimeService.off('metricsUpdated', handleMetricsUpdated);
      realtimeService.off('automationExecuted', handleAutomationExecuted);
      realtimeService.off('leadsCollected', handleLeadsCollected);
      realtimeService.off('integrationSynced', handleIntegrationSynced);
      realtimeService.leaveCampaignRoom(campaignId);
      clearInterval(connectionInterval);
    };
  }, [campaignId]);

  // Gera sugestões de IA quando dados do board mudam
  useEffect(() => {
    if (boardData && boardData.stages) {
      generateAISuggestions();
    }
  }, [boardData]);

  const generateAISuggestions = async () => {
    try {
      const suggestions = [];
      
      // Para cada stage, gera sugestões baseadas nos contatos
      for (const stage of boardData.stages || []) {
        if (stage.contacts && stage.contacts.length > 0) {
          for (const contact of stage.contacts.slice(0, 3)) { // Limite para performance
            const contactSuggestions = await aiService.generateMessageSuggestions(
              stage,
              contact,
              null, // shipping data
              [] // stage history
            );
            
            if (contactSuggestions.suggestions.length > 0) {
              suggestions.push({
                contactId: contact.id,
                stageSlug: stage.slug,
                suggestions: contactSuggestions.suggestions.slice(0, 2),
                confidence: contactSuggestions.confidence
              });
            }
          }
        }
      }

      setAiSuggestions(suggestions);
    } catch (error) {
      console.error('Erro ao gerar sugestões de IA:', error);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result) return;
    
    const { destination, source, draggableId } = result;

    if (!destination || !source || !draggableId) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    try {
      const contactId = parseInt(draggableId.replace("contact-", ""));
      const fromStageId = source.droppableId ? parseInt(source.droppableId) : null;
      const toStageId = parseInt(destination.droppableId);

      if (isNaN(contactId) || isNaN(toStageId)) {
        toast.error("Erro: IDs inválidos para movimentação");
        return;
      }

      await moveContactInBoard(campaignId, {
        contactListItemId: contactId,
        fromStageId,
        toStageId,
        notes: `Movido via drag & drop em ${new Date().toLocaleString()}`
      });

      // Atualiza o board localmente
      loadBoardData();
      toast.success("Contato movido com sucesso!");

    } catch (error) {
      console.error("Erro ao mover contato:", error);
      toast.error("Erro ao mover contato");
    }
  };

  const handleStageMenu = (event, stage) => {
    if (!stage?.id) return;
    setStageMenus({
      ...stageMenus,
      [stage.id]: event.currentTarget
    });
  };

  const closeStageMenu = (stageId) => {
    if (!stageId) return;
    setStageMenus({
      ...stageMenus,
      [stageId]: null
    });
  };

  const handleBulkSend = (stage) => {
    if (!stage?.id) return;
    setSelectedStage(stage);
    setBulkSendOpen(true);
    closeStageMenu(stage.id);
  };

  // Novos handlers para funcionalidades inteligentes
  const handleToggleAutomation = async () => {
    try {
      if (automationActive) {
        await automationService.stopAutomation(campaignId);
        setAutomationActive(false);
        toast.info("🤖 Automação pausada");
      } else {
        await automationService.startAutomation(campaignId, boardData.id);
        setAutomationActive(true);
        toast.success("🤖 Automação ativada!");
      }
    } catch (error) {
      console.error('Erro ao alternar automação:', error);
      toast.error('Erro ao configurar automação');
    }
  };

  const handleAIAssistant = async () => {
    setAiAssistantOpen(true);
    
    // Solicita análise e sugestões atualizadas
    try {
      await generateAISuggestions();
      realtimeService.emit('requestAISuggestions', {
        campaignId,
        boardData: boardData
      });
    } catch (error) {
      console.error('Erro ao solicitar assistente IA:', error);
    }
  };

  const handleApplyAISuggestion = async (suggestion, contactId, stageSlug) => {
    try {
      // Aplicar sugestão via API
      const response = await fetch(`/api/campaigns/${campaignId}/ai-suggestions/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactId,
          stageSlug,
          suggestion
        })
      });

      if (response.ok) {
        toast.success('💡 Sugestão de IA aplicada!');
        loadBoardData(); // Atualiza board
      }
    } catch (error) {
      console.error('Erro ao aplicar sugestão:', error);
      toast.error('Erro ao aplicar sugestão de IA');
    }
  };

  const handleManualSync = async (integrationType) => {
    try {
      toast.info(`🔄 Sincronizando ${integrationType}...`);
      
      realtimeService.triggerIntegrationSync(campaignId, integrationType);
      
      // Aguarda feedback via socket
      setTimeout(() => {
        loadBoardData();
      }, 3000);

    } catch (error) {
      console.error('Erro na sincronização:', error);
      toast.error('Erro na sincronização manual');
    }
  };

  const handleIntegrations = () => {
    setIntegrationsDialogOpen(true);
  };

  const getStageColor = (slug) => {
    if (!slug) return "#666";
    const colors = {
      sent: "#4caf50",
      no_response: "#ff9800",
      responded: "#2196f3",
      products: "#9c27b0",
      converted: "#4caf50"
    };
    return colors[slug] || "#666";
  };

  if (loading) {
    return (
      <div className={classes.loadingContainer}>
        <CircularProgress size={60} />
      </div>
    );
  }

  if (!boardData) {
    return (
      <Paper className={classes.boardContainer}>
        <Typography variant="h6" align="center">
          Nenhum board encontrado para esta campanha
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper className={classes.boardContainer}>
      {/* Métricas */}
      <div className={classes.metricsContainer}>
        <StageMetrics metrics={boardData.metrics} />
      </div>

      {/* Board Kanban */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Grid container spacing={2} style={{ height: "100%" }}>
          {boardData.stages && Array.isArray(boardData.stages) ? (
            boardData.stages.map((stageData) => (
              <Grid item xs key={stageData.stage?.id || Math.random()} style={{ height: "100%" }}>
                <div className={classes.stageColumn}>
                  {/* Header da coluna */}
                  <Paper 
                    className={classes.stageHeader}
                    style={{ backgroundColor: getStageColor(stageData.stage?.slug) }}
                  >
                    <div className={classes.stageTitle}>
                      <Typography variant="h6" style={{ color: "white" }}>
                        {stageData.stage?.name || 'Stage'}
                      </Typography>
                      <Chip 
                        size="small" 
                        label={stageData.count || 0}
                        className={classes.stageCount}
                        style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "white" }}
                      />
                    </div>
                    
                    <IconButton 
                      size="small"
                      onClick={(e) => handleStageMenu(e, stageData.stage)}
                      style={{ color: "white" }}
                    >
                      <MoreVertIcon />
                    </IconButton>

                    {/* Menu da stage */}
                    <Menu
                      anchorEl={stageMenus[stageData.stage?.id]}
                      open={Boolean(stageMenus[stageData.stage?.id])}
                      onClose={() => closeStageMenu(stageData.stage?.id)}
                  >
                    <MenuItem onClick={() => handleBulkSend(stageData.stage)}>
                      <SendIcon style={{ marginRight: 8 }} />
                      Enviar para Todos
                    </MenuItem>
                    <MenuItem onClick={() => console.log("Exportar", stageData.stage)}>
                      Exportar Contatos
                    </MenuItem>
                  </Menu>
                </Paper>

                {/* Lista de contatos */}
                <Droppable droppableId={stageData.stage.id.toString()}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={classes.stageList}
                      style={{
                        backgroundColor: snapshot.isDraggingOver ? "#e3f2fd" : "#f5f5f5",
                        minHeight: 100 // Garante que sempre há altura para o drop
                      }}
                    >
                      {stageData.contacts && stageData.contacts.length > 0 ? (
                        stageData.contacts.map((contactData, index) => (
                          <Draggable
                            key={`contact-${contactData.contact.id}`}
                            draggableId={`contact-${contactData.contact.id}`}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                style={{
                                  ...provided.draggableProps.style,
                                  opacity: snapshot.isDragging ? 0.8 : 1
                                }}
                              >
                                <ContactCard
                                  contact={contactData.contact}
                                  shipping={contactData.shipping}
                                  stageData={contactData.stageData}
                                  onEdit={() => console.log("Editar", contactData.contact)}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))
                      ) : (
                        <Typography 
                          variant="body2" 
                          color="textSecondary" 
                          align="center"
                          style={{ padding: 16 }}
                        >
                          Nenhum contato neste stage
                        </Typography>
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            </Grid>
          ))
          ) : (
            <Grid item xs={12}>
              <Paper style={{ padding: 20, textAlign: 'center' }}>
                <Typography color="textSecondary">
                  Nenhuma etapa encontrada para esta campanha
                </Typography>
              </Paper>
            </Grid>
          )}
        </Grid>
      </DragDropContext>

      {/* Dialog de envio em massa */}
      <BulkSendDialog
        open={bulkSendOpen}
        onClose={() => setBulkSendOpen(false)}
        stage={selectedStage}
        campaignId={campaignId}
        onSent={loadBoardData}
      />

      {/* Dialog de Regras de Automação */}
      <AutomationRulesDialog
        open={automationDialogOpen}
        onClose={() => setAutomationDialogOpen(false)}
        campaignId={campaignId}
        campaignData={boardData}
      />

      {/* Dialog de Integrações */}
      <IntegrationsDialog
        open={integrationsDialogOpen}
        onClose={() => setIntegrationsDialogOpen(false)}
        campaignId={campaignId}
        campaignData={boardData}
      />

      {/* FABs de ação */}
      <Box 
        position="fixed" 
        bottom={16} 
        right={16}
        display="flex"
        flexDirection="column"
        gap={1}
      >
        {/* FAB Principal - Refresh */}
        <Fab
          color="primary"
          onClick={loadBoardData}
          size="large"
        >
          <RefreshIcon />
        </Fab>

        {/* FAB IA */}
        <Fab
          color="secondary"
          onClick={() => setAutomationDialogOpen(true)}
          size="medium"
        >
          <AIIcon />
        </Fab>

        {/* FAB Automação */}
        <Fab
          color={automationActive ? "primary" : "default"}
          onClick={handleToggleAutomation}
          size="medium"
        >
          <AutomationIcon />
        </Fab>

        {/* FAB Integrações */}
        <Fab
          color="default"
          onClick={() => setIntegrationsDialogOpen(true)}
          size="medium"
        >
          <IntegrationIcon />
        </Fab>
      </Box>
    </Paper>
  );
};

export default CampaignBoard;