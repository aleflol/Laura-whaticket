# 🔑 Como Usar a Rota /api/messages/manda/:ticketId com Token Auth

## ❌ **Problema Atual:**
A rota existe, mas o `tokenAuth` espera um token válido do WhatsApp no header `Authorization`.

## 🔍 **Como Funciona o tokenAuth:**
1. Pega o token do header `Authorization: Bearer [TOKEN]`
2. Busca um WhatsApp no banco que tenha esse token
3. Se encontrar, permite o acesso

## 💡 **Soluções:**

### **Opção 1: Usar Token de WhatsApp Existente**

**1. Consultar tokens disponíveis no banco:**
```sql
SELECT id, name, token, companyId FROM Whatsapps WHERE companyId = 1;
```

**2. Usar no N8N:**
```
Method: POST
URL: https://17a176042d90.ngrok-free.app/api/messages/manda/67
Headers:
  Authorization: Bearer SEU_TOKEN_AQUI
  Content-Type: application/json
Body:
{
  "body": "Sua mensagem aqui",
  "fromMe": true
}
```

### **Opção 2: Gerar Token Fixo para Testes**
Vou criar um endpoint para listar/gerar tokens.

### **Opção 3: Modificar tokenAuth para Aceitar API Key (Recomendado)**
Modificar o middleware para aceitar tanto token quanto API key.

## 🚀 **Vou implementar a Opção 3 - Híbrido:**

Modificar o `tokenAuth` para aceitar:
- `Authorization: Bearer [WHATSAPP_TOKEN]` (original)
- `x-api-key` + `x-company-id` (novo para N8N)

## 🔧 **O que você prefere?**
1. **Consultar tokens existentes** no banco e usar
2. **Modificar tokenAuth** para aceitar API key também
3. **Criar token fixo** para testes

**Qual opção você quer que eu implemente?**