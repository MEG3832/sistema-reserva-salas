#pragma once

#include <mysql/mysql.h>
#include <string>

class Database
{
    private:
        MYSQL* connection;
    public:
        Database();
        ~Database();

        bool conectar(
            const std::string& host,
            const std::string& user,
            const std::string& password,
            const std::string& database,
            unsigned int port = 3306
        );

        bool inserirReserva(
            const std::string& id_prof,
            const std::string& id_turma,
            const std::string& id_sala,
            const std::string& objetivo,
            const std::string& status,
            const std::string& data,        //AAAA-MM-DD
            const std::string& hora_ini,    //HH:MM | HH:MM:SS
            const std::string& hora_fim     //HH:MM | HH:MM:SS
        );

        bool conectado() const;
};