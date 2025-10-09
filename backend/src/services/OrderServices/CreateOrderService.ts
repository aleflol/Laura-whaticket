import Order from "../../models/Order";
import OrderItem from "../../models/OrderItem";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Product from "../../models/Product";
import AppError from "../../errors/AppError";
import NormalizePhoneNumber from "../../helpers/NormalizePhoneNumber";

interface OrderItemData {
  productId?: number;
  productName: string;
  productDescription?: string;
  quantity: number;
  unitPrice: number;
  variations?: any;
}

interface Request {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  paymentMethod?: string;
  deliveryMethod?: string;
  notes?: string;
  items: OrderItemData[];
  companyId: number;
  ticketId?: number;
  contactId?: number;
}

const CreateOrderService = async (orderData: Request): Promise<Order> => {
  const {
    customerName,
    customerPhone,
    customerEmail,
    paymentMethod,
    deliveryMethod,
    notes,
    items,
    companyId,
    ticketId,
    contactId
  } = orderData;

  if (!items || items.length === 0) {
    throw new AppError("ERR_ORDER_MUST_HAVE_ITEMS", 400);
  }

  // Normalizar o número de telefone para garantir compatibilidade
  const normalizedPhone = NormalizePhoneNumber(customerPhone || "");

  // Buscar contato pelo número de telefone normalizado se não foi fornecido contactId
  let finalContactId = contactId;
  if (!finalContactId && normalizedPhone) {
    const contact = await Contact.findOne({
      where: {
        number: normalizedPhone,
        companyId
      }
    });
    if (contact) {
      finalContactId = contact.id;
    }
  }

  // Calcular total
  let totalAmount = 0;
  for (const item of items) {
    totalAmount += item.quantity * item.unitPrice;
  }

  // Criar o pedido com número normalizado
  const order = await Order.create({
    customerName,
    customerPhone: normalizedPhone,
    customerEmail,
    paymentMethod,
    deliveryMethod,
    notes,
    totalAmount,
    companyId,
    ticketId,
    contactId: finalContactId,
    status: "pending"
  });

  // Criar os itens do pedido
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

  // Recarregar o pedido com todos os relacionamentos
  const createdOrder = await Order.findByPk(order.id, {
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
        attributes: ["id", "name", "number"],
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

  return createdOrder;
};

export default CreateOrderService;