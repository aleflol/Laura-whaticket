# ✅ Endpoint /orders/from-whatsapp Atualizado para tokenAuth

## 🔑 **Nova Autenticação:**
Agora usa `tokenAuth` (consistente com todo o sistema)

## 📋 **Configuração para N8N:**

### **URL:**
```
https://[ngrok-url]/api/orders/from-whatsapp
```

### **Headers:**
```
Authorization: Bearer [TOKEN_DO_WHATSAPP]
Content-Type: application/json
```

### **Body (JSON):**
```json
{
  "ticketId": 123,
  "customerName": "Nome do Cliente",
  "customerPhone": "11999999999",
  "customerEmail": "email@cliente.com",
  "deliveryAddress": "Rua X, 123 - Bairro",
  "paymentMethod": "PIX",
  "notes": "Observações extras",
  "totalAmount": 49.99,
  "items": [
    {
      "productName": "Nome do Produto",
      "quantity": 2,
      "price": 25.00
    }
  ]
}
```

## 🔧 **Como Funciona Agora:**
1. **tokenAuth** valida o token do WhatsApp
2. **Controller** busca o `companyId` através do `whatsappId`
3. **Cria pedido** vinculado à empresa correta
4. **Emite evento** via Socket.IO

## 🔍 **Como Descobrir o Token do WhatsApp:**

### **Método 1: Consulta no Banco**
```sql
SELECT id, name, token, companyId FROM Whatsapps WHERE companyId = 1;
```

### **Método 2: Painel do Sistema**
- Acesse Configurações → WhatsApp
- Copie o token que aparece

## 🎯 **Configuração HTTP Request Node (N8N):**
```
Method: POST
URL: https://[ngrok-url]/api/orders/from-whatsapp

Headers:
  Authorization: Bearer abc123token456
  Content-Type: application/json

Body:
{
  "ticketId": {{ $node["Webhook"].json.body.ticketId }},
  "customerName": "{{ $json.customerName }}",
  "customerPhone": "{{ $json.customerPhone }}",
  "customerEmail": "{{ $json.customerEmail }}",
  "deliveryAddress": "{{ $json.deliveryAddress }}",
  "paymentMethod": "{{ $json.paymentMethod }}",
  "notes": "{{ $json.notes }}",
  "totalAmount": {{ $json.totalAmount }},
  "items": {{ JSON.stringify($json.items) }}
}
```

## ✅ **Vantagens da Mudança:**
- ✅ **Consistência**: Mesma auth em todo sistema
- ✅ **Segurança**: Token único por WhatsApp
- ✅ **Simplicidade**: Menos middlewares customizados
- ✅ **Compatibilidade**: Funciona igual às outras rotas

## 🚀 **Próximos Passos:**
1. **Descobrir token** do WhatsApp
2. **Atualizar N8N** com `Authorization: Bearer [TOKEN]`
3. **Testar** criação de pedidos

**Agora o endpoint usa a mesma autenticação das mensagens!** 🎯