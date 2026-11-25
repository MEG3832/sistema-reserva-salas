create DATABASE if not EXISTS reserva_salas;
use reserva_salas;

DROP TABLE IF EXISTS reserva;
DROP TABLE IF EXISTS sala;
DROP TABLE IF EXISTS turma;
DROP TABLE IF EXISTS professor;
DROP TABLE IF EXISTS usuario;

CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('admin', 'comum') NOT NULL DEFAULT 'comum'
);


create table if not exists professor                 -- um professor possui varias turmas
    (
        ID              varchar(5),    -- calcular melhor os tamanhos depois
        nome            varchar(60)not null,
        email           varchar(60),
        turno           varchar(10),    -- man/tar/int
        primary key     (ID)
    );

create table if not exists turma
    (
        ID              varchar(5),
	nome		varchar(10),
        turno           varchar(10),
        sala		varchar(10),
        primary key     (ID)
    );

create table if not exists sala
    (
        ID              varchar(5),
        capacidade      varchar(3),
        primary key     (ID)
    );

CREATE TABLE IF NOT EXISTS reserva (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    nome VARCHAR(100) NOT NULL,
    turma VARCHAR(20) NOT NULL,
    data VARCHAR(15) NOT NULL,
    hora_ini VARCHAR(10) NOT NULL,
    hora_fim VARCHAR(10) NOT NULL,
    objetivo TEXT
);

INSERT IGNORE INTO usuario (nome, email, senha, tipo) VALUES
('Administrador', 'admin@escola.com', 'admin123', 'admin'),
('Professor Teste', 'prof@escola.com', '123456', 'comum');
