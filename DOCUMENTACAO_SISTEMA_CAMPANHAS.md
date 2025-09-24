# Sistema de Campanhas - Documentação Completa

## 📋 Visão Geral

O sistema de campanhas do Laura WhatTicket é um sistema completo de marketing automatizado via WhatsApp que permite criar, gerenciar e executar campanhas de mensagens em massa com confirmações opcionais, agendamento e personalização avançada.

## 🏗️ Arquitetura do Sistema

### Componentes Principais

1. **Modelos de Dados (Models)**
   - `Campaign.ts` - Configurações das campanhas
   - `CampaignShipping.ts` - Controle de envios individuais
   - `CampaignSetting.ts` - Configurações globais de campanhas
   - `ContactList.ts` / `ContactListItem.ts` - Listas de contatos

2. **Controladores (Controllers)**
   - `CampaignController.ts` - API REST para CRUD de campanhas

3. **Serviços (Services)**
   - `CampaignService/*` - Lógica de negócio das campanhas
   - `CampaignSettingServices/*` - Gerenciamento de configurações

4. **Sistema de Filas (Queues)**
   - `queues.ts` - Processamento assíncrono com Bull/Redis

## 📊 Estrutura de Dados

### Modelo Campaign (Campanha)

```typescript
interface Campaign {
  id: number;
  name: string;                    // Nome da campanha
  status: CampaignStatus;         // INATIVA, PROGRAMADA, EM_ANDAMENTO, CANCELADA, FINALIZADA
  confirmation: boolean;          // Se requer confirmação do destinatário
  scheduledAt: Date;             // Data/hora do agendamento
  completedAt: Date;             // Data/hora de finalização
  contactListId: number;         // ID da lista de contatos
  whatsappId: number;           // ID da conexão WhatsApp
  companyId: number;            // ID da empresa
  
  // Mensagens principais (uma será escolhida aleatoriamente)
  message1: string;
  message2: string;
  message3: string;
  message4: string;
  message5: string;
  
  // Mensagens de confirmação (uma será escolhida aleatoriamente)
  confirmationMessage1: string;
  confirmationMessage2: string;
  confirmationMessage3: string;
  confirmationMessage4: string;
  confirmationMessage5: string;
  
  // Mídia anexa
  mediaPath: string;            // Caminho do arquivo
  mediaName: string;            // Nome original do arquivo
}
```

### Modelo CampaignShipping (Envio de Campanha)

```typescript
interface CampaignShipping {
  id: number;
  number: string;               // Número do WhatsApp do destinatário
  message: string;              // Mensagem que será/foi enviada
  confirmationMessage: string;   // Mensagem de confirmação
  contactId: number;            // ID do contato
  campaignId: number;           // ID da campanha
  deliveredAt: Date;            // Data/hora da entrega
  confirmationRequestedAt: Date; // Data/hora da solicitação de confirmação
  confirmation: boolean;         // Se o destinatário confirmou
  jobId: string;                // ID do job na fila
}
```

### Configurações de Campanha (CampaignSettings)

- `messageInterval`: Intervalo entre mensagens (formato: "00:00:10")
- `longerIntervalAfter`: Após quantas mensagens usar intervalo maior
- `greaterInterval`: Intervalo maior (formato: "00:01:00")
- `variables`: Array de variáveis personalizadas `[{key: "variavel", value: "valor"}]`

## 🚀 Fluxo de Funcionamento

### 1. Criação da Campanha

```typescript
// Dados necessários para criar uma campanha
const campaignData = {
  name: "Nome da Campanha",
  contactListId: 123,
  whatsappId: 456,
  message1: "Olá {nome}! Esta é uma mensagem automática.",
  confirmation: true,
  confirmationMessage1: "Para confirmar, responda SIM",
  scheduledAt: "2024-01-15 10:00:00",
  companyId: 789
};
```

**Processo:**
1. Validação dos dados (nome obrigatório, mín. 3 caracteres)
2. Se `scheduledAt` informado, status = "PROGRAMADA"
3. Criação no banco de dados
4. Carregamento das relações (ContactList, Whatsapp)

### 2. Processamento da Campanha

Quando uma campanha é iniciada (manual ou agendada), o sistema executa:

#### Etapa 1: ProcessCampaign Job
```typescript
// Job principal que distribui contatos para processamento
handleProcessCampaign(job) {
  - Carrega a campanha e configurações
  - Obtém lista de contatos
  - Para cada contato:
    * Calcula delay baseado no intervalo configurado
    * Adiciona job "PrepareContact" na fila
  - Atualiza status para "EM_ANDAMENTO"
}
```

