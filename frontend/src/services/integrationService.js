import api from "./api";
import { toast } from "react-toastify";

class IntegrationService {
  constructor() {
    this.availableIntegrations = {
      apify: {
        name: 'Apify',
        description: 'Scraping de dados de várias fontes',
        icon: '🕷️',
        category: 'scraping',
        endpoints: {
          instagram: 'apify/instagram-scraper',
          facebook: 'apify/facebook-scraper', 
          googleMaps: 'apify/google-maps-scraper',
          linkedIn: 'apify/linkedin-scraper'
        }
      },
      zapier: {
        name: 'Zapier',
        description: 'Automações entre milhares de apps',
        icon: '⚡',
        category: 'automation',
        webhooks: true
      },
      hubspot: {
        name: 'HubSpot',
        description: 'CRM e marketing automation',
        icon: '📊',
        category: 'crm'
      },
      salesforce: {
        name: 'Salesforce',
        description: 'CRM empresarial',
        icon: '☁️',
        category: 'crm'
      },
      facebook: {
        name: 'Facebook Ads',
        description: 'Importar leads do Facebook',
        icon: '📘',
        category: 'social',
        leadForms: true
      },
      googleSheets: {
        name: 'Google Sheets',
        description: 'Sincronizar com planilhas',
        icon: '📋',
        category: 'productivity'
      },
      webhook: {
        name: 'Webhook Genérico',
        description: 'Integração via webhook customizado',
        icon: '🔗',
        category: 'custom'
      }
    };

    this.activeIntegrations = new Map();
  }

  /**
   * Lista todas as integrações disponíveis
   */
  getAvailableIntegrations() {
    return Object.entries(this.availableIntegrations).map(([key, integration]) => ({
      id: key,
      ...integration,
      installed: this.activeIntegrations.has(key)
    }));
  }

