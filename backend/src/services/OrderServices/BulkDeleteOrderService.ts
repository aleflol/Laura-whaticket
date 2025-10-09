import Order from "../../models/Order";
import AppError from "../../errors/AppError";

const BulkDeleteOrderService = async (orderIds: number[], companyId: number): Promise<void> => {
  if (!orderIds || orderIds.length === 0) {
    throw new AppError("ERR_NO_ORDER_IDS_PROVIDED", 400);
  }

  const deletedCount = await Order.destroy({
    where: {
      id: orderIds,
      companyId
    }
  });

  if (deletedCount === 0) {
    throw new AppError("ERR_NO_ORDERS_FOUND", 404);
  }
};

export default BulkDeleteOrderService;