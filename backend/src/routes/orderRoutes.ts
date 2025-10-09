import { Router } from "express";
import isAuth from "../middleware/isAuth";
import tokenAuth from "../middleware/tokenAuth";

import * as OrderController from "../controllers/OrderController";

const orderRoutes = Router();

orderRoutes.get("/orders", isAuth, OrderController.index);
orderRoutes.post("/orders", isAuth, OrderController.store);
orderRoutes.post("/orders/from-whatsapp", tokenAuth, OrderController.storeFromWhatsapp);
orderRoutes.post("/orders/test-endpoint", (req, res) => res.json({ success: true, message: "Endpoint funcionando!" }));
orderRoutes.get("/orders/:orderId", isAuth, OrderController.show);
orderRoutes.put("/orders/:orderId", isAuth, OrderController.update);
orderRoutes.delete("/orders/:orderId", isAuth, OrderController.remove);
orderRoutes.post("/orders/bulk-delete", isAuth, OrderController.bulkDelete);

export default orderRoutes;