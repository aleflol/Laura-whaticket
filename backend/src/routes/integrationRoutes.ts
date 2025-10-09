import { Router } from "express";
import isAuth from "../middleware/isAuth";
import {
  searchLeads,
  searchLeadsGeneric,
  updateN8nConfig,
  getN8nConfig,
  receiveN8nLeads,
  // getLeadKanban,
  // moveLeadInKanban,
  getLeadsList
} from "../controllers/IntegrationController";

const integrationRoutes = Router();

// Rota pública para receber leads do n8n (sem autenticação)
integrationRoutes.post("/webhook/n8n/leads", receiveN8nLeads);

integrationRoutes.use(isAuth);

// Listar leads existentes
integrationRoutes.get("/campaigns/:campaignId/leads", getLeadsList);

// Buscar leads via n8n (genérico)
integrationRoutes.post("/search-leads", searchLeadsGeneric);

// Buscar leads via n8n para uma campanha
integrationRoutes.post("/campaigns/:campaignId/search-leads", searchLeads);

// Kanban de leads - TEMPORARIAMENTE DESABILITADO
// integrationRoutes.get("/campaigns/:campaignId/lead-kanban", getLeadKanban);
// integrationRoutes.put("/leads/:leadId/kanban-status", moveLeadInKanban);

// Configurações do n8n
integrationRoutes.get("/integrations/n8n", getN8nConfig);
integrationRoutes.put("/integrations/n8n", updateN8nConfig);

export default integrationRoutes;