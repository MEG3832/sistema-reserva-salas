use reserva_salas;
delete from usuario;
delete from professor;
delete from turma;
delete from sala;
delete from reserva;

insert into usuario values('00000','suporte','suporte@ti.com','otagradubmar','adm');
insert into usuario values('00001','prof1','prof@1.com','1prof','prof');
insert into professor values('pi1','prof1','prof@1.com','int');
insert into turma values('4mA','man','4','pi1','30');
insert into sala values('301','30','???');
insert into reserva values('00001','pi1','4mA','301','filme','res','30092026','1000','1200');

-- insert into usuario values('ID','nome','email','senha','perfil');
-- insert into professor values('ID','nome','email','turno');
-- insert into turma values('ID','turno','serie','ID_prof','tamanho');
-- insert into sala values('ID','tamanho','equipamentos');
-- insert into reserva values('ID','ID_prof','ID_turma','ID_sala','objetivo','status','data','hora_ini','hora_fim');
