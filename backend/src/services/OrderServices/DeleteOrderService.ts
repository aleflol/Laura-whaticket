import Order from "../../models/Order";
import AppError from "../../errors/AppError";

const DeleteOrderService = async (orderId: string | number, companyId: number): Promise<void> => {
  const order = await Order.findOne({
    where: {
      id: orderId,
      companyId
    }
  });

  if (!order) {
    throw new AppError("ERR_NO_ORDER_FOUND", 404);
  }

  await order.destroy();
};

export default DeleteOrderService;