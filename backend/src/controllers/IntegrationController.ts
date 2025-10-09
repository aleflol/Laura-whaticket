import { Request, Response } from "express";
import axios from "axios";
import AppError from "../errors/AppError";
import CreateLeadListService from "../services/LeadListServices/CreateService";
import CreateLeadListItemService from "../services/LeadListServices/CreateLeadListItemService";
import ListSettingsService from "../services/SettingServices/ListSettingsService";
import UpdateSettingService from "../services/SettingServices/UpdateSettingService";
import LeadList from "../models/LeadList";
import LeadListItem from "../models/LeadListItem";

interface N8nLead {
  nome?: string;
  name?: string;
  title?: string;
  telefone?: string;
  phone?: string;
  email?: string;
  localizacao?: string;
  location?: string;
  address?: string;
  city?: string;
  cidade?: string;
  endereco?: string;
  [key: string]: any;
}

// Listar leads existentes
export const getLeadsList = async (req: Request, res: Response): Promise<Response> => {
  try {
    console.log('=== DEBUG getLeadsList ===');
    console.log('URL:', req.originalUrl);
    console.log('Method:', req.method);
    console.log('Params:', req.params);
    console.log('User:', req.user ? { id: req.user.id, companyId: req.user.companyId } : 'undefined');
    
    const { companyId } = req.user;
    const { campaignId } = req.params;

    console.log(`Buscando leads para companyId: ${companyId}, campaignId: ${campaignId}`);

    // Primeiro, vamos buscar apenas as LeadLists
    const leadLists = await LeadList.findAll({
      where: { companyId },
      order: [['createdAt', 'DESC']]
    });

    console.log(`Encontradas ${leadLists.length} leadLists`);

    // Agora buscar os leads separadamente
    const allLeads = [];
    
    for (const leadList of leadLists) {
      const leads = await LeadListItem.findAll({
        where: { leadListId: leadList.id }
      });
      
      console.log(`LeadList "${leadList.name}" (ID: ${leadList.id}) tem ${leads.length} leads`);
      
      leads.forEach(lead => {
        allLeads.push({
          id: lead.id,
          name: lead.name,
          phone: lead.number,
          email: lead.email || '',
          location: lead.customFields?.localizacao || lead.customFields?.endereco || lead.customFields?.cidade || '',
          source: lead.source || 'manual',
          createdAt: lead.createdAt,
          leadListName: leadList.name
        });
      });
    }

    console.log(`Total de leads consolidados: ${allLeads.length}`);

    return res.json({
      success: true,
      leads: allLeads,
      total: allLeads.length,
      leadLists: leadLists.map(list => ({
        id: list.id,
        name: list.name,
        totalLeads: list.totalLeads || 0,
        source: list.source,
        createdAt: list.createdAt
      }))
    });

  } catch (error) {
    console.error('Erro ao buscar leads existentes:', error);
    throw new AppError("ERR_GET_LEADS_FAILED", 500);
  }
};

