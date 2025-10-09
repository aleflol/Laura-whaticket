import api from "./api";
import { toast } from "react-toastify";

class AutomationService {
  constructor() {
    this.rules = new Map();
    this.intervals = new Map();
    this.isRunning = false;
  }

  /**
   * Inicia o motor de automação
   */
  async startAutomation(campaignId, boardId) {
    try {
      console.log(`🤖 Iniciando automação para campanha ${campaignId}`);
      
      if (this.isRunning) {
        this.stopAutomation(campaignId);
      }

      // Carrega regras da campanha
      await this.loadCampaignRules(campaignId);
      
      // Inicia verificação periódica
      const intervalId = setInterval(() => {
        this.executeRules(campaignId, boardId);
      }, 60000); // A cada minuto

      this.intervals.set(campaignId, intervalId);
      this.isRunning = true;

      toast.success("🤖 Automação inteligente ativada!");
      
      return { success: true, message: "Automação iniciada" };

    } catch (error) {
      console.error("Erro ao iniciar automação:", error);
      toast.error("Erro ao iniciar automação");
      return { success: false, error: error.message };
    }
  }

  /**
   * Para a automação
   */
  stopAutomation(campaignId) {
    const intervalId = this.intervals.get(campaignId);
    if (intervalId) {
      clearInterval(intervalId);
      this.intervals.delete(campaignId);
    }
    
    this.isRunning = false;
    console.log(`🛑 Automação parada para campanha ${campaignId}`);
    toast.info("Automação pausada");
  }

  /**
   * Carrega regras de automação da campanha
   */
  async loadCampaignRules(campaignId) {
    try {
      const { data } = await api.get(`/campaigns/${campaignId}/automation-rules`);
      
      // Regras padrão se não existirem
      const defaultRules = this.getDefaultRules();
      const campaignRules = data.rules || defaultRules;

      this.rules.set(campaignId, campaignRules);
      
      console.log(`📋 ${campaignRules.length} regras carregadas para campanha ${campaignId}`);
      
    } catch (error) {
      console.error("Erro ao carregar regras:", error);
      // Usa regras padrão como fallback
      this.rules.set(campaignId, this.getDefaultRules());
    }
  }

  /**
   * Executa todas as regras ativas
   */
  async executeRules(campaignId, boardId) {
    try {
      const rules = this.rules.get(campaignId);
      if (!rules || !rules.length) return;

      console.log(`⚙️ Executando ${rules.length} regras para campanha ${campaignId}`);

      // Busca dados atuais do board
      const { data: boardData } = await api.get(`/campaigns/${campaignId}/board`);
      
      for (const rule of rules) {
        if (rule.active) {
          await this.executeRule(rule, boardData, campaignId);
        }
      }

    } catch (error) {
      console.error("Erro ao executar regras:", error);
    }
  }

  /**
   * Executa uma regra específica
   */
  async executeRule(rule, boardData, campaignId) {
    try {
      const eligibleContacts = this.findEligibleContacts(rule, boardData);
      
      if (eligibleContacts.length === 0) return;

      console.log(`🎯 Regra "${rule.name}": ${eligibleContacts.length} contatos elegíveis`);

      for (const contact of eligibleContacts) {
        await this.applyRuleToContact(rule, contact, campaignId);
        
        // Delay entre ações para evitar spam
        await this.sleep(1000);
      }

    } catch (error) {
      console.error(`Erro ao executar regra ${rule.name}:`, error);
    }
  }

  /**
   * Encontra contatos elegíveis para uma regra
   */
  findEligibleContacts(rule, boardData) {
    const eligibleContacts = [];

    for (const stage of boardData.stages) {
      // Verifica se é o stage de origem da regra
      if (this.stageMatches(stage, rule.fromStage)) {
        
        for (const contact of stage.contacts || []) {
          if (this.contactMeetsCondition(contact, rule.condition)) {
            eligibleContacts.push({
              ...contact,
              currentStage: stage.slug
            });
          }
        }
      }
    }

    return eligibleContacts;
  }

  /**
   * Verifica se contato atende à condição da regra
   */
  contactMeetsCondition(contact, condition) {
    const now = new Date();
    
    switch (condition.type) {
      case 'time_based':
        const timeLimit = new Date(now - condition.value * 60 * 60 * 1000); // Horas em ms
        const contactTime = new Date(contact.createdAt);
        return contactTime < timeLimit;
        
      case 'message_received':
        return contact.lastMessage && contact.lastMessage.fromMe === false;
        
      case 'no_response':
        return !contact.lastMessage || contact.lastMessage.fromMe === true;
        
      case 'keyword_detected':
        return contact.lastMessage && 
               contact.lastMessage.body.toLowerCase().includes(condition.value.toLowerCase());
        
      case 'stage_time':
        const stageTimeLimit = new Date(now - condition.value * 60 * 60 * 1000);
        const stageTime = new Date(contact.stageUpdatedAt || contact.createdAt);
        return stageTime < stageTimeLimit;
        
      default:
        return false;
    }
  }

