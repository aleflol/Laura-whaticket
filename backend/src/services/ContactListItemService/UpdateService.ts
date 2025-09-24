import AppError from "../../errors/AppError";
import ContactListItem from "../../models/ContactListItem";
import { logger } from "../../utils/logger";
import CheckContactNumber from "../WbotServices/CheckNumber";

interface Data {
  id: number | string;
  name: string;
  number: string;
  email?: string;
}

const UpdateService = async (data: Data): Promise<ContactListItem> => {
  const { id, name, number, email } = data;

  try {
    const record = await ContactListItem.findByPk(id);

    if (!record) {
      logger.warn(`⚠️ Tentativa de atualizar ContactListItem inexistente: ID ${id}`);
      throw new AppError("ERR_NO_CONTACTLISTITEM_FOUND", 404);
    }

    await record.update({
      name,
      number,
      email
    });

    // Validação do número do WhatsApp
    try {
      const response = await CheckContactNumber(record.number, record.companyId);
      record.isWhatsappValid = response.exists;
      const validatedNumber = response.jid.replace(/\D/g, "");
      record.number = validatedNumber;
      await record.save();
      
      logger.info(`✅ ContactListItem atualizado e número validado: ID ${id}, Number: ${validatedNumber}`);
    } catch (numberValidationError: any) {
      logger.warn(`⚠️ Falha na validação do número para ContactListItem ID ${id}: ${record.number} - ${numberValidationError.message}`);
      // Continua mesmo se a validação falhar, apenas marca como inválido
      record.isWhatsappValid = false;
      await record.save();
    }

    return record;
  } catch (error: any) {
    // Se for erro conhecido de não encontrado, relançar
    if (error.statusCode === 404) {
      throw error;
    }
    
    // Para outros erros, logar e relançar com contexto
    logger.error(`❌ Erro ao atualizar ContactListItem ID ${id}:`, error);
    throw new AppError("Erro interno ao atualizar item da lista de contatos", 500);
  }
};

export default UpdateService;
