import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import FindOrCreateTicketService from "../TicketServices/FindOrCreateTicketService";
import NormalizePhoneNumber from "../../helpers/NormalizePhoneNumber";

interface Request {
  customerPhone: string;
  customerName: string;
  status: string;
  orderId: number;
  companyId: number;
}

const SendOrderStatusMessageService = async ({
  customerPhone,
  customerName,
  status,
  orderId,
  companyId
}: Request): Promise<void> => {
  try {
    console.log(`[SendOrderStatusMessage] Iniciando envio para pedido #${orderId}, status: ${status}, telefone original: ${customerPhone}`);
    
    // Normalizar o número de telefone usando a mesma função do sistema
    const normalizedPhone = NormalizePhoneNumber(customerPhone);
    console.log(`[SendOrderStatusMessage] Telefone normalizado: ${normalizedPhone}`);
    
    // Mensagens baseadas no status
    const statusMessages = {
      confirmed: `Olá ${customerName}! Seu pedido #${orderId} foi confirmado e está sendo preparado. Obrigado pela preferência!`,
      preparing: `${customerName}, seu pedido #${orderId} está sendo preparado com todo carinho. Em breve estará pronto!`,
      ready: `${customerName}, boa notícia! Seu pedido #${orderId} está pronto para retirada/entrega.`,
      out_for_delivery: `${customerName}, seu pedido #${orderId} está a caminho! Aguarde a entrega.`,
      delivered: `${customerName}, seu pedido #${orderId} foi entregue com sucesso! Esperamos que aproveite!`,
      cancelled: `${customerName}, informamos que seu pedido #${orderId} foi cancelado. Entre em contato conosco se tiver dúvidas.`
    };

    const message = statusMessages[status];
    if (!message) {
      console.log(`[SendOrderStatusMessage] Nenhuma mensagem configurada para status: ${status}`);
      return; // Não envia mensagem para status não configurados
    }

    console.log(`[SendOrderStatusMessage] Mensagem a ser enviada: ${message}`);

    // Buscar o contato usando o número normalizado
    let contact = await Contact.findOne({
      where: {
        number: normalizedPhone,
        companyId
      }
    });

    console.log(`[SendOrderStatusMessage] Contato encontrado:`, contact ? `ID: ${contact.id}` : 'Não encontrado');

    // Se não existir, criar o contato com o número normalizado
    if (!contact) {
      console.log(`[SendOrderStatusMessage] Criando novo contato para ${normalizedPhone}`);
      contact = await Contact.create({
        name: customerName,
        number: normalizedPhone,
        companyId,
        isGroup: false
      });
      console.log(`[SendOrderStatusMessage] Contato criado com ID: ${contact.id}`);
    }

    // Buscar o WhatsApp ativo da empresa
    const whatsapp = await Whatsapp.findOne({
      where: {
        companyId,
        status: "CONNECTED"
      }
    });
    
    if (!whatsapp) {
      console.log(`[SendOrderStatusMessage] Nenhum WhatsApp ativo encontrado para a empresa ${companyId}`);
      return;
    }
    console.log(`[SendOrderStatusMessage] WhatsApp ativo encontrado: ID ${whatsapp.id}, Status: ${whatsapp.status}`);

    // Buscar ou criar ticket
    const ticket = await FindOrCreateTicketService(
      contact,
      whatsapp.id,
      0, // unreadMessages
      companyId
    );
    console.log(`[SendOrderStatusMessage] Ticket obtido: ID ${ticket.id}`);

    // Enviar mensagem
    await SendWhatsAppMessage({
      body: message,
      ticket
    });

    console.log(`[SendOrderStatusMessage] Mensagem enviada com sucesso para ${normalizedPhone}: ${status}`);

  } catch (error) {
    console.error("Erro ao enviar mensagem de status do pedido:", error);
    // Não propagar o erro para não afetar a atualização do pedido
  }
};

export default SendOrderStatusMessageService;