CREATE DATABASE IF NOT EXISTS medcore_db;

USE medcore_db;

CREATE TABLE IF NOT EXISTS especialidades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    descricao TEXT,
    area VARCHAR(120) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pacientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_completo VARCHAR(150) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    data_nascimento DATE NOT NULL,
    sexo VARCHAR(20) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150) NOT NULL,
    endereco VARCHAR(255) NOT NULL,
    convenio VARCHAR(120) NOT NULL,
    numero_carteirinha VARCHAR(60),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profissionais (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    registro_profissional VARCHAR(40) NOT NULL UNIQUE,
    especialidade_id INT NOT NULL,
    cargo VARCHAR(100) NOT NULL,
    turno VARCHAR(40) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150) NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_profissionais_especialidades
        FOREIGN KEY (especialidade_id) REFERENCES especialidades(id)
);

CREATE TABLE IF NOT EXISTS atendimentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    profissional_id INT NOT NULL,
    data_hora DATETIME NOT NULL,
    tipo VARCHAR(40) NOT NULL,
    status VARCHAR(40) NOT NULL,
    diagnostico TEXT,
    observacoes TEXT,
    valor DECIMAL(10, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_atendimentos_pacientes
        FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
    CONSTRAINT fk_atendimentos_profissionais
        FOREIGN KEY (profissional_id) REFERENCES profissionais(id)
);

INSERT INTO especialidades (nome, descricao, area)
SELECT * FROM (
    SELECT 'Clínica Geral', 'Atendimento clínico geral', 'Clínica Médica'
    UNION ALL
    SELECT 'Cardiologia', 'Cuidados com o sistema cardiovascular', 'Cardiologia'
    UNION ALL
    SELECT 'Ortopedia', 'Tratamento musculoesquelético', 'Ortopedia'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM especialidades);

INSERT INTO pacientes (nome_completo, cpf, data_nascimento, sexo, telefone, email, endereco, convenio, numero_carteirinha)
SELECT * FROM (
    SELECT 'Maria da Silva', '123.456.789-00', '1989-04-15', 'Feminino', '(11) 99999-1000', 'maria@medcore.com', 'Rua das Flores, 100', 'Unimed', 'UNI-10001'
    UNION ALL
    SELECT 'João Pereira', '987.654.321-00', '1978-09-20', 'Masculino', '(11) 98888-2000', 'joao@medcore.com', 'Av. Central, 450', 'Bradesco Saúde', 'BRA-20002'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM pacientes);

INSERT INTO profissionais (nome, registro_profissional, especialidade_id, cargo, turno, telefone, email, ativo)
SELECT * FROM (
    SELECT 'Dra. Ana Souza', 'CRM-12345', 1, 'Médica', 'Manhã', '(11) 97777-3000', 'ana@medcore.com', TRUE
    UNION ALL
    SELECT 'Dr. Carlos Lima', 'CRM-54321', 2, 'Cardiologista', 'Tarde', '(11) 96666-4000', 'carlos@medcore.com', TRUE
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM profissionais);

INSERT INTO atendimentos (
    paciente_id,
    profissional_id,
    data_hora,
    tipo,
    status,
    diagnostico,
    observacoes,
    valor
)
SELECT *
FROM (
    SELECT
        1 AS paciente_id,
        1 AS profissional_id,
        NOW() AS data_hora,
        'Consulta' AS tipo,
        'Agendado' AS status,
        'Avaliação clínica inicial' AS diagnostico,
        'Paciente com sintomas leves.' AS observacoes,
        180.00 AS valor

    UNION ALL

    SELECT
        2,
        2,
        DATE_ADD(NOW(), INTERVAL 2 HOUR),
        'Exame',
        'Em andamento',
        'Investigação cardiológica',
        'Solicitado eletrocardiograma.',
        320.00
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM atendimentos);