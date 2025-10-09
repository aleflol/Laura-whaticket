import LeadList from "../../models/LeadList";
import AppError from "../../errors/AppError";

const DeleteService = async (id: string | number, companyId: number): Promise<void> => {
  const leadList = await LeadList.findOne({
    where: { id, companyId }
  });

  if (!leadList) {
    throw new AppError("ERR_NO_LEADLIST_FOUND", 404);
  }

  // Verifica se não há leads convertidos (proteção de dados)
  if (leadList.convertedToContacts > 0) {
    throw new AppError("ERR_LEADLIST_HAS_CONVERTED_CONTACTS");
  }

  await leadList.destroy();
};

export default DeleteService;