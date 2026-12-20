-- =====================================================
-- Sistema de Barbearia
-- =====================================================

CREATE DATABASE IF NOT EXISTS barbearia
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE barbearia;

-- -----------------------------------------------------
-- USUARIOS: todos os perfis (cliente, barbeiro, admin)
-- RN17: telefone obrigatorio e unico
-- -----------------------------------------------------
CREATE TABLE usuarios (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  telefone      VARCHAR(20)  NOT NULL,
  senha_hash    VARCHAR(255) NOT NULL,              -- bcrypt (RNF04)
  perfil        ENUM('cliente','barbeiro','admin') NOT NULL DEFAULT 'cliente',
  ativo         TINYINT(1)   NOT NULL DEFAULT 1,
  criado_em     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email),
  UNIQUE KEY uq_usuarios_telefone (telefone)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- BARBEIROS: dados extras de quem tem perfil 'barbeiro'
-- -----------------------------------------------------
CREATE TABLE barbeiros (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  apelido    VARCHAR(60)  NULL,
  ativo      TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_barbeiros_usuario (usuario_id),
  CONSTRAINT fk_barbeiros_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- SERVICOS
-- RN11: servico desativado (ativo = 0) some para novos agendamentos,
--       mas continua no historico
-- -----------------------------------------------------
CREATE TABLE servicos (
  id              INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  nome            VARCHAR(100)  NOT NULL,
  descricao       VARCHAR(255)  NULL,
  preco           DECIMAL(10,2) NOT NULL,
  duracao_minutos SMALLINT UNSIGNED NOT NULL,
  ativo           TINYINT(1)    NOT NULL DEFAULT 1,
  criado_em       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT ck_servicos_preco   CHECK (preco >= 0),
  CONSTRAINT ck_servicos_duracao CHECK (duracao_minutos > 0)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- HORARIOS_TRABALHO: expediente de cada barbeiro por dia da semana
-- dia_semana: 0 = domingo ... 6 = sabado
-- Para almoco/pausa, cadastre dois intervalos no mesmo dia
-- (ex.: 09:00-12:00 e 14:00-19:00)
-- -----------------------------------------------------
CREATE TABLE horarios_trabalho (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  barbeiro_id INT UNSIGNED NOT NULL,
  dia_semana  TINYINT UNSIGNED NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fim    TIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_horarios_barbeiro_dia (barbeiro_id, dia_semana),
  CONSTRAINT fk_horarios_barbeiro
    FOREIGN KEY (barbeiro_id) REFERENCES barbeiros (id),
  CONSTRAINT ck_horarios_dia  CHECK (dia_semana BETWEEN 0 AND 6),
  CONSTRAINT ck_horarios_hora CHECK (hora_fim > hora_inicio)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- AGENDAMENTOS
-- RN10: preco_total e gravado no momento do agendamento
-- RN03: duracao_total_minutos = soma dos servicos escolhidos
-- RN01/RN08: conflito de horario NAO e garantido so pelo banco;
--            valide dentro de uma TRANSACAO com SELECT ... FOR UPDATE
--            (RNF10) antes de inserir.
-- -----------------------------------------------------
CREATE TABLE agendamentos (
  id                     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  cliente_id             INT UNSIGNED NOT NULL,
  barbeiro_id            INT UNSIGNED NOT NULL,
  data_hora_inicio       DATETIME NOT NULL,
  data_hora_fim          DATETIME NOT NULL,
  duracao_total_minutos  SMALLINT UNSIGNED NOT NULL,
  preco_total            DECIMAL(10,2) NOT NULL,
  status                 ENUM('agendado','em_atendimento','concluido','nao_compareceu','cancelado')
                         NOT NULL DEFAULT 'agendado',
  iniciado_em            DATETIME NULL,   -- RN09: so conclui se foi iniciado
  concluido_em           DATETIME NULL,
  cancelado_em           DATETIME NULL,
  cancelado_por          INT UNSIGNED NULL,
  criado_em              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_agend_barbeiro_inicio (barbeiro_id, data_hora_inicio),
  KEY idx_agend_cliente_inicio  (cliente_id, data_hora_inicio),
  CONSTRAINT fk_agend_cliente
    FOREIGN KEY (cliente_id) REFERENCES usuarios (id),
  CONSTRAINT fk_agend_barbeiro
    FOREIGN KEY (barbeiro_id) REFERENCES barbeiros (id),
  CONSTRAINT fk_agend_cancelado_por
    FOREIGN KEY (cancelado_por) REFERENCES usuarios (id),
  CONSTRAINT ck_agend_periodo CHECK (data_hora_fim > data_hora_inicio)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- AGENDAMENTO_SERVICOS: servicos de cada agendamento (N:N)
-- Guarda preco e duracao "congelados" (RN10)
-- -----------------------------------------------------
CREATE TABLE agendamento_servicos (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  agendamento_id  INT UNSIGNED NOT NULL,
  servico_id      INT UNSIGNED NOT NULL,
  preco_cobrado   DECIMAL(10,2) NOT NULL,
  duracao_minutos SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_agserv_agendamento (agendamento_id),
  CONSTRAINT fk_agserv_agendamento
    FOREIGN KEY (agendamento_id) REFERENCES agendamentos (id) ON DELETE CASCADE,
  CONSTRAINT fk_agserv_servico
    FOREIGN KEY (servico_id) REFERENCES servicos (id)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- DADOS DE EXEMPLO (opcional - pode apagar)
-- O admin deve ser criado pela API, pois a senha precisa de hash bcrypt
-- -----------------------------------------------------
INSERT INTO servicos (nome, descricao, preco, duracao_minutos) VALUES
  ('Corte masculino', 'Corte na tesoura ou maquina', 45.00, 30),
  ('Barba',           'Barba com toalha quente',      35.00, 30),
  ('Corte + Barba',   'Combo completo',               75.00, 60);