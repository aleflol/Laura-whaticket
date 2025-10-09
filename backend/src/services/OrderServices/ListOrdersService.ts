import { Op } from "sequelize";
import Order from "../../models/Order";
import OrderItem from "../../models/OrderItem";
import Company from "../../models/Company";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Product from "../../models/Product";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  companyId: number;
  startDate?: string;
  endDate?: string;
  customerPhone?: string;
  status?: string;
}

interface Response {
  orders: Order[];
  count: number;
  hasMore: boolean;
}

const ListOrdersService = async ({
  searchParam = "",
  pageNumber = "1",
  companyId,
  startDate,
  endDate,
  customerPhone,
  status
}: Request): Promise<Response> => {
  const whereCondition: any = {
    companyId
  };

  // Se customerPhone for especificado, filtrar especificamente por ele
  if (customerPhone) {
    whereCondition.customerPhone = customerPhone;
  } else if (searchParam) {
    whereCondition[Op.or] = [
      {
        customerName: {
          [Op.iLike]: `%${searchParam}%`
        }
      },
      {
        customerPhone: {
          [Op.iLike]: `%${searchParam}%`
        }
      },
      {
        id: {
          [Op.eq]: isNaN(parseInt(searchParam)) ? 0 : parseInt(searchParam)
        }
      }
    ];
  }

  if (startDate && endDate) {
    whereCondition.createdAt = {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    };
  }

  // Filtro por status
  if (status && status.trim() !== "") {
    whereCondition.status = status;
  }

  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  console.log("🔍 ListOrdersService Debug:", {
    whereCondition,
    limit,
    offset,
    pageNumber: +pageNumber,
    statusFilter: status
  });

  const { count, rows: orders } = await Order.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "DESC"]],
    distinct: true, // Importante: evita contar registros duplicados dos includes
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
        model: Company,
        as: "company",
        attributes: ["id", "name"]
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

  const hasMore = count > offset + orders.length;

  console.log("📊 ListOrdersService Result:", {
    totalCount: count,
    ordersReturned: orders.length,
    hasMore,
    offset,
    expectedOnThisPage: Math.min(limit, count - offset)
  });

  return { orders, count, hasMore };
};

export default ListOrdersService;