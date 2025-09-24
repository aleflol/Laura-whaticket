# 🤖 Laura Whaticket - Sistema de Atendimento WhatsApp

Sistema completo de atendimento via WhatsApp baseado em Whaticket, com funcionalidades avançadas para gestão de tickets, campanhas e atendimento automatizado.

## 📋 Pré-requisitos

- Node.js 16.x ou superior
- PostgreSQL 13+ (recomendado 15)
- Redis 6+
- Docker e Docker Compose (opcional)

## 🚀 Instalação Rápida com Docker

### 1. Clone o repositório
```bash
git clone git@github.com:aleflol/Laura-whaticket.git
cd Laura-whaticket
```

### 2. Configure as variáveis de ambiente
```bash
# Backend
cp backend/.env.example backend/.env
# Frontend  
cp frontend/.env.example frontend/.env
```

### 3. Inicie os serviços
```bash
docker-compose up -d
```

## 🔧 Instalação Manual

### Pré-requisitos do Sistema (Ubuntu 22.x)

```bash
# Instalar dependências do sistema
sudo apt-get install -y libgbm-dev wget unzip fontconfig locales gconf-service libasound2 libatk1.0-0 libc6 libcairo2 libcups2 libdbus-1-3 libexpat1 libfontconfig1 libgcc1 libgconf-2-4 libgdk-pixbuf2.0-0 libglib2.0-0 libgtk-3-0 libnspr4 libpango-1.0-0 libpangocairo-1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 ca-certificates fonts-liberation libappindicator1 libnss3 lsb-release xdg-utils git

# Instalar build-essential
sudo apt-get install build-essential

# Atualizar sistema
sudo apt update && sudo apt upgrade
```

### Instalação do Node.js

```bash
# Instalar Node.js 16.x
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar instalação
node -v
npm -v
```

### Instalação do Docker (Opcional)

```bash
# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ${USER}

# Instalar Docker Compose
sudo apt-get install docker-compose
```

### Configuração do Banco de Dados

#### PostgreSQL com Docker
```bash
docker run -e TZ="America/Sao_Paulo" \
  --name postgresql-laura \
  -e POSTGRES_USER=laura_user \
  -e POSTGRES_PASSWORD=laura_password123 \
  -e POSTGRES_DB=laura_whaticket \
  -p 5433:5432 \
  -d --restart=always \
  -v /data/postgres-laura:/var/lib/postgresql/data \
  postgres:15
```

#### Redis com Docker
```bash
docker run -e TZ="America/Sao_Paulo" \
  --name redis-laura \
  -p 6380:6379 \
  -d --restart=always \
  redis:latest redis-server --appendonly yes --requirepass "laura_redis123"
```

### Configuração SSH (Para repositórios privados)

```bash
# Gerar chave SSH
ssh-keygen -t ed25519 -C "seu_email@exemplo.com"

# Iniciar ssh-agent
eval "$(ssh-agent -s)"

# Adicionar chave
ssh-add ~/.ssh/id_ed25519

# Exibir chave pública para adicionar no GitHub
cat ~/.ssh/id_ed25519.pub
```

### Instalação do Projeto

#### 1. Clone o repositório
```bash
cd ~
git clone git@github.com:aleflol/Laura-whaticket.git
cd Laura-whaticket
```

#### 2. Configuração do Backend
```bash
# Copiar arquivo de ambiente
cp backend/.env.example backend/.env

# Editar configurações
nano backend/.env
```

**Exemplo de configuração `.env` do backend:**
```env
NODE_ENV=prod
BACKEND_URL=http://localhost:8080
FRONTEND_URL=http://localhost:3000
PROXY_PORT=8080
PORT=8080

# Database - Usando as configurações do Docker
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5433
DB_USER=laura_user
DB_PASS=laura_password123
DB_NAME=laura_whaticket

# JWT Secrets
JWT_SECRET=kZaOTd+YZpjRUyyuQUpigJaEMk4vcW4YOymKPZX0Ts8=
JWT_REFRESH_SECRET=dBSXqFg9TaNUEDXVp6fhMTRLBysP+j2DSqf7+raxD3A=

# Redis - Usando as configurações do Docker
REDIS_URI=redis://:laura_redis123@127.0.0.1:6380
REDIS_OPT_LIMITER_MAX=1
REDIS_OPT_LIMITER_DURATION=3000

# Limits
USER_LIMIT=10000
CONNECTIONS_LIMIT=100000
CLOSED_SEND_BY_ME=true

# GerenciaNet (Opcional)
GERENCIANET_SANDBOX=false
GERENCIANET_CLIENT_ID=seu_client_id
GERENCIANET_CLIENT_SECRET=seu_client_secret
GERENCIANET_PIX_CERT=seu_certificado
GERENCIANET_PIX_KEY=sua_chave_pix

# Webhooks
VERIFY_TOKEN=whaticket

# Facebook (Opcional)
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
```

#### 3. Instalação e configuração do Backend
```bash
cd backend

# Instalar dependências
npm install

# Construir projeto
npm run build

# Executar migrações do banco
npm run db:migrate

# Inserir dados iniciais
npm run db:seed
```

#### 4. Configuração do Frontend
```bash
cd ../frontend

# Copiar arquivo de ambiente
cp .env.example .env

# Editar configurações
nano .env
```

