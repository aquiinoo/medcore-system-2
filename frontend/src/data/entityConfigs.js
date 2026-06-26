const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = new Date();
const maxBirthDate = formatDateInput(today);
const minBirthDate = formatDateInput(new Date(today.getFullYear() - 150, today.getMonth(), today.getDate()));

export const entityConfigs = {
  pacientes: {
    key: 'pacientes',
    title: 'Pacientes',
    singular: 'Paciente',
    subtitle: 'Cadastre e acompanhe informações clínicas e cadastrais.',
    endpoint: '/pacientes',
    searchPlaceholder: 'Buscar por nome ou CPF',
    columns: [
      { key: 'nome_completo', label: 'Nome' },
      { key: 'cpf', label: 'CPF' },
      {
        key: 'data_nascimento',
        label: 'Data de nascimento',
        render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '—',
      },
      { key: 'telefone', label: 'Telefone' },
      { key: 'convenio', label: 'Convênio' },
    ],
    filters: [],
    fields: [
      { name: 'nome_completo', label: 'Nome completo', type: 'text', required: true },
      { name: 'cpf', label: 'CPF', type: 'text', required: true, mask: 'cpf' },
      {
        name: 'data_nascimento',
        label: 'Data de nascimento',
        type: 'date',
        required: true,
        min: minBirthDate,
        max: maxBirthDate,
      },
      {
        name: 'sexo',
        label: 'Sexo',
        type: 'select',
        required: true,
        options: ['Feminino', 'Masculino', 'Outro'],
      },
      { name: 'telefone', label: 'Telefone', type: 'text', required: true, mask: 'phone' },
      { name: 'email', label: 'E-mail', type: 'email', required: true },
      { name: 'endereco', label: 'Endereço', type: 'text', required: true },
      { name: 'convenio', label: 'Convênio', type: 'text', required: true },
      { name: 'numero_carteirinha', label: 'Nº da carteirinha', type: 'text' },
    ],
  },
  especialidades: {
    key: 'especialidades',
    title: 'Especialidades',
    singular: 'Especialidade',
    subtitle: 'Gerencie áreas médicas disponíveis no sistema.',
    endpoint: '/especialidades',
    searchPlaceholder: 'Buscar por nome ou área',
    columns: [
      { key: 'nome', label: 'Nome' },
      { key: 'area', label: 'Área' },
      { key: 'descricao', label: 'Descrição' },
    ],
    filters: [],
    fields: [
      { name: 'nome', label: 'Nome', type: 'text', required: true },
      { name: 'area', label: 'Área', type: 'text', required: true },
      { name: 'descricao', label: 'Descrição', type: 'textarea' },
    ],
  },
  profissionais: {
    key: 'profissionais',
    title: 'Profissionais',
    singular: 'Profissional',
    subtitle: 'Organize corpo clínico, especialidades e status de atividade.',
    endpoint: '/profissionais',
    searchPlaceholder: 'Buscar por nome ou registro',
    columns: [
      { key: 'nome', label: 'Nome' },
      { key: 'registro_profissional', label: 'Registro' },
      { key: 'especialidade_nome', label: 'Especialidade' },
      { key: 'turno', label: 'Turno' },
      { key: 'ativo', label: 'Status', render: (value) => (value ? 'Ativo' : 'Inativo') },
    ],
    filters: [
      {
        name: 'ativo',
        label: 'Status',
        type: 'select',
        options: [
          { value: '', label: 'Todos' },
          { value: 'true', label: 'Ativo' },
          { value: 'false', label: 'Inativo' },
        ],
      },
    ],
    fields: [
      { name: 'nome', label: 'Nome', type: 'text', required: true },
      { name: 'registro_profissional', label: 'CRM/COREN/CRF', type: 'text', required: true, mask: 'crm' },
      {
        name: 'especialidade_id',
        label: 'Especialidade',
        type: 'remote-select',
        required: true,
        endpoint: '/especialidades',
        optionLabel: 'nome',
        optionValue: 'id',
      },
      { name: 'cargo', label: 'Cargo', type: 'text', required: true },
      { name: 'turno', label: 'Turno', type: 'text', required: true },
      { name: 'telefone', label: 'Telefone', type: 'text', required: true, mask: 'phone' },
      { name: 'email', label: 'E-mail', type: 'email', required: true },
      { name: 'ativo', label: 'Ativo', type: 'checkbox' },
    ],
  },
  atendimentos: {
    key: 'atendimentos',
    title: 'Atendimentos',
    singular: 'Atendimento',
    subtitle: 'Controle consultas, exames e internações com vínculo clínico.',
    endpoint: '/atendimentos',
    searchPlaceholder: 'Buscar por paciente ou profissional',
    columns: [
      { key: 'paciente_nome', label: 'Paciente' },
      { key: 'profissional_nome', label: 'Profissional' },
      { key: 'data_hora', label: 'Data/Hora', render: (value) => new Date(value).toLocaleString('pt-BR') },
      { key: 'status', label: 'Status' },
      { key: 'valor', label: 'Valor', render: (value) => Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) },
    ],
    filters: [
      { name: 'data', label: 'Data', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: ['', 'Agendado', 'Em andamento', 'Concluído', 'Cancelado'] },
    ],
    fields: [
      {
        name: 'paciente_id',
        label: 'Paciente',
        type: 'remote-select',
        required: true,
        endpoint: '/pacientes',
        optionLabel: 'nome_completo',
        optionValue: 'id',
      },
      {
        name: 'profissional_id',
        label: 'Profissional',
        type: 'remote-select',
        required: true,
        endpoint: '/profissionais',
        optionLabel: 'nome',
        optionValue: 'id',
      },
      {
        name: 'data_hora',
        label: 'Data e hora',
        type: 'datetime-local',
        required: true,
        min: '2020-01-01T00:00',
        max: `${formatDateInput(new Date(today.getFullYear() + 4, today.getMonth(), today.getDate()))}T23:59`,
      },
      {
        name: 'tipo',
        label: 'Tipo',
        type: 'select',
        required: true,
        options: ['Consulta', 'Exame', 'Internação'],
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: ['Agendado', 'Em andamento', 'Concluído', 'Cancelado'],
      },
      { name: 'diagnostico', label: 'Diagnóstico', type: 'textarea' },
      { name: 'observacoes', label: 'Observações', type: 'textarea' },
      { name: 'valor', label: 'Valor', type: 'number', required: true, step: '0.01' },
    ],
  },
};
