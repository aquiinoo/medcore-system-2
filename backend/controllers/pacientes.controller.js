const db = require('../config/db');
const { asyncHandler, createHttpError } = require('../utils/http');
const { validatePacientePayload } = require('../utils/validators');

const listarPacientes = asyncHandler(async (req, res) => {
  const termo = req.query.search?.trim();
  const params = [];
  let sql = `
    SELECT id, nome_completo, cpf, data_nascimento, sexo, telefone, email, endereco, convenio, numero_carteirinha
    FROM pacientes
  `;

  if (termo) {
    sql += ' WHERE nome_completo LIKE ? OR cpf LIKE ?';
    params.push(`%${termo}%`, `%${termo}%`);
  }

  sql += ' ORDER BY nome_completo ASC';

  const [rows] = await db.query(sql, params);
  res.json(rows);
});

const buscarPacientePorId = asyncHandler(async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, nome_completo, cpf, data_nascimento, sexo, telefone, email, endereco, convenio, numero_carteirinha
     FROM pacientes
     WHERE id = ?`,
    [req.params.id]
  );

  if (!rows.length) {
    throw createHttpError(404, 'Paciente não encontrado.');
  }

  res.json(rows[0]);
});

const criarPaciente = asyncHandler(async (req, res) => {
  const payload = validatePacientePayload(req.body);
  const [result] = await db.query(
    `INSERT INTO pacientes
      (nome_completo, cpf, data_nascimento, sexo, telefone, email, endereco, convenio, numero_carteirinha)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.nome_completo,
      payload.cpf,
      payload.data_nascimento,
      payload.sexo,
      payload.telefone,
      payload.email,
      payload.endereco,
      payload.convenio,
      payload.numero_carteirinha,
    ]
  );

  const [rows] = await db.query('SELECT * FROM pacientes WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
});

const atualizarPaciente = asyncHandler(async (req, res) => {
  const payload = validatePacientePayload(req.body);
  const [result] = await db.query(
    `UPDATE pacientes
     SET nome_completo = ?, cpf = ?, data_nascimento = ?, sexo = ?, telefone = ?, email = ?, endereco = ?, convenio = ?, numero_carteirinha = ?
     WHERE id = ?`,
    [
      payload.nome_completo,
      payload.cpf,
      payload.data_nascimento,
      payload.sexo,
      payload.telefone,
      payload.email,
      payload.endereco,
      payload.convenio,
      payload.numero_carteirinha,
      req.params.id,
    ]
  );

  if (!result.affectedRows) {
    throw createHttpError(404, 'Paciente não encontrado.');
  }

  const [rows] = await db.query('SELECT * FROM pacientes WHERE id = ?', [req.params.id]);
  res.json(rows[0]);
});

const removerPaciente = asyncHandler(async (req, res) => {
  const [result] = await db.query('DELETE FROM pacientes WHERE id = ?', [req.params.id]);

  if (!result.affectedRows) {
    throw createHttpError(404, 'Paciente não encontrado.');
  }

  res.json({ message: 'Paciente removido com sucesso.' });
});

module.exports = {
  listarPacientes,
  buscarPacientePorId,
  criarPaciente,
  atualizarPaciente,
  removerPaciente,
};