**Exemplo de configuração `.env` do frontend:**
```env
REACT_APP_BACKEND_URL=http://localhost:8080
REACT_APP_HOURS_CLOSE_TICKETS_AUTO=24
REACT_APP_FACEBOOK_APP_ID=
```

```bash
# Instalar dependências
npm install

# Construir projeto
npm run build
```

### Execução com PM2

#### Instalar PM2
```bash
sudo npm install -g pm2
```

#### Iniciar serviços
```bash
# Backend
cd backend
pm2 start dist/server.js --name laura-backend

# Frontend
cd ../frontend
pm2 start server.js --name laura-frontend

# Salvar configuração do PM2
pm2 save

# Configurar inicialização automática
pm2 startup ubuntu -u `whoami`
```

## 🌐 Configuração do Nginx

### Instalação
```bash
sudo apt install nginx
sudo rm /etc/nginx/sites-enabled/default
```

### Configuração do Backend
```bash
sudo nano /etc/nginx/sites-available/laura-backend
```

```nginx
server {
    server_name api.seudominio.com;
    
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Configuração do Frontend
```bash
sudo nano /etc/nginx/sites-available/laura-frontend
```

```nginx
server {
    server_name app.seudominio.com;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Ativar sites e configurações
```bash
# Criar links simbólicos
sudo ln -s /etc/nginx/sites-available/laura-backend /etc/nginx/sites-enabled
sudo ln -s /etc/nginx/sites-available/laura-frontend /etc/nginx/sites-enabled

# Aumentar limite de upload
sudo nano /etc/nginx/nginx.conf
# Adicionar dentro do bloco http:
# client_max_body_size 20M;

# Testar e reiniciar
sudo nginx -t
sudo service nginx restart
```

### SSL com Certbot
```bash
# Instalar Certbot
sudo snap install --classic certbot

# Configurar SSL
sudo certbot --nginx
```

## 🔗 Webhooks

### URL do Webhook para Meta (Facebook/WhatsApp)
```
https://api.seudominio.com/webhook/fb
```

## 🚀 Scripts Disponíveis

### Backend
```bash
cd backend

# Desenvolvimento
npm run dev:server        # Inicia servidor em modo desenvolvimento
npm run watch             # Compila TypeScript em modo watch

# Produção
npm run build             # Compila o projeto
npm start                 # Inicia servidor compilado

# Banco de dados
npm run db:migrate        # Executa migrações
npm run db:seed          # Insere dados iniciais

# Testes
npm run test             # Executa testes
npm run lint             # Verifica código com ESLint
```

### Frontend
```bash
cd frontend

# Desenvolvimento
npm start                # Inicia em modo desenvolvimento
npm run legacy           # Inicia com OpenSSL legacy

# Produção
npm run build            # Constrói para produção
npm test                 # Executa testes
```

## 📁 Estrutura do Projeto

```
Laura-whaticket/
├── backend/                 # API Backend (Node.js + TypeScript)
│   ├── src/
│   │   ├── controllers/     # Controladores da API
│   │   ├── models/         # Modelos do banco de dados
│   │   ├── services/       # Lógica de negócios
│   │   ├── routes/         # Rotas da API
│   │   ├── middleware/     # Middlewares
│   │   ├── config/         # Configurações
│   │   └── utils/          # Utilitários
│   ├── .env.example        # Exemplo de variáveis de ambiente
│   └── package.json
├── frontend/               # Interface Frontend (React)
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   ├── pages/          # Páginas da aplicação
│   │   ├── services/       # Serviços de API
│   │   └── context/        # Contextos React
│   ├── .env.example        # Exemplo de variáveis de ambiente
│   └── package.json
├── docker-compose.yml      # Configuração Docker
└── README.md              # Esta documentação
```

## ⚙️ Configurações Importantes

### Variáveis de Ambiente Principais

#### Backend (.env)
- `NODE_ENV`: Ambiente de execução (development/production)
- `DB_*`: Configurações do banco PostgreSQL
- `REDIS_URI`: URI de conexão com Redis
- `JWT_SECRET`: Chave para tokens JWT
- `BACKEND_URL` e `FRONTEND_URL`: URLs dos serviços

#### Frontend (.env)
- `REACT_APP_BACKEND_URL`: URL da API backend
- `REACT_APP_HOURS_CLOSE_TICKETS_AUTO`: Horas para fechamento automático

## 🔧 Solução de Problemas

### Problemas Comuns

1. **Erro de conexão com banco**
   - Verifique se PostgreSQL está rodando
   - Confirme as credenciais no arquivo `.env`

2. **Erro de conexão com Redis**
   - Verifique se Redis está rodando
   - Confirme a URI no arquivo `.env`

3. **Erro de permissão no PM2**
   - Execute comandos PM2 com usuário correto
   - Verifique permissões de pasta

### Logs
```bash
# Ver logs do PM2
pm2 logs laura-backend
pm2 logs laura-frontend

# Ver logs do Docker
docker-compose logs -f
```

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Para suporte e dúvidas:
- Abra uma issue no GitHub
- Entre em contato com a equipe de desenvolvimento

---

**Laura Whaticket** - Sistema completo de atendimento WhatsApp para empresas.
