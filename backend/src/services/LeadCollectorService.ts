import LeadList from "../models/LeadList";
import LeadListItem from "../models/LeadListItem";
import LeadCollectorConfig from "../models/LeadCollectorConfig";
import ContactList from "../models/ContactList";
import ContactListItem from "../models/ContactListItem";
import AppError from "../errors/AppError";

// Fallback se logger não existir
let logger: any;
try {
  logger = require("../utils/logger").logger;
} catch {
  logger = console;
}

interface LeadData {
  name: string;
  number: string;
  email?: string;
  customFields?: any;
  source?: string;
  sourceUrl?: string;
  quality?: number;
}

class LeadCollectorService {
  /**
   * Adiciona leads a uma LeadList
   */
  async addLeadsToList(leadListId: number, leads: LeadData[], companyId: number): Promise<void> {
    const leadList = await LeadList.findOne({
      where: { id: leadListId, companyId }
    });

    if (!leadList) {
      throw new AppError("ERR_NO_LEADLIST_FOUND", 404);
    }

    const createdLeads = [];

    for (const leadData of leads) {
      try {
        // Verifica se o lead já existe na lista
        const existingLead = await LeadListItem.findOne({
          where: {
            leadListId,
            number: leadData.number
          }
        });

        if (!existingLead) {
          const lead = await LeadListItem.create({
            ...leadData,
            leadListId,
            quality: leadData.quality || 5,
            isConverted: false
          });
          createdLeads.push(lead);
        } else {
          // Atualiza dados se o lead já existe mas com informações melhores
          if (leadData.quality && leadData.quality > existingLead.quality) {
            await existingLead.update({
              ...leadData,
              quality: leadData.quality
            });
          }
        }
      } catch (error) {
        logger.error(`Erro ao adicionar lead ${leadData.number}: ${error}`);
      }
    }

    // Atualiza contador da lista
    await leadList.update({
      totalLeads: await LeadListItem.count({ where: { leadListId } }),
      lastSyncAt: new Date()
    });

    logger.info(`Adicionados ${createdLeads.length} leads à lista ${leadList.name}`);
  }

  /**
   * Processa webhook de leads (n8n, Apify, etc.)
   */
  async processWebhook(webhookData: any, source: string, companyId: number): Promise<void> {
    try {
      const config = await LeadCollectorConfig.findOne({
        where: { source, companyId, isActive: true }
      });

      if (!config) {
        throw new AppError("ERR_NO_ACTIVE_COLLECTOR_CONFIG");
      }

      // Mapeia campos baseado na configuração
      const mappedLeads = this.mapWebhookData(webhookData, config.fieldMapping);

      // Cria ou atualiza LeadList para este collector
      const [leadList] = await LeadList.findOrCreate({
        where: {
          source,
          companyId,
          name: `${config.name} - ${new Date().toLocaleDateString()}`
        },
        defaults: {
          description: `Lista automática criada via ${source}`,
          source,
          companyId,
          status: "COLETANDO",
          totalLeads: 0,
          convertedToContacts: 0
        }
      });

      await this.addLeadsToList(leadList.id, mappedLeads, companyId);

      // Atualiza estatísticas do collector
      await config.update({
        totalCollected: config.totalCollected + mappedLeads.length,
        lastSyncAt: new Date(),
        errorCount: 0,
        lastError: null
      });

    } catch (error) {
      logger.error(`Erro ao processar webhook ${source}: ${error}`);
      
      // Atualiza erro no config
      const config = await LeadCollectorConfig.findOne({
        where: { source, companyId, isActive: true }
      });
      
      if (config) {
        await config.update({
          errorCount: config.errorCount + 1,
          lastError: error.message
        });
      }
    }
  }

  /**
   * Converte LeadList para ContactList (para usar em campanhas)
   */
  async convertToContactList(
    leadListId: number, 
    contactListName: string, 
    companyId: number,
    qualityThreshold: number = 1
  ): Promise<ContactList> {
    const leadList = await LeadList.findOne({
      where: { id: leadListId, companyId },
      include: ["leads"]
    });

    if (!leadList) {
      throw new AppError("ERR_NO_LEADLIST_FOUND", 404);
    }

    // Filtra leads por qualidade
    const qualityLeads = leadList.leads.filter(lead => 
      !lead.isConverted && lead.quality >= qualityThreshold
    );

    if (qualityLeads.length === 0) {
      throw new AppError("ERR_NO_LEADS_TO_CONVERT");
    }

    // Cria ContactList
    const contactList = await ContactList.create({
      name: contactListName,
      companyId
    });

    // Converte leads para contacts
    const contactPromises = qualityLeads.map(async (lead) => {
      try {
        // Verifica se já existe contact com este número
        const existingContact = await ContactListItem.findOne({
          where: { number: lead.number }
        });

        if (!existingContact) {
          const contact = await ContactListItem.create({
            name: lead.name,
            number: lead.number,
            email: lead.email,
            contactListId: contactList.id,
            companyId
          });

          // Marca lead como convertido
          await lead.update({
            isConverted: true,
            convertedAt: new Date()
          });

          return contact;
        }
      } catch (error) {
        logger.error(`Erro ao converter lead ${lead.id}: ${error}`);
      }
    });

    await Promise.all(contactPromises);

    // Atualiza estatísticas
    const convertedCount = await LeadListItem.count({
      where: { leadListId, isConverted: true }
    });

    await leadList.update({
      convertedToContacts: convertedCount
    });

    await contactList.reload({
      include: ["contacts"]
    });

    logger.info(`Convertidos ${qualityLeads.length} leads para ContactList ${contactList.name}`);

    return contactList;
  }

  /**
   * Mapeia dados do webhook baseado na configuração
   */
  private mapWebhookData(webhookData: any, fieldMapping: any): LeadData[] {
    const leads: LeadData[] = [];
    const data = Array.isArray(webhookData) ? webhookData : [webhookData];

    for (const item of data) {
      try {
        const lead: LeadData = {
          name: this.getFieldValue(item, fieldMapping.name) || "Lead sem nome",
          number: this.getFieldValue(item, fieldMapping.number) || "",
          email: this.getFieldValue(item, fieldMapping.email),
          customFields: {},
          source: fieldMapping.source || "webhook",
          sourceUrl: this.getFieldValue(item, fieldMapping.sourceUrl),
          quality: parseInt(this.getFieldValue(item, fieldMapping.quality)) || 5
        };

        // Mapeia campos customizados
        if (fieldMapping.customFields) {
          for (const [key, fieldPath] of Object.entries(fieldMapping.customFields)) {
            lead.customFields[key] = this.getFieldValue(item, fieldPath as string);
          }
        }

        // Validação básica
        if (lead.number && lead.number.length >= 10) {
          leads.push(lead);
        }
      } catch (error) {
        logger.error(`Erro ao mapear item do webhook: ${error}`);
      }
    }

    return leads;
  }

  /**
   * Obtém valor de campo aninhado (ex: "user.profile.name")
   */
  private getFieldValue(obj: any, path: string): any {
    if (!path) return null;
    
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }
}

export default new LeadCollectorService();