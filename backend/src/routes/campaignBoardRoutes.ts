import express from "express";
import isAuth from "../middleware/isAuth";

import * as CampaignBoardController from "../controllers/CampaignBoardController";

const campaignBoardRoutes = express.Router();

// Middleware de autenticação
campaignBoardRoutes.use(isAuth);

// Board operations
campaignBoardRoutes.get("/campaigns/:campaignId/board", CampaignBoardController.show);
campaignBoardRoutes.post("/campaigns/:campaignId/board", CampaignBoardController.store);
campaignBoardRoutes.get("/campaigns/:campaignId/board/stats", CampaignBoardController.stats);

// Contact management
campaignBoardRoutes.put("/campaigns/:campaignId/board/move", CampaignBoardController.moveContact);
campaignBoardRoutes.post("/campaigns/:campaignId/board/bulk-send", CampaignBoardController.bulkSendToStage);

export default campaignBoardRoutes;