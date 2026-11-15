#pragma once

#include <memory>
#include <string>
#include <mysql_driver.h>
#include <mysql_connection.h>
#include <cppconn/exception.h>

using namespace std;

class DBManager {
private:
    string host;
    string user;
    string password;
    string database;

public:
    DBManager(
        const string& host = "tcp://127.0.0.1:3306", //protocolo e porta
        const string& user = "root",
        const string& password = "",
        const string& database = "reserva_salas"
    );

    unique_ptr<sql::Connection> getConnection() const;
};
