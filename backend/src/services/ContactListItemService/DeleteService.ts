import ContactListItem from "../../models/ContactListItem";
import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";

const DeleteService = async (id: string): Promise<void> => {
  try {
    const record = await ContactListItem.findOne({
      where: { id }
    });

    if (!record) {
      logger.warn(`⚠️ Tentativa de deletar ContactListItem inexistente: ID ${id}`);
      throw new AppError("ERR_NO_CONTACTLISTITEM_FOUND", 404);
    }

    await record.destroy();
    logger.info(`✅ ContactListItem deletado com sucesso: ID ${id}`);
  } catch (error: any) {
    // Se for erro conhecido de não encontrado, relançar
    if (error.statusCode === 404) {
      throw error;
    }
    
    // Para outros erros, logar e relançar com contexto
    logger.error(`❌ Erro ao deletar ContactListItem ID ${id}:`, error);
    throw new AppError("Erro interno ao deletar item da lista de contatos", 500);
  }
};

export default DeleteService;
