import ContactListItem from "../../models/ContactListItem";
import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";

const ShowService = async (id: string | number): Promise<ContactListItem> => {
  try {
    const record = await ContactListItem.findByPk(id);

    if (!record) {
      logger.warn(`⚠️ ContactListItem não encontrado: ID ${id}`);
      throw new AppError("ERR_NO_CONTACTLISTITEM_FOUND", 404);
    }

    return record;
  } catch (error: any) {
    // Se for erro conhecido de não encontrado, relançar
    if (error.statusCode === 404) {
      throw error;
    }
    
    // Para outros erros, logar e relançar com contexto
    logger.error(`❌ Erro ao buscar ContactListItem ID ${id}:`, error);
    throw new AppError("Erro interno ao buscar item da lista de contatos", 500);
  }
};

export default ShowService;
