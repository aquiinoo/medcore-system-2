const db = require('../config/db');
const { asyncHandler } = require('../utils/http');

const obterResumo = asyncHandler(async (_req, res) => {
  const [[pacientes]] = await db.query('SELECT COUNT(*) AS total FROM pacientes');
  const [[profissionaisAtivos]] = await db.query('SELECT COUNT(*) AS total FROM profissionais WHERE ativo = TRUE');
  const [[atendimentosHoje]] = await db.query('SELECT COUNT(*) AS total FROM atendimentos WHERE DATE(data_hora) = CURDATE()');
  const [atendimentosPorStatus] = await db.query(
    'SELECT status, COUNT(*) AS total FROM atendimentos GROUP BY status ORDER BY total DESC'
  );

  res.json({
    pacientes: pacientes.total,
    profissionais_ativos: profissionaisAtivos.total,
    atendimentos_hoje: atendimentosHoje.total,
    atendimentos_por_status: atendimentosPorStatus,
  });
});

module.exports = {
  obterResumo,
};
