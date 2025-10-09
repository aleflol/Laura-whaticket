import CampaignBoard from "../../models/CampaignBoard";
import CampaignStage from "../../models/CampaignStage";
import AppError from "../../errors/AppError";

interface Request {
  campaignId: number;
  companyId: number;
  name?: string;
}

const CreateService = async ({ campaignId, companyId, name }: Request): Promise<CampaignBoard> => {
  // Verifica se já existe board para esta campanha
  const existingBoard = await CampaignBoard.findOne({
    where: { campaignId, companyId }
  });

  if (existingBoard) {
    return existingBoard;
  }

  // Cria o board
  const board = await CampaignBoard.create({
    name: name || `Board da Campanha #${campaignId}`,
    description: `Board Kanban criado automaticamente para a campanha`,
    campaignId,
    companyId,
    isActive: true,
    settings: {
      autoMove: true,
      colors: {
        sent: "#4caf50",
        no_response: "#ff9800", 
        responded: "#2196f3",
        products: "#9c27b0",
        converted: "#4caf50"
      }
    }
  });

  // Cria as colunas padrão
  const defaultStages = [
    {
      name: "📤 Enviado",
      slug: "sent",
      description: "Mensagens enviadas",
      color: "#4caf50",
      icon: "send",
      order: 1,
      isDefault: true,
      autoMoveRules: {
        trigger: "message_delivered",
        condition: "deliveredAt_not_null"
      },
      actions: ["resend", "move_to_no_response", "add_note"]
    },
    {
      name: "⏳ Não Respondeu",
      slug: "no_response", 
      description: "Sem resposta após X dias",
      color: "#ff9800",
      icon: "schedule",
      order: 2,
      isDefault: true,
      autoMoveRules: {
        trigger: "time_based",
        condition: "no_response_after_3_days"
      },
      actions: ["send_followup", "move_to_responded", "add_note", "mark_cold"]
    },
    {
      name: "💬 Respondeu",
      slug: "responded",
      description: "Cliente respondeu",
      color: "#2196f3", 
      icon: "chat",
      order: 3,
      isDefault: true,
      autoMoveRules: {
        trigger: "message_received",
        condition: "has_response_message"
      },
      actions: ["send_products", "move_to_products", "add_note", "schedule_call"]
    },
    {
      name: "🛍️ Produtos",
      slug: "products",
      description: "Interesse em produtos",
      color: "#9c27b0",
      icon: "shopping_cart",
      order: 4,
      isDefault: true,
      autoMoveRules: {
        trigger: "manual_only"
      },
      actions: ["send_catalog", "send_quote", "move_to_converted", "add_note"]
    },
    {
      name: "✅ Converteu",
      slug: "converted",
      description: "Cliente convertido/vendido",
      color: "#4caf50",
      icon: "check_circle",
      order: 5,
      isDefault: true,
      autoMoveRules: {
        trigger: "manual_only"
      },
      actions: ["add_note", "send_thanks", "schedule_followup"]
    }
  ];

  const stagePromises = defaultStages.map(stageData => 
    CampaignStage.create({
      ...stageData,
      campaignBoardId: board.id
    })
  );

  await Promise.all(stagePromises);

  // Recarrega com as stages
  await board.reload({
    include: [{
      model: CampaignStage,
      as: "stages",
      order: [["order", "ASC"]]
    }]
  });

  return board;
};

export default CreateService;