import { Request, Response, NextFunction } from "express";

interface AuthenticatedRequest extends Request {
  companyId?: number;
}

const isApiKeyAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<Response | void> => {
  const apiKey = req.headers["x-api-key"] as string;
  const companyId = req.headers["x-company-id"] as string;

  if (!apiKey) {
    return res.status(401).json({ 
      success: false, 
      error: "API Key é obrigatória" 
    });
  }

  if (!companyId) {
    return res.status(401).json({ 
      success: false, 
      error: "Company ID é obrigatório" 
    });
  }

  // Por enquanto, vamos aceitar qualquer API key que seja fornecida
  // Em produção, você pode validar contra uma tabela de API keys no banco
  if (apiKey.length < 10) {
    return res.status(401).json({ 
      success: false, 
      error: "API Key inválida" 
    });
  }

  // Adicionar companyId ao request para uso no controller
  req.companyId = parseInt(companyId);

  return next();
};

export default isApiKeyAuth;