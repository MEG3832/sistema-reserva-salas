#include "services/DBManager.hpp"
#include <iostream>

DBManager::DBManager(
    const string& host,
    const string& user,
    const string& password,
    const string& database
) : host(host), user(user), password(password), database(database) {}

unique_ptr<sql::Connection> DBManager::getConnection() const {
    try {
        sql::mysql::MySQL_Driver* driver = sql::mysql::get_mysql_driver_instance(); //meu deus
        unique_ptr<sql::Connection> con(driver->connect(host, user, password));
        con->setSchema(database);
        return con;
    } catch (const sql::SQLException& e) {
        cerr<<"Falha ao conectar: "<<e.what()<<" (Codigo: "<<e.getErrorCode()<<")"<<endl;
        throw;
    }
}
