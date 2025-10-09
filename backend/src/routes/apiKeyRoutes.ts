import { Router } from "express";
import { Request, Response } from "express";

const apiKeyRoutes = Router();

// API Keys fixas para o sistema (você pode modificar estas)
const VALID_API_KEYS = [
  {
    key: "laura-whaticket-n8n-2025",
    name: "N8N Integration",
    active: true
  },
  {
    key: "api-key-whatsapp-automation",
    name: "WhatsApp Automation", 
    active: true
  },
  {
    key: "desenvolvimento-local-2025",
    name: "Desenvolvimento Local",
    active: true
  }
];

// Endpoint para listar API keys válidas
apiKeyRoutes.get("/api/api-keys", (req: Request, res: Response) => {
  return res.json({
    success: true,
    message: "API Keys válidas para o sistema",
    apiKeys: VALID_API_KEYS.map(key => ({
      name: key.name,
      active: key.active,
      // Não mostra a key completa por segurança
      keyPreview: key.key.substring(0, 8) + "..."
    })),
    instructions: {
      usage: "Use qualquer uma das keys acima no header x-api-key",
      example: {
        "x-api-key": "laura-whaticket-n8n-2025",
        "x-company-id": "1"
      }
    }
  });
});

// Endpoint para validar uma API key
apiKeyRoutes.post("/api/validate-key", (req: Request, res: Response) => {
  const { apiKey } = req.body;
  
  const isValid = VALID_API_KEYS.some(key => key.key === apiKey && key.active);
  
  return res.json({
    success: true,
    valid: isValid,
    message: isValid ? "API Key válida" : "API Key inválida"
  });
});

export { VALID_API_KEYS };
export default apiKeyRoutes;