CREATE DATABASE IF NOT EXISTS reserva_salas;
USE reserva_salas;

DROP TABLE IF EXISTS reserva;
DROP TABLE IF EXISTS turma;
DROP TABLE IF EXISTS sala;
DROP TABLE IF EXISTS professor;
DROP TABLE IF EXISTS usuario;

CREATE TABLE usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('admin', 'comum') NOT NULL DEFAULT 'comum'
);

CREATE TABLE professor (
    ID VARCHAR(5) PRIMARY KEY,
    nome VARCHAR(60) NOT NULL,
    email VARCHAR(60),
    turno VARCHAR(10)
);

CREATE TABLE sala (
    ID VARCHAR(5) PRIMARY KEY,
    nome VARCHAR(60) NOT NULL,
    capacidade INT NOT NULL
);

CREATE TABLE turma (
    ID VARCHAR(20) PRIMARY KEY,
    nome VARCHAR(60) NOT NULL,
    turno VARCHAR(10),
    serie VARCHAR(10),
    ID_prof VARCHAR(5),
    ID_sala VARCHAR(5),
    tamanho INT,
    FOREIGN KEY (ID_prof) REFERENCES professor(ID) ON DELETE SET NULL,
    FOREIGN KEY (ID_sala) REFERENCES sala(ID) ON DELETE SET NULL
);

CREATE TABLE reserva (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    nome VARCHAR(100) NOT NULL,
    turma VARCHAR(20) NOT NULL,
    data VARCHAR(15) NOT NULL,
    hora_ini VARCHAR(10) NOT NULL,
    hora_fim VARCHAR(10) NOT NULL,
    objetivo TEXT,
    FOREIGN KEY (user_id) REFERENCES usuario(id) ON DELETE SET NULL
);
