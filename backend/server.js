require('dotenv').config();

const express = require('express');
const cors = require('cors');

const dashboardRoutes = require('./routes/dashboard.routes');
const pacientesRoutes = require('./routes/pacientes.routes');
const especialidadesRoutes = require('./routes/especialidades.routes');
const profissionaisRoutes = require('./routes/profissionais.routes');
const atendimentosRoutes = require('./routes/atendimentos.routes');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    message: 'MedCore System API online',
    docs: '/api',
  });
});

app.get('/api', (_req, res) => {
  res.json({
    message: 'API REST do MedCore System',
    endpoints: [
      '/api/dashboard',
      '/api/pacientes',
      '/api/especialidades',
      '/api/profissionais',
      '/api/atendimentos',
    ],
  });
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/pacientes', pacientesRoutes);
app.use('/api/especialidades', especialidadesRoutes);
app.use('/api/profissionais', profissionaisRoutes);
app.use('/api/atendimentos', atendimentosRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor MedCore rodando na porta ${PORT}`);
});
