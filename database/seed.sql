USE Reserva_Salas;

-- Limpa tudo e reinicia os AUTO_INCREMENT (TRUNCATE precisa das FKs desligadas)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE reserva;
TRUNCATE TABLE turma;
TRUNCATE TABLE sala;
TRUNCATE TABLE professor;
TRUNCATE TABLE usuario;
SET FOREIGN_KEY_CHECKS = 1;

-- usuario, professor e reserva: ID gerado pelo banco (nao informar)
-- turma e sala: ID informado manualmente (varchar), ex.: '4mA' e '301'

INSERT INTO usuario (nome, email, senha, perfil) VALUES
    ('suporte', 'suporte@ti.com', 'otagradubmar', 'adm'),
    ('prof1',   'prof@1.com',     '1prof',        'prof');

INSERT INTO professor (nome, email, turno)
    VALUES ('prof1', 'prof@1.com', 'int');
SET @id_prof = LAST_INSERT_ID();

INSERT INTO turma (ID, turno, serie, ID_prof, tamanho)
    VALUES ('4mA', 'man', '4', @id_prof, 30);

INSERT INTO sala (ID, capacidade, equipamentos)
    VALUES ('301', '30', '???');

INSERT INTO reserva (ID_prof, ID_turma, ID_sala, objetivo, status, data, hora_ini, hora_fim)
    VALUES (@id_prof, '4mA', '301', 'filme', 'res', '2026-09-30', '10:00:00', '12:00:00');

-- Modelos para novos registros:
-- INSERT INTO usuario   (nome, email, senha, perfil)           VALUES ('nome','email','senha','prof');
-- INSERT INTO professor (nome, email, turno)                   VALUES ('nome','email','man');
-- INSERT INTO turma     (ID, turno, serie, ID_prof, tamanho)   VALUES ('4mB','tar','4',1,30);
-- INSERT INTO sala      (ID, capacidade, equipamentos)         VALUES ('302','25','projetor');
-- INSERT INTO reserva   (ID_prof, ID_turma, ID_sala, objetivo, status, data, hora_ini, hora_fim)
--     VALUES (1, '4mA', '301', 'aula', 'res', 'AAAA-MM-DD', 'HH:MM:SS', 'HH:MM:SS');