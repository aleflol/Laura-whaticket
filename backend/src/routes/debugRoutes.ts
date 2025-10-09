import { Router } from "express";
import Whatsapp from "../models/Whatsapp";

const debugRoutes = Router();

// Rota para listar todos os tokens de WhatsApp de uma empresa (SEM AUTENTICAÇÃO)
debugRoutes.get("/whatsapp-tokens/:companyId", async (req, res) => {
  try {
    const { companyId } = req.params;
    
    console.log(`🔍 [DEBUG] Buscando tokens para empresa: ${companyId}`);
    
    const whatsapps = await Whatsapp.findAll({
      where: { companyId: Number(companyId) },
      attributes: ['id', 'name', 'token', 'status'],
      order: [['id', 'ASC']]
    });

    console.log(`📊 [DEBUG] Encontrados ${whatsapps.length} WhatsApps`);
    
    const tokens = whatsapps.map(wa => ({
      id: wa.id,
      name: wa.name,
      token: wa.token,
      status: wa.status,
      hasToken: !!wa.token
    }));

    res.json({
      success: true,
      companyId: Number(companyId),
      total: tokens.length,
      tokens
    });

  } catch (error) {
    console.error("❌ [DEBUG] Erro ao buscar tokens:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Rota para criar um token de teste (SEM AUTENTICAÇÃO)
debugRoutes.get("/create-test-token/:companyId", async (req, res) => {
  try {
    const { companyId } = req.params;
    
    console.log(`🧪 [DEBUG] Criando token de teste para empresa: ${companyId}`);
    
    // Gerar token aleatório
    const testToken = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Buscar um WhatsApp existente ou criar um de teste
    let whatsapp = await Whatsapp.findOne({
      where: { companyId: Number(companyId) }
    });

    if (!whatsapp) {
      // Criar WhatsApp de teste se não existir nenhum
      whatsapp = await Whatsapp.create({
        name: "WhatsApp Teste",
        status: "DISCONNECTED",
        token: testToken,
        companyId: Number(companyId)
      });
      console.log(`✅ [DEBUG] WhatsApp de teste criado com token: ${testToken}`);
    } else {
      // Atualizar token do WhatsApp existente
      await whatsapp.update({ token: testToken });
      console.log(`✅ [DEBUG] Token atualizado para WhatsApp ${whatsapp.id}: ${testToken}`);
    }

    res.json({
      success: true,
      message: "Token de teste criado/atualizado com sucesso",
      whatsappId: whatsapp.id,
      token: testToken,
      name: whatsapp.name
    });

  } catch (error) {
    console.error("❌ [DEBUG] Erro ao criar token de teste:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default debugRoutes;