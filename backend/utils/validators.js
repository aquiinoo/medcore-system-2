const { createHttpError } = require('./http');

function ensureRequiredFields(payload, fields) {
  const missing = fields.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === '');

  if (missing.length) {
    throw createHttpError(400, `Campos obrigatórios ausentes: ${missing.join(', ')}.`);
  }
}

function validatePacientePayload(payload) {
  ensureRequiredFields(payload, [
    'nome_completo',
    'cpf',
    'data_nascimento',
    'sexo',
    'telefone',
    'email',
    'endereco',
    'convenio',
  ]);

  return {
    nome_completo: String(payload.nome_completo).trim(),
    cpf: String(payload.cpf).trim(),
    data_nascimento: String(payload.data_nascimento).trim(),
    sexo: String(payload.sexo).trim(),
    telefone: String(payload.telefone).trim(),
    email: String(payload.email).trim(),
    endereco: String(payload.endereco).trim(),
    convenio: String(payload.convenio).trim(),
    numero_carteirinha: payload.numero_carteirinha ? String(payload.numero_carteirinha).trim() : null,
  };
}

function validateEspecialidadePayload(payload) {
  ensureRequiredFields(payload, ['nome', 'area']);

  return {
    nome: String(payload.nome).trim(),
    descricao: payload.descricao ? String(payload.descricao).trim() : null,
    area: String(payload.area).trim(),
  };
}

function validateProfissionalPayload(payload) {
  ensureRequiredFields(payload, [
    'nome',
    'registro_profissional',
    'especialidade_id',
    'cargo',
    'turno',
    'telefone',
    'email',
  ]);

  return {
    nome: String(payload.nome).trim(),
    registro_profissional: String(payload.registro_profissional).trim(),
    especialidade_id: Number(payload.especialidade_id),
    cargo: String(payload.cargo).trim(),
    turno: String(payload.turno).trim(),
    telefone: String(payload.telefone).trim(),
    email: String(payload.email).trim(),
    ativo: payload.ativo === undefined ? true : Boolean(payload.ativo),
  };
}

function validateAtendimentoPayload(payload) {
  ensureRequiredFields(payload, [
    'paciente_id',
    'profissional_id',
    'data_hora',
    'tipo',
    'status',
    'valor',
  ]);

  return {
    paciente_id: Number(payload.paciente_id),
    profissional_id: Number(payload.profissional_id),
    data_hora: String(payload.data_hora).trim(),
    tipo: String(payload.tipo).trim(),
    status: String(payload.status).trim(),
    diagnostico: payload.diagnostico ? String(payload.diagnostico).trim() : null,
    observacoes: payload.observacoes ? String(payload.observacoes).trim() : null,
    valor: Number(payload.valor),
  };
}

module.exports = {
  validatePacientePayload,
  validateEspecialidadePayload,
  validateProfissionalPayload,
  validateAtendimentoPayload,
};
