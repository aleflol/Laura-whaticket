import express from "express";
import isAuth from "../middleware/isAuth";

import * as LeadListController from "../controllers/LeadListController";

const leadListRoutes = express.Router();

// Middleware de autenticação
leadListRoutes.use(isAuth);

// CRUD LeadLists
leadListRoutes.get("/leadlists", LeadListController.index);
leadListRoutes.post("/leadlists", LeadListController.store);
leadListRoutes.get("/leadlists/:leadListId", LeadListController.show);
leadListRoutes.put("/leadlists/:leadListId", LeadListController.update);
leadListRoutes.delete("/leadlists/:leadListId", LeadListController.remove);

// Operações especiais
leadListRoutes.post("/leadlists/:leadListId/convert", LeadListController.convertToContacts);
leadListRoutes.post("/leadlists/:leadListId/leads", LeadListController.addLeads);

// Webhooks (sem autenticação para permitir integrações externas)
leadListRoutes.post("/webhooks/leads/:source", LeadListController.webhook);

export default leadListRoutes;