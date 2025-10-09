import Order from "../../models/Order";
import OrderItem from "../../models/OrderItem";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Product from "../../models/Product";
import AppError from "../../errors/AppError";
import SendOrderStatusMessageService from "./SendOrderStatusMessageService";
import NormalizePhoneNumber from "../../helpers/NormalizePhoneNumber";

interface OrderItemData {
  id?: number;
  productId?: number;
  productName: string;
  productDescription?: string;
  quantity: number;
  unitPrice: number;
  variations?: any;
}

interface Request {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  paymentMethod?: string;
  deliveryMethod?: string;
  notes?: string;
  status?: string;
  items?: OrderItemData[];
}

const UpdateOrderService = async (
  orderData: Request,
  orderId: string | number,
  companyId: number
): Promise<Order> => {
  const order = await Order.findOne({
    where: {
      id: orderId,
      companyId
    }
  });

  if (!order) {
    throw new AppError("ERR_NO_ORDER_FOUND", 404);
  }

  const {
    customerName,
    customerPhone,
    customerEmail,
    paymentMethod,
    deliveryMethod,
    notes,
    status,
    items
  } = orderData;

  // Atualizar dados básicos do pedido
  const updateData: any = {};
  if (customerName !== undefined) updateData.customerName = customerName;
  if (customerPhone !== undefined) {
    // Normalizar o número de telefone usando a mesma função do sistema
    updateData.customerPhone = NormalizePhoneNumber(customerPhone);
  }
  if (customerEmail !== undefined) updateData.customerEmail = customerEmail;
  if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;
  if (deliveryMethod !== undefined) updateData.deliveryMethod = deliveryMethod;
  if (notes !== undefined) updateData.notes = notes;
  if (status !== undefined) updateData.status = status;

  // Se itens foram fornecidos, atualizar o total
  if (items && items.length > 0) {
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.quantity * item.unitPrice;
    }
    updateData.totalAmount = totalAmount;

    // Remover itens existentes
    await OrderItem.destroy({
      where: { orderId: order.id }
    });

    // Criar novos itens
    for (const itemData of items) {
      const totalPrice = itemData.quantity * itemData.unitPrice;
      
      // Garantir que productId seja null se não fornecido ou vazio
      let productId = null;
      if (itemData.productId && String(itemData.productId) !== "" && !isNaN(Number(itemData.productId))) {
        productId = Number(itemData.productId);
      }
      
      await OrderItem.create({
        orderId: order.id,
        productId: productId,
        productName: itemData.productName,
        productDescription: itemData.productDescription,
        quantity: itemData.quantity,
        unitPrice: itemData.unitPrice,
        totalPrice,
        variations: itemData.variations
      });
    }
  }

  // Buscar contato pelo número normalizado se o telefone foi atualizado
  if (updateData.customerPhone) {
    const contact = await Contact.findOne({
      where: {
        number: updateData.customerPhone,
        companyId
      }
    });
    if (contact) {
      updateData.contactId = contact.id;
    }
  }

  // Salvar status anterior para comparação
  const previousStatus = order.status;

  await order.update(updateData);

  // Enviar mensagem automática se o status foi alterado
  if (status && status !== previousStatus) {
    console.log(`[UpdateOrder] Status alterado de '${previousStatus}' para '${status}' no pedido #${order.id}`);
    
    // Enviar mensagem para os status específicos
    const statusesToSendMessage = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
    
    if (statusesToSendMessage.includes(status)) {
      console.log(`[UpdateOrder] Enviando mensagem para status '${status}'`);
      try {
        await SendOrderStatusMessageService({
          customerPhone: order.customerPhone,
          customerName: order.customerName,
          status,
          orderId: order.id,
          companyId
        });
      } catch (error) {
        console.error("[UpdateOrder] Erro ao enviar mensagem de status:", error);
        // Continua a execução mesmo se falhar o envio da mensagem
      }
    } else {
      console.log(`[UpdateOrder] Status '${status}' não configurado para envio de mensagem`);
    }
  } else {
    console.log(`[UpdateOrder] Status não alterado ou não fornecido. Anterior: '${previousStatus}', Novo: '${status}'`);
  }

  // Retornar pedido atualizado com relacionamentos
  const updatedOrder = await Order.findByPk(order.id, {
    include: [
      {
        model: OrderItem,
        as: "items",
        include: [
          {
            model: Product,
            as: "product",
            required: false
          }
        ]
      },
      {
        model: Contact,
        as: "contact",
        attributes: ["id", "name", "number", "email"],
        required: false
      },
      {
        model: Ticket,
        as: "ticket",
        attributes: ["id", "status"],
        required: false
      }
    ]
  });

  return updatedOrder;
};

export default UpdateOrderService;