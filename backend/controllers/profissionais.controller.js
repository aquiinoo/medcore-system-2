const db = require('../config/db');
const { asyncHandler, createHttpError } = require('../utils/http');
const { validateProfissionalPayload } = require('../utils/validators');

const baseSelect = `
  SELECT
    profissionais.id,
    profissionais.nome,
    profissionais.registro_profissional,
    profissionais.especialidade_id,
    especialidades.nome AS especialidade_nome,
    profissionais.cargo,
    profissionais.turno,
    profissionais.telefone,
    profissionais.email,
    profissionais.ativo
  FROM profissionais
  INNER JOIN especialidades ON especialidades.id = profissionais.especialidade_id
`;

const listarProfissionais = asyncHandler(async (req, res) => {
  const filters = [];
  const params = [];

  if (req.query.especialidade_id) {
    filters.push('profissionais.especialidade_id = ?');
    params.push(req.query.especialidade_id);
  }

  if (req.query.ativo !== undefined && req.query.ativo !== '') {
    filters.push('profissionais.ativo = ?');
    params.push(req.query.ativo === 'true' ? 1 : 0);
  }

  if (req.query.search?.trim()) {
    filters.push('(profissionais.nome LIKE ? OR profissionais.registro_profissional LIKE ?)');
    params.push(`%${req.query.search.trim()}%`, `%${req.query.search.trim()}%`);
  }

  const where = filters.length ? ` WHERE ${filters.join(' AND ')}` : '';
  const [rows] = await db.query(`${baseSelect}${where} ORDER BY profissionais.nome ASC`, params);
  res.json(rows);
});

const buscarProfissionalPorId = asyncHandler(async (req, res) => {
  const [rows] = await db.query(`${baseSelect} WHERE profissionais.id = ?`, [req.params.id]);

  if (!rows.length) {
    throw createHttpError(404, 'Profissional não encontrado.');
  }

  res.json(rows[0]);
});

const criarProfissional = asyncHandler(async (req, res) => {
  const payload = validateProfissionalPayload(req.body);
  const [result] = await db.query(
    `INSERT INTO profissionais
      (nome, registro_profissional, especialidade_id, cargo, turno, telefone, email, ativo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.nome,
      payload.registro_profissional,
      payload.especialidade_id,
      payload.cargo,
      payload.turno,
      payload.telefone,
      payload.email,
      payload.ativo,
    ]
  );

  const [rows] = await db.query(`${baseSelect} WHERE profissionais.id = ?`, [result.insertId]);
  res.status(201).json(rows[0]);
});

const atualizarProfissional = asyncHandler(async (req, res) => {
  const payload = validateProfissionalPayload(req.body);
  const [result] = await db.query(
    `UPDATE profissionais
     SET nome = ?, registro_profissional = ?, especialidade_id = ?, cargo = ?, turno = ?, telefone = ?, email = ?, ativo = ?
     WHERE id = ?`,
    [
      payload.nome,
      payload.registro_profissional,
      payload.especialidade_id,
      payload.cargo,
      payload.turno,
      payload.telefone,
      payload.email,
      payload.ativo,
      req.params.id,
    ]
  );

  if (!result.affectedRows) {
    throw createHttpError(404, 'Profissional não encontrado.');
  }

  const [rows] = await db.query(`${baseSelect} WHERE profissionais.id = ?`, [req.params.id]);
  res.json(rows[0]);
});

const removerProfissional = asyncHandler(async (req, res) => {
  const [result] = await db.query('DELETE FROM profissionais WHERE id = ?', [req.params.id]);

  if (!result.affectedRows) {
    throw createHttpError(404, 'Profissional não encontrado.');
  }

  res.json({ message: 'Profissional removido com sucesso.' });
});

module.exports = {
  listarProfissionais,
  buscarProfissionalPorId,
  criarProfissional,
  atualizarProfissional,
  removerProfissional,
};
