const { createHttpError } = require('./http');

function ensureRequiredFields(payload, fields) {
  const missing = fields.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === '');

  if (missing.length) {
    throw createHttpError(400, `Campos obrigatórios ausentes: ${missing.join(', ')}.`);
  }
}

function parseDateInput(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function validateBirthDate(value) {
  const parsed = parseDateInput(String(value).trim());

  if (!parsed) {
    throw createHttpError(400, 'Data de nascimento inválida.');
  }

  const today = new Date();
  const oldestAllowed = new Date(today.getFullYear() - 150, today.getMonth(), today.getDate());

  if (parsed > today) {
    throw createHttpError(400, 'A data de nascimento não pode ser futura.');
  }

  if (parsed < oldestAllowed) {
    throw createHttpError(400, 'A data de nascimento não pode ser anterior a 150 anos.');
  }

  return String(value).trim();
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
    data_nascimento: validateBirthDate(payload.data_nascimento),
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

  const value = String(payload.data_hora).trim();
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw createHttpError(400, 'Data e hora inválidas.');
  }

  const today = new Date();
  const earliestAllowed = new Date(2020, 0, 1);
  const maxAllowed = new Date(today.getFullYear() + 4, today.getMonth(), today.getDate());

  if (parsed < earliestAllowed) {
    throw createHttpError(400, 'A data e hora do atendimento não pode ser anterior a 2020.');
  }

  if (parsed < today) {
    throw createHttpError(400, 'A data e hora do atendimento deve ser futura.');
  }

  if (parsed > maxAllowed) {
    throw createHttpError(400, 'A data e hora do atendimento não pode ser mais de 4 anos no futuro.');
  }

  return {
    paciente_id: Number(payload.paciente_id),
    profissional_id: Number(payload.profissional_id),
    data_hora: value,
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