  /**
   * Configura uma integração
   */
  async setupIntegration(integrationType, config, campaignId) {
    try {
      console.log(`🔧 Configurando integração ${integrationType} para campanha ${campaignId}`);

      const integration = this.availableIntegrations[integrationType];
      if (!integration) {
        throw new Error(`Integração ${integrationType} não encontrada`);
      }

      // Valida configuração
      const validatedConfig = this.validateConfig(integrationType, config);

      // Salva no backend
      const { data } = await api.post(`/campaigns/${campaignId}/integrations`, {
        type: integrationType,
        config: validatedConfig,
        active: true
      });

      // Armazena localmente
      this.activeIntegrations.set(`${campaignId}_${integrationType}`, {
        ...integration,
        config: validatedConfig,
        id: data.id,
        active: true
      });

      toast.success(`✅ Integração ${integration.name} configurada!`);

      return { success: true, data };

    } catch (error) {
      console.error('Erro ao configurar integração:', error);
      toast.error(`Erro ao configurar integração: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Scraping do Instagram via Apify
   */
  async scrapeInstagram(config, campaignId) {
    try {
      console.log('📸 Iniciando scraping Instagram...');
      
      const { data } = await api.post('/integrations/apify/instagram', {
        campaignId,
        config: {
          usernames: config.usernames || [],
          hashtags: config.hashtags || [],
          locations: config.locations || [],
          maxResults: config.maxResults || 100,
          includeFollowers: config.includeFollowers || false,
          includeComments: config.includeComments || false
        }
      });

      toast.success(`🎉 ${data.scraped} perfis coletados do Instagram!`);
      return { success: true, data };

    } catch (error) {
      console.error('Erro no scraping Instagram:', error);
      toast.error('Erro ao coletar dados do Instagram');
      return { success: false, error: error.message };
    }
  }

  /**
   * Scraping do Facebook via Apify
   */
  async scrapeFacebook(config, campaignId) {
    try {
      console.log('📘 Iniciando scraping Facebook...');
      
      const { data } = await api.post('/integrations/apify/facebook', {
        campaignId,
        config: {
          pages: config.pages || [],
          groups: config.groups || [],
          events: config.events || [],
          maxResults: config.maxResults || 100,
          includeFollowers: config.includeFollowers || false,
          includeComments: config.includeComments || false
        }
      });

      toast.success(`🎉 ${data.scraped} perfis coletados do Facebook!`);
      return { success: true, data };

    } catch (error) {
      console.error('Erro no scraping Facebook:', error);
      toast.error('Erro ao coletar dados do Facebook');
      return { success: false, error: error.message };
    }
  }

  /**
   * Scraping do Google Maps
   */
  async scrapeGoogleMaps(config, campaignId) {
    try {
      console.log('🗺️ Iniciando scraping Google Maps...');
      
      const { data } = await api.post('/integrations/apify/google-maps', {
        campaignId,
        config: {
          searchTerms: config.searchTerms || [],
          locations: config.locations || [],
          categories: config.categories || [],
          maxResults: config.maxResults || 100,
          includeReviews: config.includeReviews || false,
          includePhotos: config.includePhotos || false
        }
      });

      toast.success(`🎉 ${data.scraped} empresas coletadas do Google Maps!`);
      return { success: true, data };

    } catch (error) {
      console.error('Erro no scraping Google Maps:', error);
      toast.error('Erro ao coletar dados do Google Maps');
      return { success: false, error: error.message };
    }
  }

  /**
   * Importa leads do Facebook Lead Ads
   */
  async importFacebookLeads(config, campaignId) {
    try {
      console.log('📘 Importando leads do Facebook...');
      
      const { data } = await api.post('/integrations/facebook/leads', {
        campaignId,
        config: {
          pageId: config.pageId,
          formIds: config.formIds || [],
          accessToken: config.accessToken,
          dateRange: config.dateRange || 30
        }
      });

      toast.success(`🎉 ${data.imported} leads importados do Facebook!`);
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao importar leads Facebook:', error);
      toast.error('Erro ao importar leads do Facebook');
      return { success: false, error: error.message };
    }
  }

  /**
   * Sincroniza com Google Sheets
   */
  async syncGoogleSheets(config, campaignId) {
    try {
      console.log('📋 Sincronizando com Google Sheets...');
      
      const { data } = await api.post('/integrations/google-sheets/sync', {
        campaignId,
        config: {
          spreadsheetId: config.spreadsheetId,
          sheetName: config.sheetName || 'Leads',
          mapping: config.mapping || {},
          syncDirection: config.syncDirection || 'import' // import, export, both
        }
      });

      toast.success(`🎉 ${data.synced} registros sincronizados!`);
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao sincronizar Google Sheets:', error);
      toast.error('Erro ao sincronizar planilha');
      return { success: false, error: error.message };
    }
  }

  /**
   * Integração com HubSpot
   */
  async syncHubSpot(config, campaignId) {
    try {
      console.log('📊 Sincronizando com HubSpot...');
      
      const { data } = await api.post('/integrations/hubspot/sync', {
        campaignId,
        config: {
          apiKey: config.apiKey,
          portalId: config.portalId,
          syncContacts: config.syncContacts || true,
          syncDeals: config.syncDeals || false,
          mapping: config.mapping || {}
        }
      });

      toast.success(`🎉 ${data.synced} contatos sincronizados com HubSpot!`);
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao sincronizar HubSpot:', error);
      toast.error('Erro ao sincronizar HubSpot');
      return { success: false, error: error.message };
    }
  }

  /**
   * Webhook genérico
   */
  async setupWebhook(config, campaignId) {
    try {
      console.log('🔗 Configurando webhook...');
      
      const { data } = await api.post('/integrations/webhook', {
        campaignId,
        config: {
          url: config.url,
          method: config.method || 'POST',
          headers: config.headers || {},
          secret: config.secret || '',
          events: config.events || ['lead_collected', 'contact_moved']
        }
      });

      toast.success('✅ Webhook configurado!');
      return { success: true, data };

    } catch (error) {
      console.error('Erro ao configurar webhook:', error);
      toast.error('Erro ao configurar webhook');
      return { success: false, error: error.message };
    }
  }

  /**
   * Valida configuração de integração
   */
  validateConfig(integrationType, config) {
    switch (integrationType) {
      case 'apify':
        if (!config.apiToken) {
          throw new Error('API Token do Apify é obrigatório');
        }
        break;
        
      case 'facebook':
        if (!config.accessToken) {
          throw new Error('Access Token do Facebook é obrigatório');
        }
        break;
        
      case 'googleSheets':
        if (!config.credentials) {
          throw new Error('Credenciais do Google são obrigatórias');
        }
        break;
        
      case 'hubspot':
        if (!config.apiKey) {
          throw new Error('API Key do HubSpot é obrigatória');
        }
        break;
        
      case 'webhook':
        if (!config.url) {
          throw new Error('URL do webhook é obrigatória');
        }
        break;
    }

    return config;
  }

  /**
   * Lista integrações ativas de uma campanha
   */
  async getActiveIntegrations(campaignId) {
    try {
      const { data } = await api.get(`/campaigns/${campaignId}/integrations`);
      
      // Atualiza cache local
      data.forEach(integration => {
        this.activeIntegrations.set(
          `${campaignId}_${integration.type}`, 
          integration
        );
      });

      return data;

    } catch (error) {
      console.error('Erro ao buscar integrações:', error);
      return [];
    }
  }

  /**
   * Remove integração
   */
  async removeIntegration(campaignId, integrationType) {
    try {
      await api.delete(`/campaigns/${campaignId}/integrations/${integrationType}`);
      
      this.activeIntegrations.delete(`${campaignId}_${integrationType}`);
      
      toast.success('Integração removida!');
      return { success: true };

    } catch (error) {
      console.error('Erro ao remover integração:', error);
      toast.error('Erro ao remover integração');
      return { success: false, error: error.message };
    }
  }

  /**
   * Testa conexão de uma integração
   */
  async testIntegration(integrationType, config) {
    try {
      const { data } = await api.post(`/integrations/${integrationType}/test`, {
        config
      });

      if (data.success) {
        toast.success('✅ Conexão testada com sucesso!');
      } else {
        toast.error('❌ Falha no teste de conexão');
      }

      return data;

    } catch (error) {
      console.error('Erro ao testar integração:', error);
      toast.error('Erro ao testar conexão');
      return { success: false, error: error.message };
    }
  }

  /**
   * Executa sincronização manual
   */
  async manualSync(campaignId, integrationType) {
    try {
      console.log(`🔄 Sincronização manual: ${integrationType}`);
      
      const { data } = await api.post(`/campaigns/${campaignId}/integrations/${integrationType}/sync`);
      
      toast.success(`✅ Sincronização concluída: ${data.synced} registros`);
      return data;

    } catch (error) {
      console.error('Erro na sincronização:', error);
      toast.error('Erro na sincronização manual');
      return { success: false, error: error.message };
    }
  }
}

export default new IntegrationService();