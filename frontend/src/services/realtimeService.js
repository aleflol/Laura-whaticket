import { io } from 'socket.io-client';
import { toast } from 'react-toastify';

class RealtimeService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  /**
   * Conecta ao servidor Socket.io
   */
  connect(token) {
    try {
      if (this.socket?.connected) {
        return this.socket;
      }

      console.log('🔌 Conectando ao servidor Socket.io...');

      this.socket = io(process.env.REACT_APP_BACKEND_URL || 'http://localhost:3000', {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      this.setupEventHandlers();
      
      return this.socket;

    } catch (error) {
      console.error('Erro ao conectar Socket.io:', error);
      return null;
    }
  }

  /**
   * Configura handlers básicos do socket
   */
  setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Socket.io conectado:', this.socket.id);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      
      toast.success('🔄 Atualizações em tempo real ativadas!');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket.io desconectado');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Erro de conexão Socket.io:', error);
      this.handleReconnect();
    });

    // Eventos específicos de campanha
    this.setupCampaignEvents();
  }

  /**
   * Configura eventos específicos de campanhas
   */
  setupCampaignEvents() {
    if (!this.socket) return;

    // Movimentação de contatos no board
    this.socket.on('campaign:contact_moved', (data) => {
      console.log('📍 Contato movido:', data);
      this.emit('contactMoved', data);
      
      toast.info(`${data.contactName} movido para "${data.toStage}"`);
    });

    // Novas mensagens recebidas
    this.socket.on('campaign:message_received', (data) => {
      console.log('💬 Mensagem recebida:', data);
      this.emit('messageReceived', data);
    });

    // Automação executada
    this.socket.on('campaign:automation_executed', (data) => {
      console.log('🤖 Automação executada:', data);
      this.emit('automationExecuted', data);
      
      if (data.success) {
        toast.success(`🤖 ${data.ruleName} executada: ${data.affectedContacts} contatos`);
      }
    });

    // Integração sincronizada
    this.socket.on('campaign:integration_synced', (data) => {
      console.log('🔗 Integração sincronizada:', data);
      this.emit('integrationSynced', data);
      
      toast.success(`🔄 ${data.integrationType}: ${data.syncedCount} registros`);
    });

    // Novos leads coletados
    this.socket.on('campaign:leads_collected', (data) => {
      console.log('📋 Leads coletados:', data);
      this.emit('leadsCollected', data);
      
      toast.success(`📋 ${data.count} novos leads coletados via ${data.source}!`);
    });

    // Bulk send progress
    this.socket.on('campaign:bulk_send_progress', (data) => {
      console.log('📤 Progresso bulk send:', data);
      this.emit('bulkSendProgress', data);
    });

    // Bulk send completed
    this.socket.on('campaign:bulk_send_completed', (data) => {
      console.log('✅ Bulk send concluído:', data);
      this.emit('bulkSendCompleted', data);
      
      toast.success(`✅ Envio concluído: ${data.sent}/${data.total} mensagens`);
    });

    // IA analysis update
    this.socket.on('campaign:ai_analysis_updated', (data) => {
      console.log('🧠 Análise IA atualizada:', data);
      this.emit('aiAnalysisUpdated', data);
    });

    // Error events
    this.socket.on('campaign:error', (data) => {
      console.error('❌ Erro na campanha:', data);
      this.emit('campaignError', data);
      
      toast.error(`❌ Erro: ${data.message}`);
    });
  }

  /**
   * Entra em uma sala específica de campanha
   */
  joinCampaignRoom(campaignId) {
    if (!this.socket) return;

    console.log(`🚪 Entrando na sala da campanha ${campaignId}`);
    this.socket.emit('join:campaign', { campaignId });

    // Confirma entrada na sala
    this.socket.on(`campaign:${campaignId}:joined`, (data) => {
      console.log(`✅ Entrou na sala da campanha ${campaignId}:`, data);
      this.emit('campaignRoomJoined', { campaignId, data });
    });
  }

  /**
   * Sai da sala da campanha
   */
  leaveCampaignRoom(campaignId) {
    if (!this.socket) return;

    console.log(`🚪 Saindo da sala da campanha ${campaignId}`);
    this.socket.emit('leave:campaign', { campaignId });
  }

  /**
   * Subscreve para atualizações de métricas em tempo real
   */
  subscribeToMetrics(campaignId) {
    if (!this.socket) return;

    this.socket.emit('subscribe:metrics', { campaignId });

    this.socket.on('metrics:update', (data) => {
      console.log('📊 Métricas atualizadas:', data);
      this.emit('metricsUpdated', data);
    });
  }

  /**
   * Envia comando para executar automação
   */
  triggerAutomation(campaignId, ruleId) {
    if (!this.socket) return;

    this.socket.emit('trigger:automation', {
      campaignId,
      ruleId,
      manual: true
    });
  }

  /**
   * Envia comando para sincronizar integração
   */
  triggerIntegrationSync(campaignId, integrationType) {
    if (!this.socket) return;

    this.socket.emit('trigger:integration_sync', {
      campaignId,
      integrationType
    });
  }

  /**
   * Adiciona listener para evento
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  /**
   * Remove listener
   */
  off(event, callback) {
    if (!this.listeners.has(event)) return;
    
    const listeners = this.listeners.get(event);
    const index = listeners.indexOf(callback);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  /**
   * Emite evento para listeners locais
   */
  emit(event, data) {
    if (!this.listeners.has(event)) return;
    
    this.listeners.get(event).forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Erro no listener ${event}:`, error);
      }
    });
  }

  /**
   * Tenta reconectar
   */
  handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ Máximo de tentativas de reconexão atingido');
      toast.error('Conexão perdida. Recarregue a página.');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    
    console.log(`🔄 Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts} em ${delay}ms`);
    
    setTimeout(() => {
      if (!this.isConnected && this.socket) {
        this.socket.connect();
      }
    }, delay);
  }

  /**
   * Desconecta do socket
   */
  disconnect() {
    if (this.socket) {
      console.log('🔌 Desconectando Socket.io...');
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.listeners.clear();
    }
  }

  /**
   * Verifica status da conexão
   */
  isSocketConnected() {
    return this.socket && this.socket.connected;
  }

  /**
   * Envia ping para testar conexão
   */
  ping() {
    if (!this.socket) return;

    const start = Date.now();
    this.socket.emit('ping', start, (response) => {
      const latency = Date.now() - start;
      console.log(`🏓 Ping: ${latency}ms`);
      this.emit('ping', { latency, response });
    });
  }

  /**
   * Obtém estatísticas da conexão
   */
  getConnectionStats() {
    if (!this.socket) return null;

    return {
      connected: this.socket.connected,
      id: this.socket.id,
      transport: this.socket.io.engine.transport.name,
      listeners: Array.from(this.listeners.keys()),
      reconnectAttempts: this.reconnectAttempts
    };
  }
}

// Singleton instance
const realtimeService = new RealtimeService();

// Auto-connect com token do localStorage
if (typeof window !== 'undefined') {
  const token = localStorage.getItem('token');
  if (token) {
    realtimeService.connect(token);
  }
}

export default realtimeService;