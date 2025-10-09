# 🔑 API Keys Configuradas no Sistema

## ✅ **API Keys Válidas:**

### **1. Para N8N (Recomendada):**
```
x-api-key: laura-whaticket-n8n-2025
x-company-id: 1
```

### **2. Para Automação WhatsApp:**
```
x-api-key: api-key-whatsapp-automation
x-company-id: 1
```

### **3. Para Desenvolvimento Local:**
```
x-api-key: desenvolvimento-local-2025
x-company-id: 1
```

## 🔍 **Endpoint para Ver API Keys:**
```
GET https://17a176042d90.ngrok-free.app/api/api-keys
```

**Resposta:**
```json
{
  "success": true,
  "message": "API Keys válidas para o sistema",
  "apiKeys": [
    {
      "name": "N8N Integration",
      "active": true,
      "keyPreview": "laura-wh..."
    }
  ],
  "instructions": {
    "usage": "Use qualquer uma das keys acima no header x-api-key",
    "example": {
      "x-api-key": "laura-whaticket-n8n-2025",
      "x-company-id": "1"
    }
  }
}
```

## 🧪 **Endpoint para Validar API Key:**
```
POST https://17a176042d90.ngrok-free.app/api/validate-key
Body: { "apiKey": "laura-whaticket-n8n-2025" }
```

## 🎯 **Use no N8N:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}

Headers:
  x-api-key: laura-whaticket-n8n-2025
  x-company-id: 1
  Content-Type: application/json

Body:
{
  "body": "Sua mensagem aqui",
  "fromMe": true
}
```

## 🔧 **Para Modificar API Keys:**
Edite o arquivo: `backend/src/routes/apiKeyRoutes.ts`

**Adicione novas keys no array `VALID_API_KEYS`:**
```typescript
{
  key: "sua-nova-api-key-aqui",
  name: "Descrição da Key",
  active: true
}
```

## 📝 **Logs no Console:**
- ✅ `API Key válida usada: N8N Integration`
- ❌ `API Key inválida: chave-errada`
- 🔐 `Erro de autenticação: [detalhes]`

## 🚀 **Recomendação para N8N:**
Use a key: `laura-whaticket-n8n-2025`