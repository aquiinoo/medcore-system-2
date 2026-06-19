const db = require('../config/db');
const { asyncHandler, createHttpError } = require('../utils/http');
const { validateAtendimentoPayload } = require('../utils/validators');

const baseSelect = `
  SELECT
    atendimentos.id,
    atendimentos.paciente_id,
    pacientes.nome_completo AS paciente_nome,
    atendimentos.profissional_id,
    profissionais.nome AS profissional_nome,
    especialidades.nome AS especialidade_nome,
    atendimentos.data_hora,
    atendimentos.tipo,
    atendimentos.status,
    atendimentos.diagnostico,
    atendimentos.observacoes,
    atendimentos.valor
  FROM atendimentos
  INNER JOIN pacientes ON pacientes.id = atendimentos.paciente_id
  INNER JOIN profissionais ON profissionais.id = atendimentos.profissional_id
  INNER JOIN especialidades ON especialidades.id = profissionais.especialidade_id
`;

const listarAtendimentos = asyncHandler(async (req, res) => {
  const filters = [];
  const params = [];

  if (req.query.data) {
    filters.push('DATE(atendimentos.data_hora) = ?');
    params.push(req.query.data);
  }

  if (req.query.status?.trim()) {
    filters.push('atendimentos.status = ?');
    params.push(req.query.status.trim());
  }

  if (req.query.search?.trim()) {
    filters.push('(pacientes.nome_completo LIKE ? OR profissionais.nome LIKE ?)');
    params.push(`%${req.query.search.trim()}%`, `%${req.query.search.trim()}%`);
  }

  const where = filters.length ? ` WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await db.query(`${baseSelect}${where} ORDER BY atendimentos.data_hora DESC`, params);
  res.json(rows);
});

const buscarAtendimentoPorId = asyncHandler(async (req, res) => {
  const [rows] = await db.query(`${baseSelect} WHERE atendimentos.id = ?`, [req.params.id]);

  if (!rows.length) {
    throw createHttpError(404, 'Atendimento não encontrado.');
  }

  res.json(rows[0]);
});

const criarAtendimento = asyncHandler(async (req, res) => {
  const payload = validateAtendimentoPayload(req.body);
  const [result] = await db.query(
    `INSERT INTO atendimentos
      (paciente_id, profissional_id, data_hora, tipo, status, diagnostico, observacoes, valor)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.paciente_id,
      payload.profissional_id,
      payload.data_hora,
      payload.tipo,
      payload.status,
      payload.diagnostico,
      payload.observacoes,
      payload.valor,
    ]
  );

  const [rows] = await db.query(`${baseSelect} WHERE atendimentos.id = ?`, [result.insertId]);
  res.status(201).json(rows[0]);
});

const atualizarAtendimento = asyncHandler(async (req, res) => {
  const payload = validateAtendimentoPayload(req.body);
  const [result] = await db.query(
    `UPDATE atendimentos
     SET paciente_id = ?, profissional_id = ?, data_hora = ?, tipo = ?, status = ?, diagnostico = ?, observacoes = ?, valor = ?
     WHERE id = ?`,
    [
      payload.paciente_id,
      payload.profissional_id,
      payload.data_hora,
      payload.tipo,
      payload.status,
      payload.diagnostico,
      payload.observacoes,
      payload.valor,
      req.params.id,
    ]
  );

  if (!result.affectedRows) {
    throw createHttpError(404, 'Atendimento não encontrado.');
  }

  const [rows] = await db.query(`${baseSelect} WHERE atendimentos.id = ?`, [req.params.id]);
  res.json(rows[0]);
});

const removerAtendimento = asyncHandler(async (req, res) => {
  const [result] = await db.query('DELETE FROM atendimentos WHERE id = ?', [req.params.id]);

  if (!result.affectedRows) {
    throw createHttpError(404, 'Atendimento não encontrado.');
  }

  res.json({ message: 'Atendimento removido com sucesso.' });
});

module.exports = {
  listarAtendimentos,
  buscarAtendimentoPorId,
  criarAtendimento,
  atualizarAtendimento,
  removerAtendimento,
};
