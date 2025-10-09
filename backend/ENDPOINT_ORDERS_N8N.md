# 📋 Endpoint para Criação de Pedidos via N8N/WhatsApp

## 🚀 **Endpoint**
```
POST /api/orders/from-whatsapp
```

## 🔐 **Autenticação**
```
Headers:
  x-api-key: "sua-api-key-aqui" (mínimo 10 caracteres)
  x-company-id: "1" (ID da empresa)
  Content-Type: "application/json"
```

## 📨 **Formato do Body (JSON)**
```json
{
  "ticketId": 123,
  "customerName": "João Silva",
  "customerPhone": "11999999999",
  "customerEmail": "joao@email.com",
  "deliveryAddress": "Rua das Flores, 123 - Centro",
  "paymentMethod": "PIX",
  "notes": "Observações adicionais",
  "totalAmount": 49.99,
  "items": [
    {
      "productName": "Pizza Margherita",
      "quantity": 1,
      "price": 35.00
    },
    {
      "productName": "Refrigerante 2L",
      "quantity": 1,
      "price": 8.00
    }
  ]
}
```

## ✅ **Resposta de Sucesso (201)**
```json
{
  "success": true,
  "message": "Pedido criado com sucesso",
  "orderId": 456,
  "order": {
    "id": 456,
    "customerName": "João Silva",
    "customerPhone": "11999999999",
    "status": "pending",
    "totalAmount": 43.00,
    "createdAt": "2025-10-07T14:30:00Z",
    "items": [...]
  }
}
```

## ❌ **Resposta de Erro (400)**
```json
{
  "success": false,
  "error": "Dados inválidos",
  "details": "customerName is a required field"
}
```

## 🛠️ **Validações**
- ✅ `ticketId`: Obrigatório (número)
- ✅ `customerName`: Obrigatório (string)
- ✅ `customerPhone`: Obrigatório (string)
- ✅ `customerEmail`: Opcional (email válido)
- ✅ `deliveryAddress`: Opcional (string)
- ✅ `paymentMethod`: Obrigatório (string)
- ✅ `notes`: Opcional (string)
- ✅ `totalAmount`: Obrigatório (número positivo)
- ✅ `items`: Obrigatório (array com pelo menos 1 item)
  - `productName`: Obrigatório (string)
  - `quantity`: Obrigatório (número inteiro positivo)
  - `price`: Obrigatório (número positivo)

## 🔧 **Configuração N8N**

### **HTTP Request Node:**
- **Method**: POST
- **URL**: `http://localhost:8080/api/orders/from-whatsapp`
- **Headers**:
  ```json
  {
    "x-api-key": "n8n-api-key-2025",
    "x-company-id": "1",
    "Content-Type": "application/json"
  }
  ```

### **Exemplo de Body N8N:**
```javascript
{
  "ticketId": {{ $node["Mensagem recebida"].json.body.ticketId }},
  "customerName": "{{ $json.customerName }}",
  "customerPhone": "{{ $json.customerPhone }}",
  "customerEmail": "{{ $json.customerEmail }}",
  "deliveryAddress": "{{ $json.deliveryAddress }}",
  "paymentMethod": "{{ $json.paymentMethod }}",
  "notes": "{{ $json.notes }}",
  "totalAmount": {{ $json.totalAmount }},
  "items": {{ $json.items }}
}
```

## 🌐 **Para Desenvolvimento com ngrok**

### **Instalar ngrok:**
```bash
npm install -g ngrok
```

### **Expor porta local:**
```bash
ngrok http 8080
```

### **URL para N8N:**
```
https://abc123.ngrok.io/api/orders/from-whatsapp
```

## 🔄 **Funcionalidades**
- ✅ Cria pedido automaticamente no sistema
- ✅ Vincula ao ticket do WhatsApp
- ✅ Emite evento via Socket.IO para atualização em tempo real
- ✅ Converte endereço para observações automaticamente
- ✅ Define método de entrega baseado no endereço
- ✅ Validação completa dos dados

## 📝 **Logs**
Todos os erros são logados no console do backend para debugging.