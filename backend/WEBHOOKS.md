# Configuração de Webhooks N8N

Este documento descreve como configurar os webhooks do N8N para integração automática com o sistema.

## Problema Resolvido

O erro `Request failed with status code 404` acontecia porque:

1. **URL incorreta**: Webhooks estavam usando `/webhook-test/` em vez de `/webhook/` para produção
2. **Webhook não registrado**: O endpoint não estava ativo no N8N
3. **Falta de tratamento de erro**: Falhas no webhook quebravam o processamento de mensagens

## Como Funciona

O sistema envia automaticamente mensagens **não enviadas pelo próprio sistema** (mensagens recebidas) para o N8N através de webhooks, permitindo automação e processamento inteligente.

## Configuração

### 1. Variáveis de Ambiente

Adicione as seguintes variáveis ao seu arquivo `.env`:

```bash
# URL base do n8n (opcional)
N8N_BASE_URL=https://n8n.talktrackdigital.com.br

# Webhooks específicos por empresa
N8N_WEBHOOK_COMPANY_2=https://n8n.talktrackdigital.com.br/webhook-test/240b36f9-9d6d-4946-864b-8b681f3ec906
N8N_WEBHOOK_COMPANY_3=https://n8n.talktrackdigital.com.br/webhook/laura-agent
N8N_WEBHOOK_COMPANY_6=https://n8n.talktrackdigital.com.br/webhook/conveniencia-agente

# Webhook padrão
N8N_WEBHOOK_DEFAULT=https://n8n.talktrackdigital.com.br/webhook/conveniencia-agente
```

### 2. Mapeamento de Empresas

| Company ID | Nome | Webhook |
|------------|------|---------|
| 2 | - | `/webhook-test/240b36f9-9d6d-4946-864b-8b681f3ec906` |
| 3 | Laura | `/webhook/laura-agent` |
| 5 | Resenha | `/webhook/240b36f9-9d6d-4946-864b-8b681f3ec906` |
| 6 | Conveniência | `/webhook/conveniencia-agente` |
| 7 | Jardim Plan | `/webhook/conveniencia-agente` |
| 8 | Barbearia Legado | `/webhook/babearia-legado` |
| 9 | Sacola | `/webhook/sacola-agente` |
| Default | - | `/webhook/conveniencia-agente` |

## Estrutura dos Dados Enviados

```json
{
  "messageId": 624,
  "ticketId": 289,
  "body": "Mensagem do cliente",
  "from": false,
  "contact": {
    "id": 417,
    "name": "555192292112",
    "number": "555192292112",
    "email": "",
    "profilePicUrl": "http://localhost:3000/nopicture.png",
    "channel": "whatsapp",
    "isGroup": false,
    "companyId": 1,
    "createdAt": "2025-09-23T18:40:17.045Z",
    "updatedAt": "2025-09-23T18:40:17.045Z"
  },
  "mediaUrl": null,
  "timestamp": "2025-09-23T19:58:53.059Z",
  "companyId": 1,
  "tags": [],
  "queue": null
}
```

## Tratamento de Erros

O sistema agora possui tratamento robusto de erros:

- **404 (Not Found)**: Webhook não registrado no N8N
- **Timeout**: Conexão demorou mais que 10 segundos
- **Erro de rede**: Falha na conexão
- **Outros erros**: Problemas de configuração

**Importante**: Falhas no webhook não interrompem o processamento normal das mensagens.

## Logs

Os logs agora são mais detalhados:

```
✅ Mensagem enviada com sucesso para n8n - Company: 6, Ticket: 289
❌ Erro HTTP ao enviar para n8n - Status: 404, Company: 6
🌐 Erro de conexão com n8n - Company: 6
📝 Mensagem processada normalmente mesmo com falha no webhook - MessageId: 624
```

## Troubleshooting

### Erro 404 - Webhook não registrado

1. Verifique se o workflow está ativo no N8N
2. Confirme se a URL está correta
3. Para webhooks de teste, clique em "Test workflow" no N8N

### Timeout

1. Verifique a conectividade com o N8N
2. Considere aumentar o timeout (padrão: 10s)

### URL incorreta

1. Verifique as variáveis de ambiente
2. Confirme se está usando `/webhook/` para produção e `/webhook-test/` para testes

## Compilação

Após alterar o código TypeScript, compile:

```bash
npm run build
```

Depois reinicie o servidor para aplicar as alterações.