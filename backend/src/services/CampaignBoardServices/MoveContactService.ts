import CampaignContactStage from "../../models/CampaignContactStage";
import CampaignStage from "../../models/CampaignStage";
import ContactListItem from "../../models/ContactListItem";
import User from "../../models/User";
import AppError from "../../errors/AppError";

interface MoveContactRequest {
  contactListItemId: number;
  fromStageId?: number;
  toStageId: number;
  userId?: number;
  notes?: string;
  metadata?: any;
}

const MoveContactService = async ({
  contactListItemId,
  fromStageId,
  toStageId,
  userId,
  notes,
  metadata
}: MoveContactRequest): Promise<CampaignContactStage> => {
  
  // Verifica se o contato existe
  const contact = await ContactListItem.findByPk(contactListItemId);
  if (!contact) {
    throw new AppError("ERR_CONTACT_NOT_FOUND", 404);
  }

  // Verifica se a stage de destino existe
  const toStage = await CampaignStage.findByPk(toStageId);
  if (!toStage) {
    throw new AppError("ERR_STAGE_NOT_FOUND", 404);
  }

  // Remove da stage anterior se existir
  if (fromStageId) {
    await CampaignContactStage.destroy({
      where: {
        contactListItemId,
        campaignStageId: fromStageId
      }
    });
  }

  // Remove qualquer posição atual do contato (um contato só pode estar em uma stage)
  await CampaignContactStage.destroy({
    where: { contactListItemId }
  });

  // Adiciona à nova stage
  const contactStage = await CampaignContactStage.create({
    contactListItemId,
    campaignStageId: toStageId,
    previousStageId: fromStageId || null,
    movedAt: new Date(),
    movedByUserId: userId || null,
    notes: notes || null,
    metadata: metadata || null
  });

  await contactStage.reload({
    include: [
      { model: CampaignStage, as: "campaignStage" },
      { model: ContactListItem, as: "contact" },
      { model: User, as: "movedBy", attributes: ["id", "name"] }
    ]
  });

  return contactStage;
};

export default MoveContactService;