// Buscar leads via n8n (novo método genérico)
export const searchLeadsGeneric = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const { campaignId, searchQuery } = req.body;

  if (!searchQuery || searchQuery.trim().length === 0) {
    throw new AppError("ERR_SEARCH_QUERY_REQUIRED", 400);
  }

  try {
    // Buscar configuração do n8n
    const settings = await ListSettingsService({ companyId });
    console.log('Configurações encontradas:', settings.map(s => ({ key: s.key, value: s.value })));
    const n8nWebhookUrl = settings.find(s => s.key === 'n8nWebhookUrl')?.value;
    console.log('URL do webhook n8n:', n8nWebhookUrl);

    if (!n8nWebhookUrl) {
      console.error('Webhook n8n não configurado para companyId:', companyId);
      throw new AppError("ERR_N8N_WEBHOOK_NOT_CONFIGURED", 400);
    }

    // Fazer requisição para o n8n
    const response = await axios.post(n8nWebhookUrl, {
      query: searchQuery,
      campaignId: campaignId || 'generic',
      companyId: companyId
    }, {
      timeout: 30000 // 30 segundos timeout
    });

    console.log('Resposta do n8n:', response.data);

    // Processar resposta do n8n
    let leads: N8nLead[] = [];
    
    // Verifica primeiro se response.data tem a propriedade 'data' com array
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      // Formato do n8n: { data: [...], total: X, status: "success" }
      leads = response.data.data;
      console.log('Processando leads do formato { data: [...] }:', leads.length, 'leads encontrados');
    } else if (response.data && response.data.barbearias && Array.isArray(response.data.barbearias)) {
      // Formato específico: { barbearias: [...], total: X, status: "success" }
      leads = response.data.barbearias;
      console.log('Processando leads do formato { barbearias: [...] }:', leads.length, 'leads encontrados');
    } else if (Array.isArray(response.data)) {
      // Array direto
      leads = response.data;
      console.log('Processando leads do formato array direto:', leads.length, 'leads encontrados');
    } else if (response.data.leads && Array.isArray(response.data.leads)) {
      // Formato alternativo
      leads = response.data.leads;
      console.log('Processando leads do formato { leads: [...] }:', leads.length, 'leads encontrados');
    } else {
      console.error('Formato de resposta inesperado do n8n.');
      console.error('Tipo de response.data:', typeof response.data);
      console.error('Chaves do objeto:', Object.keys(response.data || {}));
      console.error('Conteúdo completo:', JSON.stringify(response.data, null, 2));
      throw new AppError("ERR_INVALID_N8N_RESPONSE", 500);
    }

    // Criar LeadList para a campanha se não existir
    let leadList = await LeadList.findOne({
      where: { 
        companyId,
        name: `Busca: ${searchQuery}`
      }
    });

    if (!leadList) {
      leadList = await CreateLeadListService({
        name: `Busca: ${searchQuery}`,
        description: `Leads coletados via n8n para: ${searchQuery}`,
        source: 'n8n',
        sourceConfig: { searchQuery, webhookUrl: n8nWebhookUrl },
        status: 'ATIVA',
        companyId
      });
    }

    // Validar e processar leads com verificação de duplicatas
    const processedLeads = [];
    const newLeads = [];
    const duplicateLeads = [];

    for (const lead of leads) {
      const leadName = lead.nome || lead.name || lead.title || 'Lead sem nome';
      const leadPhone = (lead.telefone || lead.phone || '').replace(/[\s\-\(\)]/g, ''); // Remove espaços, hífens e parênteses
      
      console.log(`Processando lead: ${leadName}, telefone original: "${lead.telefone || lead.phone || ''}", telefone limpo: "${leadPhone}"`);
      
      // Verificar se já existe lead com mesmo nome e telefone
      const existingLead = await LeadListItem.findOne({
        where: {
          leadListId: leadList.id,
          name: leadName,
          number: leadPhone
        }
      });

      if (!existingLead && leadPhone) {
        // Lead novo - adicionar
        try {
          console.log(`Tentando salvar lead: ${leadName} - ${leadPhone}`);
          
          const newLead = await CreateLeadListItemService({
            name: leadName,
            number: leadPhone,
            email: lead.email || null,
            customFields: {
              localizacao: lead.localizacao || lead.location || lead.address,
              cidade: lead.cidade || lead.city,
              endereco: lead.endereco || lead.address,
              ...lead
            },
            source: 'n8n',
            quality: 5,
            leadListId: leadList.id
          });
          
          console.log(`Lead salvo com sucesso: ID ${newLead.id}`);
          
          newLeads.push({
            nome: leadName,
            telefone: leadPhone,
            email: lead.email || '',
            localizacao: lead.localizacao || lead.location || lead.address || lead.city || ''
          });
          processedLeads.push(newLead);
        } catch (error) {
          console.error(`Erro ao salvar lead ${leadName}:`, error.message || error);
        }
      } else {
        // Lead duplicado ou sem telefone
        if (!leadPhone) {
          console.log(`Lead ${leadName} ignorado: sem telefone`);
        } else {
          console.log(`Lead ${leadName} ignorado: duplicado`);
          duplicateLeads.push(leadName);
        }
      }
    }

    // Atualizar total de leads na lista
    const totalLeads = await LeadListItem.count({ where: { leadListId: leadList.id } });
    leadList.totalLeads = totalLeads;
    await leadList.save();

    return res.json({
      success: true,
      leads: newLeads,
      total: newLeads.length,
      duplicates: duplicateLeads.length,
      searchQuery: searchQuery,
      leadListId: leadList.id
    });
  } catch (error) {
    console.error('Erro ao buscar leads via n8n:', error);
    
    if (axios.isAxiosError(error)) {
      const status = error.response?.status || 500;
      const message = error.response?.data?.message || error.message;
      throw new AppError(`ERR_N8N_REQUEST_FAILED: ${message}`, status);
    }
    
    throw new AppError("ERR_SEARCH_LEADS_FAILED", 500);
  }
};

