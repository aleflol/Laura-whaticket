import Order from "../../models/Order";
import OrderItem from "../../models/OrderItem";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Product from "../../models/Product";
import AppError from "../../errors/AppError";

const ShowOrderService = async (id: string | number, companyId: number): Promise<Order> => {
  const order = await Order.findOne({
    where: {
      id,
      companyId
    },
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

  if (!order) {
    throw new AppError("ERR_NO_ORDER_FOUND", 404);
  }

  return order;
};

export default ShowOrderService;