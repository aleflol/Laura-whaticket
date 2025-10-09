---
applyTo: '**'
---
Provide project context and coding guidelines that AI should follow when generating code, answering questions, or reviewing changes.

guidelines:
  - Não gerar instruções automáticas de execução como `npm run start`, `npm run legacy` ou similares.
  - Quando precisar mostrar como rodar o projeto, apenas traga o **comando final que eu executo manualmente**, sem steps extras.
  - Caso seja necessário buildar, apenas informe o comando de build correto, sem tentar rodar ou iniciar automaticamente.
  - Assumir que já estou com o projeto rodando, então **não incluir npm run start, run dev ou comandos de servidor**.
  - Se precisar navegar até a pasta, apenas mencionar o comando de `cd` necessário.
