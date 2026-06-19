const db = require('../config/db');
const { asyncHandler, createHttpError } = require('../utils/http');
const { validateEspecialidadePayload } = require('../utils/validators');

const listarEspecialidades = asyncHandler(async (req, res) => {
  const termo = req.query.search?.trim();
  const params = [];
  let sql = 'SELECT id, nome, descricao, area FROM especialidades';

  if (termo) {
    sql += ' WHERE nome LIKE ? OR area LIKE ?';
    params.push(`%${termo}%`, `%${termo}%`);
  }

  sql += ' ORDER BY nome ASC';

  const [rows] = await db.query(sql, params);
  res.json(rows);
});

const buscarEspecialidadePorId = asyncHandler(async (req, res) => {
  const [rows] = await db.query('SELECT id, nome, descricao, area FROM especialidades WHERE id = ?', [req.params.id]);

  if (!rows.length) {
    throw createHttpError(404, 'Especialidade não encontrada.');
  }

  res.json(rows[0]);
});

const criarEspecialidade = asyncHandler(async (req, res) => {
  const payload = validateEspecialidadePayload(req.body);
  const [result] = await db.query(
    'INSERT INTO especialidades (nome, descricao, area) VALUES (?, ?, ?)',
    [payload.nome, payload.descricao, payload.area]
  );

  const [rows] = await db.query('SELECT id, nome, descricao, area FROM especialidades WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
});

const atualizarEspecialidade = asyncHandler(async (req, res) => {
  const payload = validateEspecialidadePayload(req.body);
  const [result] = await db.query(
    'UPDATE especialidades SET nome = ?, descricao = ?, area = ? WHERE id = ?',
    [payload.nome, payload.descricao, payload.area, req.params.id]
  );

  if (!result.affectedRows) {
    throw createHttpError(404, 'Especialidade não encontrada.');
  }

  const [rows] = await db.query('SELECT id, nome, descricao, area FROM especialidades WHERE id = ?', [req.params.id]);
  res.json(rows[0]);
});

const removerEspecialidade = asyncHandler(async (req, res) => {
  const [result] = await db.query('DELETE FROM especialidades WHERE id = ?', [req.params.id]);

  if (!result.affectedRows) {
    throw createHttpError(404, 'Especialidade não encontrada.');
  }

  res.json({ message: 'Especialidade removida com sucesso.' });
});

module.exports = {
  listarEspecialidades,
  buscarEspecialidadePorId,
  criarEspecialidade,
  atualizarEspecialidade,
  removerEspecialidade,
};
