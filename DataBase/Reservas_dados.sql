USE reserva_salas;

INSERT IGNORE INTO usuario (nome, email, senha, tipo) VALUES
('Administrador', 'admin@escola.com', 'admin123', 'admin'),
('Professor Teste', 'prof@escola.com', '123456', 'comum');

INSERT IGNORE INTO professor (ID, nome, email, turno)
VALUES ('pi1', 'Professor 1', 'prof@1.com', 'int');

INSERT IGNORE INTO sala (ID, nome, capacidade)
VALUES ('301', 'Sala 301', 30);

INSERT IGNORE INTO turma (ID, nome, turno, serie, ID_prof, ID_sala, tamanho)
VALUES ('4mA', '4º Ano A', 'man', '4', 'pi1', '301', 30);
