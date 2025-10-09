import CampaignBoard from "../../models/CampaignBoard";
import CampaignStage from "../../models/CampaignStage";
import CampaignContactStage from "../../models/CampaignContactStage";
import ContactListItem from "../../models/ContactListItem";
import CampaignShipping from "../../models/CampaignShipping";
import Campaign from "../../models/Campaign";
import { Op } from "sequelize";

interface BoardData {
  board: CampaignBoard;
  stages: Array<{
    stage: CampaignStage;
    contacts: Array<{
      contact: ContactListItem;
      shipping: CampaignShipping;
      stageData: CampaignContactStage;
    }>;
    count: number;
  }>;
  metrics: {
    totalContacts: number;
    sentCount: number;
    respondedCount: number;
    convertedCount: number;
    responseRate: number;
    conversionRate: number;
  };
}

const ShowService = async (campaignId: number, companyId: number): Promise<BoardData> => {
  // Busca o board da campanha
  const board = await CampaignBoard.findOne({
    where: { campaignId, companyId },
    include: [{
      model: CampaignStage,
      as: "stages",
      order: [["order", "ASC"]]
    }]
  });

  if (!board) {
    // Se não existe, cria automaticamente
    const CreateBoardService = await import("./CreateService");
    const newBoard = await CreateBoardService.default({ campaignId, companyId });
    return ShowService(campaignId, companyId); // Recursão para buscar o board criado
  }

  // Busca a campanha e seus contatos
  const campaign = await Campaign.findByPk(campaignId, {
    include: [{
      model: require("../models/ContactList"),
      include: [{
        model: ContactListItem,
        as: "contacts"
      }]
    }]
  });

  if (!campaign) {
    throw new Error("Campaign not found");
  }

  // Organiza contatos por stage
  const stagesData = await Promise.all(
    board.stages.map(async (stage) => {
      let contacts = [];

      if (stage.slug === "sent") {
        // Contatos com mensagem enviada
        const shippings = await CampaignShipping.findAll({
          where: {
            campaignId,
            deliveredAt: { [Op.not]: null }
          },
          include: [{
            model: ContactListItem,
            as: "contact"
          }]
        });

        contacts = shippings.map(shipping => ({
          contact: shipping.contact,
          shipping,
          stageData: null
        }));

      } else {
        // Contatos movidos manualmente para esta stage
        const contactStages = await CampaignContactStage.findAll({
          where: { campaignStageId: stage.id },
          include: [{
            model: ContactListItem,
            as: "contact"
          }]
        });

        contacts = await Promise.all(
          contactStages.map(async (contactStage) => {
            const shipping = await CampaignShipping.findOne({
              where: {
                campaignId,
                contactId: contactStage.contactListItemId
              }
            });

            return {
              contact: contactStage.contact,
              shipping,
              stageData: contactStage
            };
          })
        );
      }

      return {
        stage,
        contacts,
        count: contacts.length
      };
    })
  );

  // Calcula métricas
  const totalContacts = campaign.contactList?.contacts?.length || 0;
  const sentCount = await CampaignShipping.count({
    where: {
      campaignId,
      deliveredAt: { [Op.not]: null }
    }
  });

  // Para calcular "respondeu", precisaríamos integrar com sistema de mensagens
  // Por enquanto, usamos contatos na stage "responded"
  const respondedCount = stagesData.find(s => s.stage.slug === "responded")?.count || 0;
  const convertedCount = stagesData.find(s => s.stage.slug === "converted")?.count || 0;

  const metrics = {
    totalContacts,
    sentCount,
    respondedCount,
    convertedCount,
    responseRate: sentCount > 0 ? (respondedCount / sentCount) * 100 : 0,
    conversionRate: sentCount > 0 ? (convertedCount / sentCount) * 100 : 0
  };

  return {
    board,
    stages: stagesData,
    metrics
  };
};

export default ShowService;