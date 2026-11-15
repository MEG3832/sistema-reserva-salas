#include "services/AuthManager.hpp"
#include <cppconn/prepared_statement.h>
#include <cppconn/resultset.h>
#include <memory>
#include <random>
#include <sstream>
#include <iomanip>

AuthManager::AuthManager(DBManager& dbManager) : db(dbManager) {}

string AuthManager::gerarToken() {
    random_device rd;
    mt19937_64 gen(rd());
    uniform_int_distribution<uint64_t> dis;

    stringstream ss;
    ss << hex << setfill('0') << setw(16) << dis(gen) << setw(16) << dis(gen);
    return ss.str();
}

string AuthManager::autenticar(const string& email, const string& senha) {
    auto con = db.getConnection();

    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT id, nome, email, tipo FROM usuario WHERE email = ? AND senha = ?"
    ));
    stmt->setString(1, email);
    stmt->setString(2, senha);

    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    if (!res->next()) return "";

    SessaoUsuario user{
        res->getString("id"),
        res->getString("nome"),
        res->getString("email"),
        res->getString("tipo")
    };

    string token = gerarToken();
    lock_guard<mutex> lock(mtx);
    sessoes[token] = user;

    return token;
}

string AuthManager::extrairCookie(const crow::request& req, const string& nomeCookie) {
    string cookieHeader = req.get_header_value("Cookie");
    if (cookieHeader.empty()) return "";

    string chave = nomeCookie + "=";
    size_t pos = cookieHeader.find(chave);
    if (pos == string::npos) return "";

    pos += chave.length();
    size_t fim = cookieHeader.find(';', pos);
    if (fim == string::npos) {
        return cookieHeader.substr(pos);
    }
    return cookieHeader.substr(pos, fim - pos);
}

optional<SessaoUsuario> AuthManager::obterSessao(const crow::request& req) {
    string token = extrairCookie(req, "session_token");
    if (token.empty()) return nullopt;

    lock_guard<mutex> lock(mtx);
    auto it = sessoes.find(token);
    if (it == sessoes.end()) return nullopt;

    return it->second;
}

void AuthManager::encerrarSessao(const crow::request& req) {
    string token = extrairCookie(req, "session_token");
    if (token.empty()) return;

    lock_guard<mutex> lock(mtx);
    sessoes.erase(token);
}