#### Etapa 2: PrepareContact Job
```typescript
// Prepara mensagem personalizada para cada contato
handlePrepareContact(job) {
  - Carrega dados da campanha e contato
  - Seleciona mensagem aleatória entre as 5 disponíveis
  - Personaliza mensagem com variáveis:
    * {nome} → contact.name
    * {email} → contact.email
    * {numero} → contact.number
    * {variavel_custom} → valor configurado
  - Se campanha tem confirmação, prepara mensagem de confirmação
  - Cria/atualiza registro CampaignShipping
  - Agenda job "DispatchCampaign" com delay
}
```

#### Etapa 3: DispatchCampaign Job
```typescript
// Efetua o envio via WhatsApp
handleDispatchCampaign(job) {
  - Obtém instância do WhatsApp (wbot)
  - Se campanha requer confirmação E ainda não foi solicitada:
    * Envia mensagem de confirmação
    * Marca confirmationRequestedAt
  - Senão:
    * Envia mensagem principal
    * Se tem mídia anexa, envia arquivo
    * Marca deliveredAt
  - Verifica se campanha foi finalizada
  - Emite evento via Socket.IO para frontend
}
```

## ⏰ Sistema de Agendamento e Intervalos

### Cálculo de Delays

O sistema implementa um algoritmo inteligente para espaçar os envios:

```typescript
function calculateDelay(index, baseDelay, longerIntervalAfter, greaterInterval, messageInterval) {
  if (index % longerIntervalAfter === 0) {
    // A cada X mensagens, usa intervalo maior
    return baseDelay + (index / longerIntervalAfter) * greaterInterval;
  } else {
    // Intervalo normal com aleatoriedade
    return baseDelay + randomValue(0, messageInterval);
  }
}
```

**Exemplo prático:**
- `messageInterval`: 10 segundos
- `longerIntervalAfter`: 100 mensagens  
- `greaterInterval`: 5 minutos

**Resultado:**
- Mensagens 1-99: delay de 0-10 segundos
- Mensagem 100: delay de 5 minutos
- Mensagens 101-199: delay de 0-10 segundos
- Mensagem 200: delay de 10 minutos
- E assim por diante...

## 💬 Sistema de Personalização de Mensagens

### Variáveis Padrão

Todas as mensagens podem usar estas variáveis:

- `{nome}` - Nome do contato
- `{email}` - Email do contato  
- `{numero}` - Número do WhatsApp
- `{variavel_custom}` - Variáveis personalizadas configuradas

### Variáveis Personalizadas

```json
{
  "variables": [
    {"key": "produto", "value": "WhatsApp Marketing"},
    {"key": "desconto", "value": "20%"},
    {"key": "empresa", "value": "Minha Empresa Ltda"}
  ]
}
```

**Uso na mensagem:**
```
Olá {nome}! 

Temos uma oferta especial do {produto} com {desconto} de desconto para sua empresa.

Att,
{empresa}
```

## ✅ Sistema de Confirmação

Quando `confirmation: true`, o sistema funciona em duas etapas:

### 1. Envio da Confirmação
- Envia uma das mensagens de confirmação (aleatória)
- Marca `confirmationRequestedAt`
- Aguarda resposta do usuário

### 2. Processamento da Resposta
- Usuário responde (ex: "SIM", "CONFIRMO", etc.)
- Sistema detecta resposta e marca `confirmation: true`
- Reprocessa o contato enviando a mensagem principal
- Marca `deliveredAt`

## 📱 Sistema de Mídia

### Tipos Suportados
- Imagens (JPG, PNG, WebP)
- Áudios (OGG, MP3)
- Documentos (PDF, DOC, etc.)
- Vídeos (MP4, etc.)

### Processo de Envio
1. Arquivo uploadado e salvo em `/backend/public/`
2. `mediaPath` armazena caminho relativo
3. `mediaName` armazena nome original
4. Durante envio, sistema:
   - Resolve caminho completo
   - Determina tipo MIME
   - Envia após a mensagem de texto

## 📊 Monitoramento e Status

### Status da Campanha

- **INATIVA**: Criada mas não iniciada
- **PROGRAMADA**: Agendada para execução futura
- **EM_ANDAMENTO**: Executando atualmente
- **CANCELADA**: Interrompida pelo usuário
- **FINALIZADA**: Completada com sucesso

### Métricas de Acompanhamento

```typescript
// Verificação de finalização automática
async function verifyAndFinalizeCampaign(campaign) {
  const totalContacts = campaign.contactList.contacts.length;
  const deliveredCount = await CampaignShipping.count({
    where: {
      campaignId: campaign.id,
      deliveredAt: { [Op.not]: null }
    }
  });
  
  if (totalContacts === deliveredCount) {
    await campaign.update({ 
      status: "FINALIZADA", 
      completedAt: moment() 
    });
  }
}
```

## 🔄 Operações Disponíveis

### API Endpoints (CampaignController)

#### Criar Campanha
```http
POST /campaigns
Content-Type: multipart/form-data

{
  "name": "Campanha Teste",
  "contactListId": 1,
  "message1": "Mensagem principal",
  "confirmation": true,
  "confirmationMessage1": "Confirme respondendo SIM",
  "scheduledAt": "2024-01-15T10:00:00"
}
```

