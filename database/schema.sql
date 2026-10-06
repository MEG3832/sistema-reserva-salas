create DATABASE if not EXISTS Reserva_Salas;
use Reserva_Salas;

create table usuario
    (
        ID              INT AUTO_INCREMENT,
        nome            varchar(60)not null, 
        email           varchar(60),
        senha           varchar(15), 
        perfil          varchar(10),     -- prof/adm
        primary key     (ID)
    );

create table professor                 -- um professor possui varias turmas
    (
        ID              INT AUTO_INCREMENT,    -- calcular melhor os tamanhos depois
        nome            varchar(60)not null,
        email           varchar(60),
        turno           varchar(10),    -- man/tar/int
        primary key     (ID)
    );

create table turma
    (
        ID              varchar(5),
        turno           varchar(10),
        serie           varchar(1),
        ID_prof         INT,
        tamanho         numeric(3),
        primary key     (ID),
        foreign key     (ID_prof) references professor (ID)
            on delete set null
    );

create table sala
    (
        ID              varchar(5),
        capacidade      varchar(3),
        equipamentos    varchar(255),
        primary key     (ID)
    );

create table reserva
    (
        ID              INT AUTO_INCREMENT,
        ID_prof         INT,
        ID_turma        varchar(5),    -- id de turma ao inves de turma
        ID_sala         varchar(5),    -- ID sala ao inves de sala 
        objetivo        varchar(255),
        status          varchar(5),    -- res/liv  ou aprovado?
        data            DATE,     -- xx/xx/xxxx
        hora_ini        TIME,     -- xx:xx
        hora_fim        TIME,
        primary key     (ID),
        foreign key     (ID_prof)   references professor    (ID)
            on delete set null,
        foreign key     (ID_turma)  references turma        (ID)
            on delete set null,
        foreign key     (ID_sala)   references sala         (ID)
            on delete set null
    );

-- Professores: ID, nome, turma, email, turno 
-- Reservas: ID, ID_professor, data, hora_ini, hora_fim, turma, sala, objetivo, status
-- Usuários: ID, nome, email, senha, perfil
-- Salas:  ID, capacidade, equipamentos
-- Turmas: ID, tamanho, turno, serie, ID_professor