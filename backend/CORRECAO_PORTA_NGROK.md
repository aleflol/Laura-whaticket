# 🔧 Correção da Porta do ngrok

## ❌ **Problema Identificado:**
- ngrok está apontando para porta **8080**
- Backend roda na porta **8081**

## ✅ **Solução:**

### **1. Parar o ngrok atual:**
No terminal onde está rodando, pressione `Ctrl+C`

### **2. Iniciar ngrok na porta correta:**
```bash
ngrok http 8081
```

### **3. Nova URL gerada será algo como:**
```
https://[novo-id].ngrok-free.app
```

## 🎯 **URL Correta para N8N:**
```
https://[nova-url-ngrok]/api/messages/manda/{{ $node["Webhook"].json.body.ticketId }}
```

## 🔑 **Headers (volta ao original):**
```
Authorization: Bearer [SEU_TOKEN_WHATSAPP]
Content-Type: application/json
```

## 📋 **Body:**
```json
{
  "body": "Sua mensagem aqui",
  "fromMe": true
}
```

## 🔍 **Como descobrir o token do WhatsApp:**

### **Opção 1: Consultar no banco:**
```sql
SELECT id, name, token, companyId FROM Whatsapps WHERE companyId = 1;
```

### **Opção 2: Ver no painel do sistema:**
- Acesse as configurações do WhatsApp
- Copie o token que aparece lá

## 🚀 **Configuração Final N8N:**
```
Method: POST
URL: https://[nova-url-ngrok]/api/messages/manda/67

Headers:
  Authorization: Bearer [TOKEN_DO_WHATSAPP]
  Content-Type: application/json

Body:
{
  "body": "Mensagem aqui",
  "fromMe": true
}
```

**Reinicie o ngrok na porta 8081 e use o token do WhatsApp!** 🎯