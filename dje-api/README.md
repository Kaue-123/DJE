# Projeto NestJS

Projeto NestJS configurado com as versões mais recentes.

## Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn

## Instalação

```bash
npm install
```

## Executando a aplicação

```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run start:prod

# Debug
npm run start:debug
```

## Testes

```bash
# Testes unitários
npm run test

# Testes e2e
npm run test:e2e

# Cobertura de testes
npm run test:cov
```

## Build

```bash
npm run build
```

## Estrutura do Projeto

```
src/
├── app.controller.ts      # Controller principal
├── app.service.ts         # Service principal
├── app.module.ts         # Módulo principal
└── main.ts               # Arquivo de entrada da aplicação
```

A aplicação estará disponível em `http://localhost:3000`

