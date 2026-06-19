# MedCore System

Sistema integrado de gestão hospitalar desenvolvido para a disciplina de Tecnologias para a Internet. O projeto simula o núcleo de um HIS com dashboard operacional e CRUD completo de pacientes, especialidades, profissionais e atendimentos.

## Tecnologias Utilizadas

### Frontend
- React
- Vite
- Axios
- React Router DOM

### Backend
- Node.js
- Express
- MySQL
- mysql2

## Funcionalidades
- Dashboard com totais de pacientes, profissionais ativos e atendimentos do dia
- CRUD completo de pacientes
- CRUD completo de especialidades
- CRUD completo de profissionais com vínculo à especialidade
- CRUD completo de atendimentos com vínculo a paciente e profissional
- Busca e filtros por query string
- Validação de dados no frontend e backend
- Feedback visual com toasts, loaders e confirmação de exclusão
- Layout responsivo para desktop e mobile

## Estrutura do Projeto

```text
medcore-system/
  backend/
  frontend/
```

## Como Executar

### 1. Banco de dados
1. Crie um banco MySQL local.
2. Execute o script [schema.sql] (backend/sql/schema.sql)para criar as tabelas e inserir dados iniciais.

### 2. Backend
1. Entre em "medcore-system/backend" pelo cmd.
2. Copie o "env.example" e crie um "env".
3. Ajuste as variáveis de conexão com seu MySQL.
4. Instale as dependências com "npm install".
5. Rode com "npm run dev".

API padrão: `http://localhost:3000`

### 3. Frontend
1. Em outro console, entre em "medcore-system/frontend" (pelo cmd).
2. Copie ".env.example" para ".env".
3. Instale as dependências com "npm install".
4. Rode com "npm run dev".

Frontend padrão: `http://localhost:5173`

## Variáveis de Ambiente

### Backend
```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=medcore_db
CORS_ORIGIN=http://localhost:5173
```

### Frontend
```env
VITE_API_URL=http://localhost:3000/api
```

## Endpoints Principais

### Dashboard
- `GET /api/dashboard`

### Pacientes
- `GET /api/pacientes`
- `GET /api/pacientes/:id`
- `POST /api/pacientes`
- `PUT /api/pacientes/:id`
- `DELETE /api/pacientes/:id`

### Especialidades
- `GET /api/especialidades`
- `GET /api/especialidades/:id`
- `POST /api/especialidades`
- `PUT /api/especialidades/:id`
- `DELETE /api/especialidades/:id`

### Profissionais
- `GET /api/profissionais`
- `GET /api/profissionais/:id`
- `POST /api/profissionais`
- `PUT /api/profissionais/:id`
- `DELETE /api/profissionais/:id`

### Atendimentos
- `GET /api/atendimentos`
- `GET /api/atendimentos/:id`
- `POST /api/atendimentos`
- `PUT /api/atendimentos/:id`
- `DELETE /api/atendimentos/:id`

## Exemplos de Uso da API

### Criar paciente
```json
POST /api/pacientes
{
  "nome_completo": "Fernanda Rocha",
  "cpf": "456.789.123-10",
  "data_nascimento": "1992-02-12",
  "sexo": "Feminino",
  "telefone": "(11) 97777-9900",
  "email": "fernanda@medcore.com",
  "endereco": "Rua Alfa, 230",
  "convenio": "SulAmérica",
  "numero_carteirinha": "SUL-55001"
}
```

### Filtrar atendimentos do dia
```text
GET /api/atendimentos?data=2026-06-19&status=Agendado
```

### Buscar profissionais ativos
```text
GET /api/profissionais?ativo=true
```

## Autor
- Guilherme de Aquino Barbosa
