create DATABASE if not EXISTS Reserva_Salas;
use reserva_salas;

create table usuario
    (
        ID              varchar(5),
        nome            varchar(60)not null, 
        email           varchar(60),
        senha           varchar(15), 
        perfil          varchar(10),     -- prof/adm
        primary key     (ID)
    );

create table professor                 -- um professor possui varias turmas
    (
        ID              varchar(5),    -- calcular melhor os tamanhos depois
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
        ID_prof         varchar(20),
        tamanho         numeric(3),
        primary key     (ID),
        foreign key     (ID_prof) references professor (ID)
            on delete set null
    );

create table sala
    (
        ID              varchar(5),
        capacidade      varchar(3),
        equipamentos    varchar(60), -- ?? como fazer ??
        primary key     (ID)
    );

create table reserva
    (
        ID              varchar(5),
        ID_prof         varchar(5),
        ID_turma        varchar(5),    -- id de turma ao inves de turma
        ID_sala         varchar(5),    -- ID sala ao inves de sala 
        objetivo        varchar(20),
        status          varchar(5),    -- res/liv  ou aprovado?
        data            numeric(8),     -- xx/xx/xxxx
        hora_ini        numeric(4),     -- xx:xx
        hora_fim        numeric(4),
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
