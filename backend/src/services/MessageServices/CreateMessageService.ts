import { getIO } from "../../libs/socket";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import axios from "axios";

interface MessageData {
  wid: string;
  ticketId: number;
  body: string;
  contactId?: number;
  fromMe?: boolean;
  read?: boolean;
  mediaType?: string;
  mediaUrl?: string;
  ack?: number;
  queueId?: number;
  channel?: string;
}
interface Request {
  messageData: MessageData;
  companyId: number;
}

const CreateMessageService = async ({
  messageData,
  companyId
}: Request): Promise<Message> => {
  try {
    await Message.upsert({ ...messageData, companyId });

    const message = await Message.findOne({
      where: { wid: messageData.wid, companyId },
      include: [
        "contact",
        {
          model: Ticket,
          as: "ticket",
          include: ["contact", "queue"]
        },
        {
          model: Message,
          as: "quotedMsg",
          include: ["contact"]
        }
      ]
    });

    if (message.ticket.queueId !== null && message.queueId === null) {
      await message.update({ queueId: message.ticket.queueId });
    }

    // 🧠 ENVIA PARA N8N SE FOR MENSAGEM RECEBIDA
    if (message && !message.fromMe) {
      // Configuração dos webhooks via variáveis de ambiente ou valores padrão
      let webhookUrl: string;
      const baseUrl = process.env.N8N_BASE_URL || "https://n8n.talktrackdigital.com.br";
      
      if (companyId == 2) {
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_2 || `${baseUrl}/webhook-test/240b36f9-9d6d-4946-864b-8b681f3ec906`;
      } else if (companyId == 5) { // Resenha
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_5 || `${baseUrl}/webhook/240b36f9-9d6d-4946-864b-8b681f3ec906`;
      } else if (companyId == 3) { // Laura
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_3 || `${baseUrl}/webhook/laura-agent`;
      } else if (companyId == 6) { // conveniencia
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_6 || `${baseUrl}/webhook/conveniencia-agente`;
        
      } else if (companyId == 7) { // Jardim Plan
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_7 || `${baseUrl}/webhook/conveniencia-agente`;
      } else if (companyId == 9) { // Sacola
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_9 || `${baseUrl}/webhook/sacola-agente`;
      } else if (companyId == 8) { // Barbearia legado
        webhookUrl = process.env.N8N_WEBHOOK_COMPANY_8 || `${baseUrl}/webhook/babearia-legado`;
      } else {
        webhookUrl = process.env.N8N_WEBHOOK_DEFAULT || `${baseUrl}/webhook-test/conveniencia-agente`;
      }

      try {
        // Carregar as tags associadas ao ticket
        const ticketWithTags = await Ticket.findOne({
          where: { id: message.ticketId },
          include: ["tags"] // Inclui as tags associadas ao ticket
        });

        await axios.post(webhookUrl, {
          messageId: message.id,
          ticketId: message.ticketId,
          body: message.body,
          from: message.fromMe,
          contact: message.contact,
          mediaUrl: message.mediaUrl,
          timestamp: message.createdAt,
          companyId: companyId,
          tags: ticketWithTags?.tags || [],
          queue: message.ticket?.queue || null
        }, {
          timeout: 10000, // 10 segundos de timeout
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log(`✅ Mensagem enviada com sucesso para n8n - Company: ${companyId}, Ticket: ${message.ticketId}`);
      } catch (error: any) {
        if (error.response) {
          // Erro de resposta do servidor (4xx, 5xx)
          console.error(`❌ Erro HTTP ao enviar para n8n - Status: ${error.response.status}, Company: ${companyId}:`, {
            status: error.response.status,
            statusText: error.response.statusText,
            url: webhookUrl,
            data: error.response.data
          });
        } else if (error.request) {
          // Erro de rede (sem resposta)
          console.error(`🌐 Erro de conexão com n8n - Company: ${companyId}:`, {
            url: webhookUrl,
            message: error.message
          });
        } else {
          // Outro tipo de erro
          console.error(`⚠️ Erro ao configurar requisição para n8n - Company: ${companyId}:`, error.message);
        }
        
        // Não falha o processo principal se o webhook falhar
        console.log(`📝 Mensagem processada normalmente mesmo com falha no webhook - MessageId: ${message.id}`);
      }
    }
    const io = getIO();
    io.to(message.ticketId.toString())
      .to(message.ticket.status)
      .to("notification")
      .emit(`company-${companyId}-appMessage`, {
        action: "create",
        message,
        ticket: message.ticket,
        contact: message.ticket.contact
      });

    return message;
  } catch (err) {
    throw new Error(err);
  }
};

export default CreateMessageService;