  /**
   * Aplica uma regra a um contato específico
   */
  async applyRuleToContact(rule, contact, campaignId) {
    try {
      switch (rule.action.type) {
        case 'move_stage':
          await this.moveContactToStage(contact, rule.action.toStage, campaignId);
          break;
          
        case 'send_message':
          await this.sendAutomatedMessage(contact, rule.action.message, campaignId);
          break;
          
        case 'tag_contact':
          await this.tagContact(contact, rule.action.tag);
          break;
          
        case 'schedule_followup':
          await this.scheduleFollowup(contact, rule.action.delay, rule.action.message);
          break;
          
        default:
          console.log(`Ação desconhecida: ${rule.action.type}`);
      }

      // Log da ação
      console.log(`✅ Regra aplicada: ${rule.name} → ${contact.name} (${contact.number})`);

    } catch (error) {
      console.error(`Erro ao aplicar regra para ${contact.name}:`, error);
    }
  }

  /**
   * Move contato para outro stage
   */
  async moveContactToStage(contact, toStage, campaignId) {
    try {
      await api.put(`/campaigns/${campaignId}/board/contacts/${contact.id}/move`, {
        stageSlug: toStage,
        automated: true
      });

      console.log(`📍 ${contact.name} movido para "${toStage}" automaticamente`);

    } catch (error) {
      console.error("Erro ao mover contato:", error);
    }
  }

  /**
   * Envia mensagem automatizada
   */
  async sendAutomatedMessage(contact, message, campaignId) {
    try {
      const personalizedMessage = message
        .replace(/{nome}/g, contact.name || 'amigo(a)')
        .replace(/{numero}/g, contact.number);

      await api.post(`/campaigns/${campaignId}/send-message`, {
        contactId: contact.id,
        message: personalizedMessage,
        automated: true
      });

      console.log(`💬 Mensagem automática enviada para ${contact.name}`);

    } catch (error) {
      console.error("Erro ao enviar mensagem automática:", error);
    }
  }

  /**
   * Marca contato com tag
   */
  async tagContact(contact, tag) {
    try {
      await api.post(`/contacts/${contact.id}/tags`, { tag });
      console.log(`🏷️ Tag "${tag}" adicionada a ${contact.name}`);
    } catch (error) {
      console.error("Erro ao adicionar tag:", error);
    }
  }

  /**
   * Agenda follow-up
   */
  async scheduleFollowup(contact, delay, message) {
    try {
      const scheduleTime = new Date(Date.now() + delay * 60 * 60 * 1000);
      
      await api.post('/automation/schedule', {
        contactId: contact.id,
        message,
        scheduleTime,
        type: 'followup'
      });

      console.log(`⏰ Follow-up agendado para ${contact.name} em ${delay}h`);
    } catch (error) {
      console.error("Erro ao agendar follow-up:", error);
    }
  }

  /**
   * Regras padrão do sistema
   */
  getDefaultRules() {
    return [
      {
        id: 'auto_no_response_3days',
        name: '🔄 Auto: Não Respondeu (3 dias)',
        description: 'Move para "Não Respondeu" após 3 dias sem resposta',
        active: true,
        fromStage: ['sent'],
        condition: {
          type: 'time_based',
          value: 72 // 72 horas
        },
        action: {
          type: 'move_stage',
          toStage: 'no_response'
        }
      },
      {
        id: 'auto_responded',
        name: '✅ Auto: Respondeu',
        description: 'Move para "Respondeu" quando receber mensagem',
        active: true,
        fromStage: ['sent', 'no_response'],
        condition: {
          type: 'message_received',
          value: true
        },
        action: {
          type: 'move_stage',
          toStage: 'responded'
        }
      },
      {
        id: 'auto_followup_1week',
        name: '🔔 Auto: Follow-up Semanal',
        description: 'Envia follow-up para quem não respondeu em 1 semana',
        active: false, // Desabilitada por padrão
        fromStage: ['no_response'],
        condition: {
          type: 'stage_time',
          value: 168 // 1 semana
        },
        action: {
          type: 'send_message',
          message: 'Oi {nome}! 😊 Ainda tem interesse em nossos produtos? Preparei algo especial para você!'
        }
      },
      {
        id: 'auto_tag_interested',
        name: '🏷️ Auto: Tag Interessado',
        description: 'Marca como "interessado" quando detecta palavras-chave',
        active: true,
        fromStage: ['responded'],
        condition: {
          type: 'keyword_detected',
          value: 'interessado|interesse|quero|gostei|legal'
        },
        action: {
          type: 'tag_contact',
          tag: 'interessado'
        }
      }
    ];
  }

  // Métodos auxiliares

  stageMatches(stage, ruleStage) {
    if (Array.isArray(ruleStage)) {
      return ruleStage.includes(stage.slug);
    }
    return stage.slug === ruleStage;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Salva regras customizadas
   */
  async saveCustomRules(campaignId, rules) {
    try {
      await api.put(`/campaigns/${campaignId}/automation-rules`, { rules });
      this.rules.set(campaignId, rules);
      
      toast.success("Regras de automação salvas!");
      return { success: true };
      
    } catch (error) {
      console.error("Erro ao salvar regras:", error);
      toast.error("Erro ao salvar regras");
      return { success: false, error: error.message };
    }
  }

  /**
   * Obtém estatísticas da automação
   */
  async getAutomationStats(campaignId) {
    try {
      const { data } = await api.get(`/campaigns/${campaignId}/automation-stats`);
      return data;
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error);
      return {
        totalMoves: 0,
        totalMessages: 0,
        rulesExecuted: 0,
        lastExecution: null
      };
    }
  }
}

export default new AutomationService();