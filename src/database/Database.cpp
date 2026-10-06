#include "database/Database.hpp"

#include <iostream>
#include <cstring>

Database::Database() : connection(nullptr) { }

Database::~Database()
{
    if (connection != nullptr)
    {
        mysql_close(connection);
    }
}

bool Database::conectar(const std::string& host, const std::string& user, const std::string& password, const std::string& database, unsigned int port)
{
    if (connection != nullptr)
    {
        mysql_close(connection);
        connection = nullptr;
    }

    connection = mysql_init(nullptr);

    if (connection == nullptr)
    {
        std::cerr << "Erro ao inicializar MariaDB.\n";
        return false;
    }

    if (mysql_real_connect(
            connection,
            host.c_str(),
            user.c_str(),
            password.c_str(),
            database.c_str(),
            port,
            nullptr,
            0
        ) == nullptr)
    {
        std::cerr << "Erro ao conectar ao MariaDB: "
                  << mysql_error(connection)
                  << "\n";

        mysql_close(connection);
        connection = nullptr;

        return false;
    }

    std::cout << "Conectado ao MariaDB.\n";

    return true;
}

bool Database::conectado() const
{
    return connection != nullptr;
}

bool Database::inserirReserva(
    const std::string& id_prof,
    const std::string& id_turma,
    const std::string& id_sala,
    const std::string& objetivo,
    const std::string& status,
    const std::string& data,
    const std::string& hora_ini,
    const std::string& hora_fim)
{
    if (!conectado())
    {
        std::cerr << "BD nao conectado.\n";
        return false;
    }

    const char* sql =
        "INSERT INTO reserva "
        "(ID_prof, ID_turma, ID_sala, objetivo, status, data, hora_ini, hora_fim) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

    MYSQL_STMT* statement = mysql_stmt_init(connection);

    if (statement == nullptr)
    {
        std::cerr << "Erro ao criar o Statement.\n";
        return false;
    }

    if (mysql_stmt_prepare(statement, sql, static_cast<unsigned long>(std::strlen(sql))) != 0)
    {
        std::cerr << "Erro ao preparar INSERT: "
                  << mysql_stmt_error(statement)
                  << "\n";

        mysql_stmt_close(statement);
        return false;
    }

    constexpr int N = 8;

    const std::string* values[N] = {
        &id_prof, &id_turma, &id_sala, &objetivo,
        &status, &data, &hora_ini, &hora_fim
    };

    MYSQL_BIND bind[N]{};
    unsigned long lengths[N];

    for (int i = 0; i < N; i++)
    {
        lengths[i] = static_cast<unsigned long>(values[i]->size());

        bind[i].buffer_type   = MYSQL_TYPE_STRING;
        bind[i].buffer        = const_cast<char*>(values[i]->c_str());
        bind[i].buffer_length = lengths[i];
        bind[i].length        = &lengths[i];
    }

    if (mysql_stmt_bind_param(statement, bind) != 0)
    {
        std::cerr << "Erro ao associar parametros: "
                  << mysql_stmt_error(statement)
                  << "\n";

        mysql_stmt_close(statement);
        return false;
    }

    if (mysql_stmt_execute(statement) != 0)
    {
        std::cerr << "Erro ao executar INSERT: "
                  << mysql_stmt_error(statement)
                  << "\n";

        mysql_stmt_close(statement);
        return false;
    }

    mysql_stmt_close(statement);

    return true;
}