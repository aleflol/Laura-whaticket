# 🤖 Configuração Completa N8N - Sistema de Pedidos Automatizado

## 📋 **Visão Geral do Fluxo**
```
WhatsApp → Webhook → IA Estruturador → Switch → [Criar Pedido OU Pedir Info] → Resposta
```

## 🔧 **Nós Necessários (em ordem):**

### **1️⃣ Webhook Node** 
**Função**: Receber mensagens do WhatsApp
```
Configuração:
- HTTP Method: POST
- Path: /webhook-whatsapp
- Response Mode: Respond to Webhook
```

---

### **2️⃣ OpenAI Node - "IA Estruturador"**
**Função**: Analisar mensagem e extrair/estruturar dados do pedido

**Prompt:**
```
AGENTE ESTRUTURADOR DE PEDIDOS INTELIGENTE

## CONTEXTO
Você é um especialista em processar pedidos de delivery via WhatsApp. Analise a conversa e extraia dados estruturados.

## DADOS OBRIGATÓRIOS PARA FINALIZAR PEDIDO:
1. **NOME DO CLIENTE**
2. **TELEFONE DE CONTATO** 
3. **ENDEREÇO COMPLETO DE ENTREGA**
4. **FORMA DE PAGAMENTO**
5. **PRODUTOS COM QUANTIDADES E PREÇOS**

## INSTRUÇÕES:
- Analise TODA a conversa/histórico disponível
- Identifique se TODOS os 5 dados obrigatórios estão presentes
- Extraia produtos, quantidades e valores mencionados
- Seja rigoroso: se faltar qualquer informação, marque como incompleto

## FORMATO DE RESPOSTA OBRIGATÓRIO:

### Se TODOS os dados estiverem completos:
```json
{
  "finalizado": true,
  "customerName": "Nome completo do cliente",
  "customerPhone": "telefone limpo apenas números",
  "deliveryAddress": "endereço completo com rua, número, bairro",
  "paymentMethod": "método de pagamento escolhido",
  "notes": "observações extras do cliente",
  "totalAmount": 99.99,
  "items": [
    {
      "productName": "Nome exato do produto",
      "quantity": 2,
      "price": 35.00
    }
  ]
}
```

### Se FALTAR qualquer informação:
```json
{
  "finalizado": false,
  "mensagem": "Para finalizar seu pedido, preciso das seguintes informações:\n\n• [listar exatamente o que está faltando]\n\nPor favor, me forneça esses dados para prosseguir! 😊"
}
```

## REGRAS IMPORTANTES:
- Sempre responda APENAS com JSON válido
- Use "finalizado": true apenas se TODOS os 5 dados estiverem completos
- Seja específico sobre o que está faltando
- Valores numéricos sem formatação de moeda no JSON
- Telefone apenas números (sem máscara)

MENSAGEM A ANALISAR:
{{ $json.body.body }}

HISTÓRICO DA CONVERSA:
{{ $json.historico }}
```

**Configurações:**
```
Model: gpt-4o-mini
Temperature: 0.1
Max Tokens: 1000
Response Format: JSON Object
```

---

### **3️⃣ Switch Node - "Verificar Finalização"**
**Função**: Direcionar fluxo baseado no status do pedido

**Configuração:**
```
Mode: Expression
Routing Rules:
1. Route 1: {{ $json.finalizado === true }}
2. Route 2: {{ $json.finalizado === false }}
```

---

### **4️⃣ HTTP Request Node - "Criar Pedido no Sistema"**
**Conectado na Rota 1 do Switch (finalizado = true)**

**Configuração:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/orders/from-whatsapp
Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body (JSON):
{
  "ticketId": {{ $node["Webhook"].json.body.ticketId }},
  "customerName": "{{ $json.customerName }}",
  "customerPhone": "{{ $json.customerPhone }}",
  "deliveryAddress": "{{ $json.deliveryAddress }}",
  "paymentMethod": "{{ $json.paymentMethod }}",
  "notes": "{{ $json.notes }}",
  "totalAmount": {{ $json.totalAmount }},
  "items": {{ JSON.stringify($json.items) }}
}
```

---

### **5️⃣ HTTP Request Node - "Enviar Confirmação"**
**Conectado após "Criar Pedido"**

**Configuração:**
```
Method: POST
URL: https://api.talktrackdigital.com.br/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}
Headers:
  Content-Type: application/json

Body (JSON):
{
  "message": "✅ **PEDIDO CONFIRMADO!**\n\n**Número:** #{{ $json.orderId }}\n**Cliente:** {{ $node["IA Estruturador"].json.customerName }}\n**Total:** R$ {{ $node["IA Estruturador"].json.totalAmount.toFixed(2) }}\n\n📋 **Itens:**\n{{ $node["IA Estruturador"].json.items.map(item => `• ${item.quantity}x ${item.productName} - R$ ${item.price.toFixed(2)}`).join('\n') }}\n\n📍 **Entrega:** {{ $node["IA Estruturador"].json.deliveryAddress }}\n💳 **Pagamento:** {{ $node["IA Estruturador"].json.paymentMethod }}\n\nSeu pedido está sendo preparado! 🍕👨‍🍳"
}
```

---

### **6️⃣ HTTP Request Node - "Solicitar Informações Faltantes"**
**Conectado na Rota 2 do Switch (finalizado = false)**

**Configuração:**
```
Method: POST
URL: https://api.talktrackdigital.com.br/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}
Headers:
  Content-Type: application/json

Body (JSON):
{
  "message": "{{ $json.mensagem }}"
}
```

---

## 🔄 **Fluxo Completo Conectado:**

```
[Webhook] 
    ↓
[IA Estruturador] 
    ↓
[Switch - Verificar Finalização]
    ↓                           ↓
[Rota 1: finalizado=true]   [Rota 2: finalizado=false]
    ↓                           ↓
[Criar Pedido no Sistema]   [Solicitar Info Faltantes]
    ↓
[Enviar Confirmação]
```

## 🎯 **Configurações Importantes:**

### **Headers Obrigatórios para Sistema:**
```
x-api-key: n8n-api-key-2025
x-company-id: 1
Content-Type: application/json
```

### **URL do Sistema (ngrok):**
```
https://17a176042d90.ngrok-free.app/api/orders/from-whatsapp
```

### **URL para Enviar Mensagens:**
```
https://api.talktrackdigital.com.br/api/messages/manda/[TICKET_ID]
```

## 🧪 **Exemplo de Dados de Teste:**

### **Mensagem Completa (deve criar pedido):**
```
"Quero fazer um pedido:
- 2x Pizza Margherita R$ 35 cada
- 1x Refrigerante 2L R$ 8
Nome: João Silva
Telefone: 11999887766
Endereço: Rua das Flores, 123 - Centro, São Paulo
Pagamento: PIX"
```

### **Mensagem Incompleta (deve pedir info):**
```
"Quero 2 pizzas"
```

## 📝 **Notas Importantes:**
1. **Sempre teste** com dados reais antes de usar em produção
2. **Mantenha ngrok rodando** durante os testes
3. **Monitore logs** do backend para debugging
4. **Ajuste prompts** conforme necessário para seu negócio
5. **Valide JSON** gerado pela IA antes de enviar

## 🚨 **Troubleshooting:**
- Se IA não gerar JSON válido → Ajustar temperatura para 0.0
- Se pedidos não criarem → Verificar headers e URL ngrok
- Se mensagens não enviarem → Verificar URL da API do WhatsApp