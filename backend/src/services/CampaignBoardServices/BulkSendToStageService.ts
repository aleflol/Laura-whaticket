import CampaignStage from "../../models/CampaignStage";
import CampaignContactStage from "../../models/CampaignContactStage";
import ContactListItem from "../../models/ContactListItem";
import Campaign from "../../models/Campaign";
import CampaignSetting from "../../models/CampaignSetting";
import AppError from "../../errors/AppError";

// Import do sistema de filas existente
const campaignQueue = require("../../queues").default;

interface BulkSendRequest {
  stageId: number;
  message?: string;
  templateId?: number;
  campaignId: number;
  companyId: number;
  userId: number;
  delay?: number;
}

interface BulkSendResponse {
  success: boolean;
  sentCount: number;
  errorCount: number;
  jobIds: string[];
}

const BulkSendToStageService = async ({
  stageId,
  message,
  templateId,
  campaignId,
  companyId,
  userId,
  delay = 0
}: BulkSendRequest): Promise<BulkSendResponse> => {

  // Verifica se a stage existe
  const stage = await CampaignStage.findByPk(stageId);
  if (!stage) {
    throw new AppError("ERR_STAGE_NOT_FOUND", 404);
  }

  // Busca todos os contatos desta stage
  const contactStages = await CampaignContactStage.findAll({
    where: { campaignStageId: stageId },
    include: [{
      model: ContactListItem,
      as: "contact"
    }]
  });

  if (contactStages.length === 0) {
    throw new AppError("ERR_NO_CONTACTS_IN_STAGE", 400);
  }

  // Busca configurações da campanha para intervalos
  const settings = await CampaignSetting.findAll({
    where: { companyId }
  });

  const settingsObj = settings.reduce((acc, setting) => {
    acc[setting.key] = setting.value;
    return acc;
  }, {} as any);

  const messageInterval = parseToMilliseconds(settingsObj.messageInterval || "00:00:10");
  const longerIntervalAfter = parseInt(settingsObj.longerIntervalAfter || "100");
  const greaterInterval = parseToMilliseconds(settingsObj.greaterInterval || "00:05:00");

  // Prepara mensagem (pode ser template ou mensagem direta)
  let finalMessage = message;
  if (templateId) {
    // TODO: Buscar template do banco
    finalMessage = "Mensagem do template"; // Placeholder
  }

  if (!finalMessage) {
    throw new AppError("ERR_MESSAGE_REQUIRED", 400);
  }

  const jobIds: string[] = [];
  let sentCount = 0;
  let errorCount = 0;

  // Envia para cada contato da stage
  for (let i = 0; i < contactStages.length; i++) {
    try {
      const contactStage = contactStages[i];
      const contact = contactStage.contact;

      // Calcula delay baseado no índice e configurações
      const calculatedDelay = calculateDelay(i, delay, longerIntervalAfter, greaterInterval, messageInterval);

      // Personaliza mensagem
      const personalizedMessage = finalMessage
        .replace(/{nome}/g, contact.name)
        .replace(/{numero}/g, contact.number)
        .replace(/{email}/g, contact.email || '');

      // Adiciona job na fila (reutilizando sistema existente)
      const job = await campaignQueue.add(
        "BulkSendMessage",
        {
          contactId: contact.id,
          contactNumber: contact.number,
          message: personalizedMessage,
          campaignId,
          stageId,
          userId,
          metadata: {
            source: "bulk_send_stage",
            stageName: stage.name
          }
        },
        {
          delay: calculatedDelay,
          removeOnComplete: true,
          removeOnFail: false
        }
      );

      jobIds.push(job.id);
      sentCount++;

    } catch (error) {
      console.error(`Erro ao enviar para contato ${contactStages[i].contact.name}:`, error);
      errorCount++;
    }
  }

  // Log da operação
  console.log(`Bulk send iniciado: Stage=${stage.name}, Contatos=${sentCount}, Erros=${errorCount}`);

  return {
    success: true,
    sentCount,
    errorCount,
    jobIds
  };
};

/**
 * Calcula delay baseado no sistema de intervalos da campanha
 */
function calculateDelay(index: number, baseDelay: number, longerIntervalAfter: number, greaterInterval: number, messageInterval: number): number {
  if (index % longerIntervalAfter === 0 && index > 0) {
    return baseDelay + (index / longerIntervalAfter) * greaterInterval;
  } else {
    return baseDelay + Math.floor(Math.random() * messageInterval);
  }
}

/**
 * Converte string de tempo em milissegundos
 */
function parseToMilliseconds(timeString: string): number {
  const [hours, minutes, seconds] = timeString.split(':').map(Number);
  return (hours * 3600 + minutes * 60 + seconds) * 1000;
}

export default BulkSendToStageService;