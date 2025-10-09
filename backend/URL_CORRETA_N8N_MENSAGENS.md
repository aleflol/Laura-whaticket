# 🔧 URL CORRETA PARA ENVIAR MENSAGENS NO N8N

## ❌ **URL Incorreta (que deu erro):**
```
https://17a176042d90.ngrok-free.app/api/messages/manda/{{ $node["Mensagem recebida"].json.body.ticketId }}
```

## ✅ **URL Correta para usar:**
```
https://17a176042d90.ngrok-free.app/api/messages/send-n8n/{{ $node["Mensagem recebida"].json.body.ticketId }}
```

## 📋 **Configuração HTTP Request Node:**

### **Para Resposta Casual:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/send-n8n/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "message": "{{ $json.resposta }}"
}
```

### **Para Pedir Informações:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/send-n8n/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "message": "{{ $json.mensagem }}"
}
```

### **Para Confirmação de Pedido:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/send-n8n/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "message": "✅ **PEDIDO CONFIRMADO!**\n\n**Número:** #{{ $node["HTTP Request"].json.orderId }}\n**Cliente:** {{ $node["IA Estruturador"].json.customerName }}\n**Total:** R$ {{ $node["IA Estruturador"].json.totalAmount.toFixed(2) }}\n\n📋 **Itens:**\n{{ $node["IA Estruturador"].json.items.map(item => `• ${item.quantity}x ${item.productName} - R$ ${item.price.toFixed(2)}`).join('\\n') }}\n\n📍 **Entrega:** {{ $node["IA Estruturador"].json.deliveryAddress }}\n💳 **Pagamento:** {{ $node["IA Estruturador"].json.paymentMethod }}\n\nSeu pedido está sendo preparado! 🍕👨‍🍳"
}
```

## ✅ **Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Mensagem enviada com sucesso"
}
```

## ❌ **Resposta de Erro:**
```json
{
  "success": false,
  "error": "Mensagem é obrigatória"
}
```

## 🔧 **O que foi mudado:**
1. **Nova rota criada**: `/api/messages/send-n8n/:ticketId`
2. **Autenticação**: Usa `x-api-key` e `x-company-id` (igual aos pedidos)
3. **Body simplificado**: Apenas `{ "message": "texto da mensagem" }`
4. **Suporte a WhatsApp e Facebook/Instagram**

## 🧪 **Teste a nova URL:**
Substitua todas as URLs do N8N pela nova URL:
```
https://17a176042d90.ngrok-free.app/api/messages/send-n8n/[TICKET_ID]
```

## 📝 **Exemplo completo:**
```
POST https://17a176042d90.ngrok-free.app/api/messages/send-n8n/67
Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json
Body:
{
  "message": "Olá! Como posso ajudá-lo hoje?"
}
```