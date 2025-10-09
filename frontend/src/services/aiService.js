class AIService {
  constructor() {
    this.templates = {
      no_response: [
        {
          message: "Oi {nome}! Vi que ainda não respondeu. Posso ajudar com algo específico? 😊",
          score: 0.85,
          context: "follow_up_friendly"
        },
        {
          message: "Olá {nome}! Talvez nossa mensagem anterior se perdeu. Tem interesse em conhecer nossos produtos?",
          score: 0.78,
          context: "follow_up_business"
        },
        {
          message: "{nome}, preparei algo especial que pode te interessar. Quando podemos conversar?",
          score: 0.82,
          context: "follow_up_urgency"
        }
      ],
      responded: [
        {
          message: "Que bom que respondeu, {nome}! 🎉 Vou te enviar nosso catálogo completo.",
          score: 0.90,
          context: "engagement_celebration"
        },
        {
          message: "Perfeito, {nome}! Para te atender melhor, que tipo de produto mais te interessa?",
          score: 0.88,
          context: "engagement_qualification"
        },
        {
          message: "Ótimo, {nome}! Tenho algumas opções que podem ser perfeitas para você.",
          score: 0.85,
          context: "engagement_solution"
        }
      ],
      products: [
        {
          message: "{nome}, baseado no seu interesse, preparei uma proposta especial com desconto! 🔥",
          score: 0.92,
          context: "conversion_offer"
        },
        {
          message: "Olá {nome}! Que tal agendar 15min para eu mostrar como nosso produto resolve seu problema?",
          score: 0.87,
          context: "conversion_demo"
        },
        {
          message: "{nome}, temos condições especiais até sexta-feira. Posso te passar os detalhes?",
          score: 0.89,
          context: "conversion_urgency"
        }
      ],
      converted: [
        {
          message: "Obrigado pela confiança, {nome}! 🙏 Vou acompanhar tudo pessoalmente.",
          score: 0.95,
          context: "gratitude_assurance"
        },
        {
          message: "{nome}, parabéns pela excelente escolha! Já estou preparando tudo para você.",
          score: 0.91,
          context: "celebration_preparation"
        }
      ]
    };

    this.contextAnalyzer = {
      analyze: (contact, shipping, stageHistory) => {
        const context = {
          responseTime: this.calculateResponseTime(contact, shipping),
          engagementLevel: this.calculateEngagementLevel(contact, stageHistory),
          conversionProbability: this.calculateConversionProbability(contact, shipping, stageHistory),
          preferredTone: this.detectPreferredTone(contact, shipping),
          timeOfDay: this.getBestTimeToContact(contact),
          dayOfWeek: this.getBestDayToContact(contact)
        };
        return context;
      }
    };
  }

  /**
   * Gera sugestões inteligentes de mensagens baseadas no contexto
   */
  generateMessageSuggestions(stage, contact, shipping = null, stageHistory = []) {
    try {
      const context = this.contextAnalyzer.analyze(contact, shipping, stageHistory);
      const stageTemplates = this.templates[stage.slug] || [];
      
      const suggestions = stageTemplates.map(template => {
        const personalizedMessage = this.personalizeMessage(template.message, contact, context);
        const adjustedScore = this.adjustScoreBasedOnContext(template.score, context);
        
        return {
          id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          message: personalizedMessage,
          originalTemplate: template.message,
          score: adjustedScore,
          context: template.context,
          aiInsights: this.generateInsights(context, template),
          recommendedTime: context.timeOfDay,
          recommendedDay: context.dayOfWeek
        };
      });

      // Ordena por score
      suggestions.sort((a, b) => b.score - a.score);
      
      return {
        suggestions: suggestions.slice(0, 3), // Top 3
        context,
        confidence: this.calculateOverallConfidence(suggestions)
      };

    } catch (error) {
      console.error('Erro ao gerar sugestões de IA:', error);
      return {
        suggestions: [],
        context: {},
        confidence: 0
      };
    }
  }

  /**
   * Analisa o melhor horário para enviar mensagens
   */
  analyzeBestSendingTime(campaignData, contacts) {
    const hourlyStats = {};
    const dayStats = {};

    // Analisa histórico de respostas por horário
    contacts.forEach(contact => {
      if (contact.lastResponseTime) {
        const hour = new Date(contact.lastResponseTime).getHours();
        const day = new Date(contact.lastResponseTime).getDay();
        
        hourlyStats[hour] = (hourlyStats[hour] || 0) + 1;
        dayStats[day] = (dayStats[day] || 0) + 1;
      }
    });

    const bestHour = Object.keys(hourlyStats).reduce((a, b) => 
      hourlyStats[a] > hourlyStats[b] ? a : b, 9); // Default 9h

    const bestDay = Object.keys(dayStats).reduce((a, b) => 
      dayStats[a] > dayStats[b] ? a : b, 2); // Default terça-feira

    return {
      bestHour: parseInt(bestHour),
      bestDay: parseInt(bestDay),
      hourlyStats,
      dayStats,
      recommendation: this.generateTimeRecommendation(bestHour, bestDay)
    };
  }

  /**
   * Prediz probabilidade de conversão
   */
  predictConversionProbability(contact, shipping, stageHistory) {
    let score = 0.5; // Base 50%

    // Fatores que aumentam probabilidade
    if (shipping?.deliveredAt) score += 0.1;
    if (contact.email) score += 0.05;
    if (stageHistory.length > 0) score += 0.1;
    
    // Tempo de resposta (mais rápido = melhor)
    const responseTime = this.calculateResponseTime(contact, shipping);
    if (responseTime < 3600) score += 0.15; // < 1h
    else if (responseTime < 86400) score += 0.1; // < 1 dia
    else if (responseTime > 604800) score -= 0.2; // > 1 semana

    // Engajamento
    const engagement = this.calculateEngagementLevel(contact, stageHistory);
    score += (engagement - 0.5) * 0.3;

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Gera regras de auto-move inteligentes
   */
  generateAutoMoveRules(campaignData, boardData) {
    const rules = [];

    // Regra: Mover para "Não Respondeu" após X dias
    const avgResponseTime = this.calculateAverageResponseTime(boardData);
    const noResponseThreshold = Math.max(72, avgResponseTime * 1.5); // Horas

    rules.push({
      id: 'auto_no_response',
      name: 'Auto: Não Respondeu',
      fromStage: 'sent',
      toStage: 'no_response',
      condition: {
        type: 'time_based',
        value: noResponseThreshold,
        unit: 'hours'
      },
      description: `Move para "Não Respondeu" após ${Math.round(noResponseThreshold/24)} dias sem resposta`
    });

    // Regra: Mover para "Respondeu" quando receber mensagem
    rules.push({
      id: 'auto_responded',
      name: 'Auto: Respondeu',
      fromStage: ['sent', 'no_response'],
      toStage: 'responded',
      condition: {
        type: 'message_received',
        value: true
      },
      description: 'Move automaticamente quando o contato responder'
    });

    return rules;
  }

  // Métodos auxiliares privados

  personalizeMessage(template, contact, context) {
    let message = template
      .replace(/{nome}/g, contact.name || 'amigo(a)')
      .replace(/{numero}/g, contact.number || '')
      .replace(/{email}/g, contact.email || '');

    // Personalização baseada no contexto
    if (context.engagementLevel > 0.7) {
      message = message.replace(/\b(pode|posso)\b/gi, 'vou');
    }

    return message;
  }

  calculateResponseTime(contact, shipping) {
    if (!shipping?.deliveredAt) return Infinity;
    // Simula tempo de resposta baseado em dados disponíveis
    return Math.random() * 86400; // 0-24h simulado
  }

  calculateEngagementLevel(contact, stageHistory) {
    // Baseado na movimentação entre stages
    const movements = stageHistory.length;
    return Math.min(1, movements * 0.25);
  }

  calculateConversionProbability(contact, shipping, stageHistory) {
    return this.predictConversionProbability(contact, shipping, stageHistory);
  }

  detectPreferredTone(contact, shipping) {
    // Análise simples - poderia usar NLP real
    return 'friendly'; // friendly, formal, casual
  }

  getBestTimeToContact(contact) {
    // Análise baseada em histórico (simulado)
    const businessHours = [9, 10, 14, 15, 16];
    return businessHours[Math.floor(Math.random() * businessHours.length)];
  }

  getBestDayToContact(contact) {
    // 1-5 = Segunda a Sexta
    return Math.floor(Math.random() * 5) + 1;
  }

  adjustScoreBasedOnContext(baseScore, context) {
    let adjustedScore = baseScore;

    if (context.engagementLevel > 0.8) adjustedScore += 0.1;
    if (context.conversionProbability > 0.7) adjustedScore += 0.05;
    
    return Math.min(1, adjustedScore);
  }

  generateInsights(context, template) {
    const insights = [];

    if (context.conversionProbability > 0.8) {
      insights.push('🔥 Alto potencial de conversão');
    }

    if (context.engagementLevel > 0.7) {
      insights.push('📈 Contato altamente engajado');
    }

    if (context.responseTime < 3600) {
      insights.push('⚡ Responde rapidamente');
    }

    return insights;
  }

  calculateOverallConfidence(suggestions) {
    if (!suggestions.length) return 0;
    const avgScore = suggestions.reduce((sum, s) => sum + s.score, 0) / suggestions.length;
    return avgScore;
  }

  calculateAverageResponseTime(boardData) {
    // Simula cálculo baseado nos dados do board
    return 48; // 48 horas de média
  }

  generateTimeRecommendation(bestHour, bestDay) {
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    
    return {
      text: `Melhor horário: ${days[bestDay]} às ${bestHour}h`,
      confidence: 0.75
    };
  }
}

export default new AIService();