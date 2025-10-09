import * as Yup from "yup";
import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import { Op } from "sequelize";

import ListOrdersService from "../services/OrderServices/ListOrdersService";
import CreateOrderService from "../services/OrderServices/CreateOrderService";
import ShowOrderService from "../services/OrderServices/ShowOrderService";
import UpdateOrderService from "../services/OrderServices/UpdateOrderService";
import DeleteOrderService from "../services/OrderServices/DeleteOrderService";
import BulkDeleteOrderService from "../services/OrderServices/BulkDeleteOrderService";
import Whatsapp from "../models/Whatsapp";
import Order from "../models/Order";
import OrderItem from "../models/OrderItem";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
  startDate?: string;
  endDate?: string;
  customerPhone?: string;
  status?: string;
};

type OrderItemData = {
  productId?: number;
  productName: string;
  productDescription?: string;
  quantity: number;
  unitPrice: number;
  variations?: any;
};

type StoreData = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  paymentMethod?: string;
  deliveryMethod?: string;
  notes?: string;
  items: OrderItemData[];
  ticketId?: number;
  contactId?: number;
};

type UpdateData = {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  paymentMethod?: string;
  deliveryMethod?: string;
  notes?: string;
  status?: string;
  items?: OrderItemData[];
};

type WhatsappOrderData = {
  ticketId: number;
  orderNumber?: string; // Número do pedido para controle de edições
  estado?: string; // Estado do agente estruturador
  isEdicao?: boolean; // Flag de edição
  customerName?: string; // Opcional para edições
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress?: string;
  paymentMethod?: string; // Opcional para edições
  notes?: string;
  items?: {
    productName: string;
    quantity: number;
    price: number;
  }[];
  produtos_escolhidos?: { // Para modo de edição
    productName: string;
    quantity: number;
    price: number;
  }[];
  totalAmount?: number; // Opcional para edições
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber, startDate, endDate, customerPhone, status } = req.query as IndexQuery;
  const { companyId } = req.user;

  const { orders, count, hasMore } = await ListOrdersService({
    searchParam,
    pageNumber,
    companyId,
    startDate,
    endDate,
    customerPhone,
    status
  });

  return res.json({ orders, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = req.body as StoreData;

  const schema = Yup.object().shape({
    customerName: Yup.string().required(),
    customerPhone: Yup.string().required(),
    customerEmail: Yup.string().email().nullable(),
    paymentMethod: Yup.string(),
    deliveryMethod: Yup.string(),
    notes: Yup.string(),
    items: Yup.array().of(
      Yup.object().shape({
        productId: Yup.number().nullable().transform((value, originalValue) => {
          // Converter string vazia para null
          return originalValue === "" ? null : value;
        }),
        productName: Yup.string().required(),
        productDescription: Yup.string(),
        quantity: Yup.number().required().positive().integer(),
        unitPrice: Yup.number().required().positive(),
        variations: Yup.mixed()
      })
    ).required().min(1),
    ticketId: Yup.number().nullable(),
    contactId: Yup.number().nullable()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new Error(err.message);
  }

  const order = await CreateOrderService({
    ...data,
    companyId
  });

  const io = getIO();
  io.emit(`company-${companyId}-order`, {
    action: "create",
    order
  });

  return res.status(200).json(order);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { orderId } = req.params;
  const { companyId } = req.user;

  const order = await ShowOrderService(orderId, companyId);

  return res.status(200).json(order);
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = req.body as UpdateData;
  const { orderId } = req.params;

  const schema = Yup.object().shape({
    customerName: Yup.string(),
    customerPhone: Yup.string(),
    customerEmail: Yup.string().email().nullable(),
    paymentMethod: Yup.string(),
    deliveryMethod: Yup.string(),
    notes: Yup.string(),
    status: Yup.string().oneOf(["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"]),
    items: Yup.array().of(
      Yup.object().shape({
        productId: Yup.number().nullable().transform((value, originalValue) => {
          // Converter string vazia para null
          return originalValue === "" ? null : value;
        }),
        productName: Yup.string().required(),
        productDescription: Yup.string(),
        quantity: Yup.number().required().positive().integer(),
        unitPrice: Yup.number().required().positive(),
        variations: Yup.mixed()
      })
    )
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new Error(err.message);
  }

  const order = await UpdateOrderService(data, orderId, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-order`, {
    action: "update",
    order
  });

  return res.status(200).json(order);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { orderId } = req.params;
  const { companyId } = req.user;

  await DeleteOrderService(orderId, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-order`, {
    action: "delete",
    orderId
  });

  return res.status(200).json({ message: "Order deleted" });
};

export const bulkDelete = async (req: Request, res: Response): Promise<Response> => {
  const { orderIds } = req.body;
  const { companyId } = req.user;

  const schema = Yup.object().shape({
    orderIds: Yup.array().of(Yup.number().required()).required()
  });

  try {
    await schema.validate({ orderIds });
  } catch (err: any) {
    throw new Error(err.message);
  }

  await BulkDeleteOrderService(orderIds, companyId);

  const io = getIO();
  io.emit(`company-${companyId}-order`, {
    action: "bulkDelete",
    orderIds
  });

  return res.status(200).json({ message: "Orders deleted" });
};

export const storeFromWhatsapp = async (req: Request, res: Response): Promise<Response> => {
  console.log("🎯 === PEDIDO FROM-WHATSAPP RECEBIDO ===");
  console.log("📋 Headers:", req.headers);
  console.log("📦 Body:", JSON.stringify(req.body, null, 2));
  console.log("🔧 Params:", req.params);
  
  const data = req.body as WhatsappOrderData;
  const { whatsappId } = req.params;

  console.log("📱 WhatsApp ID:", whatsappId);

  try {
    // Buscar o WhatsApp para obter o companyId
    const whatsapp = await Whatsapp.findByPk(whatsappId);
    
    if (!whatsapp) {
      console.log("❌ WhatsApp não encontrado para ID:", whatsappId);
      return res.status(404).json({
        success: false,
        error: "WhatsApp não encontrado"
      });
    }

    const companyId = whatsapp.companyId;
    console.log("🏢 Company ID:", companyId);

    // Detectar se é edição baseado nos dados recebidos
    const isEditingMode = data.isEdicao || 
                         data.estado === 'editando_pedido' || 
                         (data.produtos_escolhidos && !data.items);

    console.log(`🔍 Modo de edição detectado: ${isEditingMode}`);

    // Schema flexível - diferentes validações para edições vs pedidos completos
    let schema;
    
    if (isEditingMode) {
      // Schema para edições - menos restritivo
      schema = Yup.object().shape({
        ticketId: Yup.number().required(),
        orderNumber: Yup.string().nullable(),
        customerPhone: Yup.string().required(),
        customerName: Yup.string().nullable(), // Opcional para edições
        customerEmail: Yup.string().email().nullable(),
        deliveryAddress: Yup.string().nullable(),
        paymentMethod: Yup.string().nullable(), // Opcional para edições
        notes: Yup.string().nullable(),
        totalAmount: Yup.number().positive().nullable(),
        // Aceita tanto 'items' quanto 'produtos_escolhidos'
        items: Yup.array().of(
          Yup.object().shape({
            productName: Yup.string().required(),
            quantity: Yup.number().required().positive().integer(),
            price: Yup.number().required().positive()
          })
        ).nullable(),
        produtos_escolhidos: Yup.array().of(
          Yup.object().shape({
            productName: Yup.string().required(),
            quantity: Yup.number().required().positive().integer(),
            price: Yup.number().required().positive()
          })
        ).nullable()
      });
    } else {
      // Schema para pedidos completos - mais restritivo
      schema = Yup.object().shape({
        ticketId: Yup.number().required(),
        orderNumber: Yup.string().nullable(),
        customerName: Yup.string().required(),
        customerPhone: Yup.string().required(),
        customerEmail: Yup.string().email().nullable(),
        deliveryAddress: Yup.string(),
        paymentMethod: Yup.string().required(),
        notes: Yup.string(),
        totalAmount: Yup.number().required().positive(),
        items: Yup.array().of(
          Yup.object().shape({
            productName: Yup.string().required(),
            quantity: Yup.number().required().positive().integer(),
            price: Yup.number().required().positive()
          })
        ).required().min(1)
      });
    }

    try {
      await schema.validate(data);
      console.log("✅ Validação dos dados OK");
    } catch (err: any) {
      console.log("❌ Erro na validação:", err.message);
      return res.status(400).json({ 
        success: false, 
        error: "Dados inválidos", 
        details: err.message 
      });
    }

    // Converter os itens para o formato esperado pelo sistema
    // Aceita tanto 'items' quanto 'produtos_escolhidos'
    const rawItems = data.items || data.produtos_escolhidos || [];
    
    if (rawItems.length === 0) {
      console.log("❌ Nenhum item encontrado nos dados");
      return res.status(400).json({
        success: false,
        error: "Pedido deve conter pelo menos um item"
      });
    }

    const orderItems: OrderItemData[] = rawItems.map(item => ({
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.price
    }));

    console.log("🛒 Itens processados:", orderItems);

    // Calcular total se não foi fornecido (para edições)
    const calculatedTotal = orderItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const totalAmount = data.totalAmount || calculatedTotal;
    
    console.log(`💰 Total: ${data.totalAmount ? 'fornecido' : 'calculado'} = R$ ${totalAmount}`);

    // Concatenar endereço e observações
    let notes = data.notes || '';
    if (data.deliveryAddress) {
      notes = notes ? 
        `${notes}\n\nEndereço de entrega: ${data.deliveryAddress}` : 
        `Endereço de entrega: ${data.deliveryAddress}`;
    }

    console.log("📝 Observações finais:", notes);

    // SISTEMA DE EDIÇÃO INTELIGENTE COM orderNumber
    if (data.orderNumber) {
      console.log(`🔍 Verificando se é edição do pedido: ${data.orderNumber}`);
      
      // Buscar pedido existente com o mesmo orderNumber nos últimos 10 minutos
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      
      const existingOrderByNumber = await Order.findOne({
        where: {
          ticketId: data.ticketId,
          companyId,
          customerPhone: data.customerPhone,
          notes: {
            [Op.like]: `%Pedido: ${data.orderNumber}%`
          },
          createdAt: {
            [Op.gte]: tenMinutesAgo
          }
        },
        include: [
          {
            model: OrderItem,
            as: "items"
          }
        ]
      });

      if (existingOrderByNumber) {
        console.log(`✏️ EDIÇÃO DETECTADA! Atualizando pedido existente ID: ${existingOrderByNumber.id}`);
        console.log(`⏰ Pedido original criado em: ${existingOrderByNumber.createdAt}`);
        
        // Preparar dados para atualização (manter valores existentes se novos não fornecidos)
        const updateData: any = {
          notes: notes,
          totalAmount: totalAmount,
          status: 'pending' // Reset status para pending em edições
        };
        
        // Só atualizar campos se foram fornecidos
        if (data.customerName) updateData.customerName = data.customerName;
        if (data.customerEmail !== undefined) updateData.customerEmail = data.customerEmail;
        if (data.paymentMethod) updateData.paymentMethod = data.paymentMethod;
        if (data.deliveryAddress !== undefined) {
          updateData.deliveryMethod = data.deliveryAddress ? 'delivery' : 'pickup';
        }
        
        console.log("🔄 Dados para atualização:", updateData);
        
        // Atualizar o pedido existente
        await existingOrderByNumber.update(updateData);

        // Remover itens antigos
        await OrderItem.destroy({
          where: {
            orderId: existingOrderByNumber.id
          }
        });

        // Adicionar novos itens
        for (const item of orderItems) {
          await OrderItem.create({
            ...item,
            orderId: existingOrderByNumber.id
          });
        }

        // Buscar pedido atualizado com itens
        const updatedOrder = await Order.findByPk(existingOrderByNumber.id, {
          include: [
            {
              model: OrderItem,
              as: "items"
            }
          ]
        });

        console.log(`✅ Pedido ${data.orderNumber} atualizado com sucesso!`);

        // Emitir evento via socket
        const io = getIO();
        io.emit(`company-${companyId}-order`, {
          action: "update",
          order: updatedOrder
        });

        return res.status(200).json({
          success: true,
          message: `Pedido ${data.orderNumber} atualizado com sucesso`,
          orderId: updatedOrder.id,
          order: updatedOrder,
          isEdit: true
        });
      } else {
        console.log(`ℹ️ OrderNumber ${data.orderNumber} não encontrado ou fora da janela de edição (10 min)`);
      }
    }

    // Verificar se já existe um pedido similar do mesmo ticket (ignorando status)
    console.log("🔍 Verificando pedidos duplicados...");
    
    // Buscar pedidos dos últimos 30 minutos - SEM filtrar por status
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    
    const existingOrders = await Order.findAll({
      where: {
        ticketId: data.ticketId,
        companyId,
        customerPhone: data.customerPhone,
        totalAmount: totalAmount, // Usar total calculado
        createdAt: {
          [Op.gte]: thirtyMinutesAgo
        }
        // STATUS REMOVIDO - pode ser qualquer status (pendente, confirmado, etc.)
      },
      include: [
        {
          model: OrderItem,
          as: "items"
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 5 // Verificar apenas os 5 pedidos mais recentes
    });

    console.log(`📊 Encontrados ${existingOrders.length} pedidos similares (ignorando status)`);

    // Verificar se algum dos pedidos existentes tem os mesmos itens
    for (const existingOrder of existingOrders) {
      console.log(`🔍 Comparando com pedido ID: ${existingOrder.id} (Status: ${existingOrder.status})`);
      
      if (existingOrder.items && existingOrder.items.length === orderItems.length) {
        const isSameOrder = orderItems.every(newItem => {
          return existingOrder.items.some(existingItem => 
            existingItem.productName === newItem.productName &&
            existingItem.quantity === newItem.quantity &&
            parseFloat(existingItem.unitPrice) === newItem.unitPrice
          );
        });

        if (isSameOrder) {
          console.log(`🔄 Pedido duplicado detectado! Retornando pedido existente ID: ${existingOrder.id} (Status: ${existingOrder.status})`);
          console.log(`ℹ️  Status ignorado na detecção - foco nos itens e dados essenciais`);
          
          // Emitir evento via socket do pedido existente
          const io = getIO();
          io.emit(`company-${companyId}-order`, {
            action: "duplicate",
            order: existingOrder
          });

          return res.status(200).json({
            success: true,
            message: "Pedido já existe - retornando pedido anterior",
            orderId: existingOrder.id,
            order: existingOrder,
            isDuplicate: true
          });
        }
      }
    }

    console.log("✅ Nenhum pedido duplicado encontrado. Criando novo pedido...");

    // Adicionar orderNumber nas observações se fornecido
    let finalNotes = notes;
    if (data.orderNumber) {
      finalNotes = finalNotes ? 
        `${finalNotes}\n\nPedido: ${data.orderNumber}` : 
        `Pedido: ${data.orderNumber}`;
      console.log(`📋 Pedido será criado com número: ${data.orderNumber}`);
    }

    // Criar o pedido usando o serviço existente
    console.log("🚀 Criando pedido...");
    
    // Verificar se tem dados mínimos para criar pedido
    if (!data.customerName || !data.paymentMethod) {
      console.log("❌ Dados insuficientes para criar pedido completo");
      return res.status(400).json({
        success: false,
        error: "Para criar um pedido, é necessário nome do cliente e forma de pagamento"
      });
    }
    
    const order = await CreateOrderService({
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || '',
      paymentMethod: data.paymentMethod,
      deliveryMethod: data.deliveryAddress ? 'delivery' : 'pickup',
      notes: finalNotes,
      items: orderItems,
      ticketId: data.ticketId,
      companyId
    });

    console.log("✅ Pedido criado com sucesso! ID:", order.id);

    // Emitir evento via socket
    const io = getIO();
    io.emit(`company-${companyId}-order`, {
      action: "create",
      order
    });

    console.log("📡 Evento Socket.IO emitido para company-" + companyId);
    console.log("🎉 === PEDIDO FROM-WHATSAPP FINALIZADO ===\n");

    return res.status(201).json({
      success: true,
      message: "Pedido criado com sucesso",
      orderId: order.id,
      order
    });

  } catch (error: any) {
    console.error("💥 Erro ao criar pedido do WhatsApp:", error);
    console.log("❌ === PEDIDO FROM-WHATSAPP COM ERRO ===\n");
    
    return res.status(500).json({
      success: false,
      error: "Erro interno do servidor",
      details: error.message
    });
  }
};