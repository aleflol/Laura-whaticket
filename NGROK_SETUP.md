# Configuração do ngrok para o projeto

## 🚀 Como usar:

### 1. Iniciar o backend:
```bash
cd backend
npm run start
```

### 2. Em outro terminal, expor com ngrok:
```bash
ngrok http 8080
```

### 3. Pegar a URL gerada (exemplo):
```
https://abc123.ngrok.io
```

### 4. Usar no N8N:
```
Endpoint: https://abc123.ngrok.io/api/orders/from-whatsapp
Headers:
  x-api-key: n8n-api-key-2025
  x-company-id: 1
```

## 🔄 Para ngrok permanente (recomendado):

### 1. Criar conta gratuita no ngrok.com
### 2. Obter authtoken
### 3. Configurar:
```bash
ngrok config add-authtoken SEU_TOKEN_AQUI
```

### 4. Criar túnel com domínio fixo (plano pago) ou usar:
```bash
ngrok http 8080 --region=sa
```

## 📝 Comandos úteis:

```bash
# Expor porta 8080
ngrok http 8080

# Com região (América do Sul)
ngrok http 8080 --region=sa

# Com subdomínio customizado (requer conta)
ngrok http 8080 --subdomain=laura-whaticket

# Ver status dos túneis
ngrok status

# Interface web do ngrok (painel)
http://localhost:4040
```