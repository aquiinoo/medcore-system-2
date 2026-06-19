# Backend MedCore System

API RESTful em Node.js + Express conectada ao MySQL para gerenciar pacientes, especialidades, profissionais e atendimentos.

## Executando
1. Entre em "medcore-system/backend" pelo cmd.
2. Copie o "env.example" e crie um "env".
3. Ajuste as variáveis de conexão com seu MySQL.
4. Instale as dependências com "npm install".
5. Rode com "npm run dev".

## Scripts
- `npm run dev`: inicia com nodemon
- `npm start`: inicia com node

## Rotas
- `GET /api/dashboard`
- `GET|POST /api/pacientes`
- `GET|PUT|DELETE /api/pacientes/:id`
- `GET|POST /api/especialidades`
- `GET|PUT|DELETE /api/especialidades/:id`
- `GET|POST /api/profissionais`
- `GET|PUT|DELETE /api/profissionais/:id`
- `GET|POST /api/atendimentos`
- `GET|PUT|DELETE /api/atendimentos/:id`
