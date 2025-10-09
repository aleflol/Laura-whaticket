# ✅ ROTA /api/messages/manda/:ticketId FUNCIONANDO!

## 🎯 **URL Correta:**
```
https://17a176042d90.ngrok-free.app/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}
```

## 🔑 **Headers para N8N:**
```
x-api-key: n8n-api-key-2025
x-company-id: 1
Content-Type: application/json
```

## 📨 **Body:**
```json
{
  "body": "Sua mensagem aqui",
  "fromMe": true
}
```

## 🔧 **Configuração HTTP Request Node:**

### **Para Resposta Casual:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "body": "{{ $json.resposta }}",
  "fromMe": true
}
```

### **Para Pedir Informações:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "body": "{{ $json.mensagem }}",
  "fromMe": true
}
```

### **Para Confirmação de Pedido:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "body": "✅ **PEDIDO CONFIRMADO!**\n\n**Número:** #{{ $node["HTTP Request"].json.orderId }}\n**Cliente:** {{ $node["IA Estruturador"].json.customerName }}\n**Total:** R$ {{ $node["IA Estruturador"].json.totalAmount.toFixed(2) }}\n\n📋 **Itens:**\n{{ $node["IA Estruturador"].json.items.map(item => `• ${item.quantity}x ${item.productName} - R$ ${item.price.toFixed(2)}`).join('\\n') }}\n\n📍 **Entrega:** {{ $node["IA Estruturador"].json.deliveryAddress }}\n💳 **Pagamento:** {{ $node["IA Estruturador"].json.paymentMethod }}\n\nSeu pedido está sendo preparado! 🍕👨‍🍳",
  "fromMe": true
}
```

## 🔄 **O que foi modificado:**

1. **tokenAuth híbrido**: Aceita tanto token Bearer quanto API key
2. **Compatibilidade**: Mantém funcionamento original + adiciona suporte N8N
3. **Busca automática**: Usa o primeiro WhatsApp da empresa quando usar API key
4. **Logs**: Adicionados para debugging

## ✅ **Resposta de Sucesso:**
A API retorna status 200 sem body (funcionamento original mantido).

## ❌ **Se der erro 401:**
- Verifique se `x-api-key` tem pelo menos 10 caracteres
- Verifique se `x-company-id` está correto
- Verifique se existe WhatsApp cadastrado para a empresa

## 🧪 **Teste Manual:**
```bash
curl -X POST https://17a176042d90.ngrok-free.app/api/messages/manda/67 \
  -H "x-api-key: n8n-api-key-2025" \
  -H "x-company-id: 1" \
  -H "Content-Type: application/json" \
  -d '{"body": "Teste de mensagem", "fromMe": true}'
```

## 📝 **Logs para Debug:**
- Console mostra `ticketId` e `companyId usado`
- Facilita identificar problemas

**Agora a rota /api/messages/manda/:ticketId deve funcionar perfeitamente com N8N!** 🚀