// Buscar leads via n8n
export const searchLeads = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const { campaignId } = req.params;
  const { searchQuery } = req.body;

  if (!searchQuery || searchQuery.trim().length === 0) {
    throw new AppError("ERR_SEARCH_QUERY_REQUIRED", 400);
  }

  try {
    // Buscar configuração do n8n
    const settings = await ListSettingsService({ companyId });
    console.log('Configurações encontradas:', settings.map(s => ({ key: s.key, value: s.value })));
    const n8nWebhookUrl = settings.find(s => s.key === 'n8nWebhookUrl')?.value;
    console.log('URL do webhook n8n:', n8nWebhookUrl);

    if (!n8nWebhookUrl) {
      console.error('Webhook n8n não configurado para companyId:', companyId);
      throw new AppError("ERR_N8N_WEBHOOK_NOT_CONFIGURED", 400);
    }

    // Fazer requisição para o n8n
    const response = await axios.post(n8nWebhookUrl, {
      query: searchQuery,
      campaignId: campaignId,
      companyId: companyId
    }, {
      timeout: 30000 // 30 segundos timeout
    });

    console.log('Resposta do n8n:', response.data);
    
    // Processar resposta do n8n
    let leads: N8nLead[] = [];
    
    // Verifica primeiro se response.data tem a propriedade 'data' com array
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      // Formato do n8n: { data: [...], total: X, status: "success" }
      leads = response.data.data;
      console.log('Processando leads do formato { data: [...] }:', leads.length, 'leads encontrados');
    } else if (response.data && response.data.barbearias && Array.isArray(response.data.barbearias)) {
      // Formato específico: { barbearias: [...], total: X, status: "success" }
      leads = response.data.barbearias;
      console.log('Processando leads do formato { barbearias: [...] }:', leads.length, 'leads encontrados');
    } else if (Array.isArray(response.data)) {
      // Array direto
      leads = response.data;
      console.log('Processando leads do formato array direto:', leads.length, 'leads encontrados');
    } else if (response.data.leads && Array.isArray(response.data.leads)) {
      // Formato alternativo
      leads = response.data.leads;
      console.log('Processando leads do formato { leads: [...] }:', leads.length, 'leads encontrados');
    } else {
      console.error('Resposta do n8n não é um array válido.');
      console.error('Tipo de response.data:', typeof response.data);
      console.error('Chaves do objeto:', Object.keys(response.data || {}));
      console.error('Conteúdo completo:', JSON.stringify(response.data, null, 2));
      throw new AppError("ERR_INVALID_N8N_RESPONSE", 400);
    }

    // Criar LeadList para a campanha
    const leadList = await CreateLeadListService({
      name: `Busca: ${searchQuery}`,
      description: `Leads coletados via n8n para campanha ${campaignId}`,
      source: 'n8n',
      sourceConfig: { searchQuery, webhookUrl: n8nWebhookUrl },
      status: 'ATIVA',
      companyId
    });

    // Salvar leads na LeadList
    const savedLeads = [];
    for (const lead of leads) {
      try {
        const leadItem = await CreateLeadListItemService({
          name: lead.nome || lead.name || lead.title || 'Lead sem nome',
          number: lead.telefone || lead.phone || '',
          email: lead.email || null,
          customFields: {
            localizacao: lead.localizacao || lead.location || lead.address,
            cidade: lead.cidade || lead.city,
            endereco: lead.endereco || lead.address,
            ...lead
          },
          source: 'n8n',
          quality: 5, // Score padrão
          leadListId: leadList.id
        });
        savedLeads.push(leadItem);
      } catch (error) {
        console.error(`Erro ao salvar lead ${lead.nome || lead.name || lead.title}:`, error);
        // Continua processando outros leads mesmo se um falhar
      }
    }

    // Atualizar total de leads na lista
    leadList.totalLeads = savedLeads.length;
    await leadList.save();

    return res.status(200).json({
      leadList,
      leads: savedLeads,
      totalFound: leads.length,
      totalSaved: savedLeads.length
    });

  } catch (error) {
    console.error('Erro ao buscar leads via n8n:', error);

    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new AppError("ERR_N8N_TIMEOUT", 408);
      }
      throw new AppError(`ERR_N8N_REQUEST_FAILED: ${error.message}`, 400);
    }

    throw error;
  }
};

// Atualizar configuração do n8n
export const updateN8nConfig = async (req: Request, res: Response): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { companyId } = req.user;
  const { webhookUrl } = req.body;

  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    throw new AppError("ERR_INVALID_WEBHOOK_URL", 400);
  }

  const setting = await UpdateSettingService({
    key: 'n8nWebhookUrl',
    value: webhookUrl,
    companyId
  });

  return res.status(200).json(setting);
};

