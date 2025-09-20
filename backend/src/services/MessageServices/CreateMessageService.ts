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
      try {
        // Carregar as tags associadas ao ticket
        const ticketWithTags = await Ticket.findOne({
          where: { id: message.ticketId },
          include: ["tags"] // Inclui as tags associadas ao ticket
        });

        let webhookUrl;
        if (companyId == 2) {
          webhookUrl = "https://n8n.talktrackdigital.com.br/webhook-test/240b36f9-9d6d-4946-864b-8b681f3ec906";
        } else if (companyId == 5) { // Resenha
          webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/240b36f9-9d6d-4946-864b-8b681f3ec906";
        } else if (companyId == 3) { // Laura
          webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/laura-agent";
        } else if (companyId == 6) { // conveniencia
          webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/conveniencia-agente";
        } else if (companyId == 7) { // Jardim Plan
        webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/conveniencia-agente";
        } else if (companyId == 9) { // Sacola
          webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/sacola-agente";
        } else if (companyId == 8) { // Barbearia legado
        webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/babearia-legado";
          
        } else {
          webhookUrl = "https://n8n.talktrackdigital.com.br/webhook/92c7d556-6301-4ae0-b924-9310696e3d84";
        }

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
        });
        console.log("foi enviado");
      } catch (error) {
        console.error("Erro ao enviar mensagem para n8n:", error);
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
