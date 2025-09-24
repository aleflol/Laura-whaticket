# Laura Whaticket - Instruções de Desenvolvimento

## 🔧 Configuração do Ambiente de Desenvolvimento

### Pré-requisitos
- Node.js 16.x+
- PostgreSQL 13+
- Redis 6+
- Git

### Setup Local Rápido

1. **Clone o repositório**
```bash
git clone git@github.com:aleflol/Laura-whaticket.git
cd Laura-whaticket
```

2. **Configure o banco de dados local (Docker)**
```bash
# PostgreSQL
docker run -d \
  --name postgres-laura-dev \
  -e POSTGRES_USER=laura_dev \
  -e POSTGRES_PASSWORD=dev123 \
  -e POSTGRES_DB=laura_dev \
  -p 5432:5432 \
  postgres:15

# Redis
docker run -d \
  --name redis-laura-dev \
  -p 6379:6379 \
  redis:latest
```

3. **Configure o Backend**
```bash
cd backend
cp .env.example .env.development
```

Edite `.env.development`:
```env
NODE_ENV=development
BACKEND_URL=http://localhost:8080
FRONTEND_URL=http://localhost:3000
PORT=8080

DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USER=laura_dev
DB_PASS=dev123
DB_NAME=laura_dev

REDIS_URI=redis://127.0.0.1:6379

JWT_SECRET=development_secret_key
JWT_REFRESH_SECRET=development_refresh_secret_key
```

```bash
# Instalar dependências
npm install

# Executar migrações
npm run db:migrate

# Inserir dados de desenvolvimento
npm run db:seed

# Iniciar em modo desenvolvimento
npm run dev:server
```

4. **Configure o Frontend**
```bash
cd ../frontend
cp .env.example .env.development
```

Edite `.env.development`:
```env
REACT_APP_BACKEND_URL=http://localhost:8080
REACT_APP_HOURS_CLOSE_TICKETS_AUTO=24
```

```bash
# Instalar dependências
npm install

# Iniciar em modo desenvolvimento
npm start
```

## 🧪 Executando Testes

### Backend
```bash
cd backend
npm run test
```

### Frontend
```bash
cd frontend
npm test
```

## 📝 Padrões de Código

### Backend (TypeScript)
- Use TypeScript estrito
- Siga os padrões do ESLint configurado
- Use Prettier para formatação
- Organize imports alphabeticamente

### Frontend (React)
- Use hooks quando possível
- Componentes funcionais preferred
- Use TypeScript para props
- Material-UI para componentes

### Exemplo de Controller (Backend)
```typescript
import { Request, Response } from "express";
import CreateExampleService from "../services/ExampleService/CreateExampleService";

export const create = async (req: Request, res: Response): Promise<Response> => {
  const { name, description } = req.body;
  
  const example = await CreateExampleService({
    name,
    description
  });

  return res.status(201).json(example);
};
```

### Exemplo de Componente (Frontend)
```tsx
import React from "react";
import { Button, Typography } from "@material-ui/core";

interface ExampleProps {
  title: string;
  onAction: () => void;
}

const ExampleComponent: React.FC<ExampleProps> = ({ title, onAction }) => {
  return (
    <div>
      <Typography variant="h6">{title}</Typography>
      <Button variant="contained" color="primary" onClick={onAction}>
        Ação
      </Button>
    </div>
  );
};

export default ExampleComponent;
```

## 🔄 Fluxo de Desenvolvimento

1. **Nova Feature**
```bash
git checkout -b feature/nome-da-feature
# Desenvolver
git add .
git commit -m "feat: adiciona nova funcionalidade"
git push origin feature/nome-da-feature
# Criar Pull Request
```

2. **Bugfix**
```bash
git checkout -b fix/nome-do-bug
# Corrigir
git add .
git commit -m "fix: corrige problema específico"
git push origin fix/nome-do-bug
# Criar Pull Request
```

## 🐛 Debug

### Backend
```bash
# Com breakpoints
npm run dev:server

# Logs detalhados
DEBUG=* npm run dev:server
```

### Frontend
- Use React Developer Tools
- Console.log estratégico
- Network tab para APIs

## 📦 Build de Produção

### Backend
```bash
npm run build
npm start
```

### Frontend
```bash
npm run build
# Arquivos em ./build/
```

## 🚀 Deploy

Veja instruções detalhadas no README.md principal.

---

**Dúvidas?** Abra uma issue ou entre em contato com a equipe.