#### Listar Campanhas
```http
GET /campaigns?companyId=1&pageNumber=1
```

#### Iniciar Campanha
```http
PUT /campaigns/:id/start
```

#### Cancelar Campanha  
```http
PUT /campaigns/:id/cancel
```

#### Reiniciar Campanha
```http
PUT /campaigns/:id/restart
```

### Serviços Disponíveis

- **CreateService**: Criação de campanhas
- **UpdateService**: Atualização de dados
- **DeleteService**: Exclusão de campanhas
- **ListService**: Listagem paginada
- **ShowService**: Detalhes de uma campanha
- **CancelService**: Cancelamento
- **RestartService**: Reinicialização

## 🔧 Configurações Técnicas

### Dependências
- **Bull**: Gerenciamento de filas
- **Redis**: Armazenamento de filas
- **Baileys**: Integração WhatsApp
- **Sequelize**: ORM para banco de dados
- **Socket.IO**: Comunicação tempo real
- **Multer**: Upload de arquivos

### Variáveis de Ambiente
```env
# Redis (para filas)
IO_REDIS_SERVER=localhost
IO_REDIS_PORT=6379
IO_REDIS_PASSWORD=

# WhatsApp
BAILEYS_VERSION=latest

# Uploads
UPLOAD_LIMIT=100mb
```

## 🚨 Tratamento de Erros

### Logs de Acompanhamento
```typescript
// Logs automáticos durante processamento
logger.info(`Registro enviado pra fila: Campanha=${campaign.id};Contato=${contact.name};delay=${delay}`);
logger.info(`Disparo solicitado: Campanha=${campaignId};Registro=${campaignShippingId}`);
logger.info(`Campanha enviada: Campanha=${campaignId};Contato=${contact.name}`);

// Logs de erro
logger.error(`campaignQueue -> PrepareContact -> error: ${err.message}`);
logger.error(`campaignQueue -> DispatchCampaign -> error: wbot not found`);
```

### Integração com Sentry
Todos os erros são automaticamente capturados e enviados para o Sentry para monitoramento:

```typescript
try {
  // Processamento da campanha
} catch (err) {
  Sentry.captureException(err);
  logger.error(err.message);
}
```

## 🎯 Casos de Uso Práticos

### 1. Campanha Simples de Marketing
```javascript
// Campanha promocional básica
{
  name: "Promoção Black Friday",
  message1: "🔥 BLACK FRIDAY {nome}! Descontos de até 70% em todos os produtos!",
  message2: "Olá {nome}! Não perca nossa super promoção de Black Friday!",
  confirmation: false,
  scheduledAt: "2024-11-29T08:00:00"
}
```

### 2. Campanha com Confirmação
```javascript
// Pesquisa de satisfação
{
  name: "Pesquisa Satisfação",
  message1: "Obrigado por usar nossos serviços, {nome}! Sua opinião é importante.",
  confirmationMessage1: "Para participar da pesquisa, responda SIM",
  confirmation: true
}
```

### 3. Campanha com Mídia e Variáveis
```javascript
// Lançamento de produto com catálogo
{
  name: "Lançamento Produto",
  message1: "🚀 {nome}, chegou o {produto}! Confira o catálogo anexo.",
  mediaPath: "catalogo-produtos.pdf",
  variables: [
    {"key": "produto", "value": "iPhone 15 Pro"}
  ]
}
```

## 📈 Performance e Escalabilidade

### Otimizações Implementadas
- **Processamento assíncrono**: Filas distribuídas com Redis
- **Delays inteligentes**: Previne sobrecarga dos serviços WhatsApp
- **Seleção aleatória**: Evita detecção como spam
- **Cleanup automático**: Jobs removidos após conclusão
- **Verificação periódica**: Status atualizado em tempo real

### Limites Recomendados
- **Máximo 5 mensagens** por campanha (evita repetição)
- **Intervalo mínimo**: 5 segundos entre mensagens
- **Intervalo maior**: A cada 100 mensagens, pausa de 5 minutos
- **Lista de contatos**: Até 10.000 contatos por campanha

## 🔐 Segurança

### Validações Implementadas
- Nome da campanha obrigatório (mín. 3 caracteres)
- Verificação de existência de lista de contatos
- Validação de conexão WhatsApp ativa
- Verificação de permissões por empresa
- Sanitização de variáveis personalizadas

### Isolamento por Empresa
Todas as campanhas são isoladas por `companyId`, garantindo que uma empresa não acesse dados de outra.

---

## 📞 Suporte

Para dúvidas específicas sobre implementação ou configuração do sistema de campanhas, consulte os logs do sistema ou entre em contato com a equipe de desenvolvimento.

**Versão do Documento**: 1.0  
**Última Atualização**: Janeiro 2024  
**Sistema**: Laura WhatTicket