// Gerenciar Kanban de leads - TEMPORARIAMENTE DESABILITADO
/*
export const getLeadKanban = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const { campaignId } = req.params;

  try {
    // Buscar LeadList da campanha
    const leadList = await LeadList.findOne({
      where: { companyId },
      include: [{
        model: LeadListItem,
        as: 'leads'
      }]
    });

    if (!leadList) {
      return res.status(404).json({ error: "Nenhuma lista de leads encontrada" });
    }

    // Organizar leads por status do Kanban
    const kanbanStages = {
      new_leads: [],
      sent: [],
      no_response: [],
      responded: [],
      products: [],
      converted: []
    };

    leadList.leads.forEach(lead => {
      const status = lead.kanbanStatus || 'new_leads';
      if (kanbanStages[status]) {
        kanbanStages[status].push(lead);
      } else {
        kanbanStages.new_leads.push(lead);
      }
    });

    return res.status(200).json({
      leadList,
      kanbanStages,
      totalLeads: leadList.leads.length
    });

  } catch (error) {
    console.error('Erro ao buscar Kanban de leads:', error);
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
};
*/

// Mover lead no Kanban - TEMPORARIAMENTE DESABILITADO
/*
export const moveLeadInKanban = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const { leadId } = req.params;
  const { newStatus, notes } = req.body;

  try {
    const lead = await LeadListItem.findOne({
      where: { id: leadId },
      include: [{
        model: LeadList,
        as: 'leadList',
        where: { companyId }
      }]
    });

    if (!lead) {
      return res.status(404).json({ error: "Lead não encontrado" });
    }

    // Validar status
    const validStatuses = ['new_leads', 'sent', 'no_response', 'responded', 'products', 'converted'];
    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ error: "Status inválido" });
    }

    // Atualizar status
    lead.kanbanStatus = newStatus;
    if (notes) {
      lead.kanbanNotes = notes;
    }

    await lead.save();

    return res.status(200).json({
      lead,
      message: "Lead movido com sucesso"
    });

  } catch (error) {
    console.error('Erro ao mover lead no Kanban:', error);
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
};
*/

// Buscar configuração atual do n8n
export const getN8nConfig = async (req: Request, res: Response): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { companyId } = req.user;

  const settings = await ListSettingsService({ companyId });
  const n8nConfig = settings.find(s => s.key === 'n8nWebhookUrl');

  return res.status(200).json({
    webhookUrl: n8nConfig?.value || null
  });
};

// Receber leads do n8n via webhook
export const receiveN8nLeads = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { leads, campaignId, companyId, searchQuery } = req.body;

    console.log('Recebendo leads do n8n:', { leadsCount: leads?.length, campaignId, companyId, searchQuery });

    if (!Array.isArray(leads)) {
      return res.status(400).json({ error: "Leads deve ser um array" });
    }

    if (!campaignId || !companyId) {
      return res.status(400).json({ error: "campaignId e companyId são obrigatórios" });
    }

    // Criar LeadList para a campanha
    const leadList = await CreateLeadListService({
      name: searchQuery ? `Busca: ${searchQuery}` : `Leads do n8n - ${new Date().toISOString()}`,
      description: `Leads recebidos via webhook n8n para campanha ${campaignId}`,
      source: 'n8n',
      sourceConfig: { webhookReceived: true, searchQuery },
      status: 'ATIVA',
      companyId
    });

    // Salvar leads na LeadList
    const savedLeads = [];
    for (const lead of leads) {
      try {
        const leadItem = await CreateLeadListItemService({
          name: lead.nome || lead.name || 'Lead sem nome',
          number: lead.telefone || lead.phone || lead.number,
          email: lead.email || null,
          customFields: {
            localizacao: lead.localizacao || lead.location,
            ...lead
          },
          source: 'n8n_webhook',
          quality: lead.quality || 5, // Score padrão
          leadListId: leadList.id
        });
        savedLeads.push(leadItem);
      } catch (error) {
        console.error(`Erro ao salvar lead ${lead.nome || lead.name}:`, error);
        // Continua processando outros leads mesmo se um falhar
      }
    }

    // Atualizar total de leads na lista
    leadList.totalLeads = savedLeads.length;
    await leadList.save();

    console.log(`Leads salvos: ${savedLeads.length} de ${leads.length}`);

    return res.status(200).json({
      success: true,
      leadList,
      leads: savedLeads,
      totalReceived: leads.length,
      totalSaved: savedLeads.length
    });

  } catch (error) {
    console.error('Erro ao receber leads do n8n:', error);
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
};