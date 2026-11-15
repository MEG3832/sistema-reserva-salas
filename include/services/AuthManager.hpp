#pragma once

#include "services/DBManager.hpp"
#include <crow.h>
#include <string>
#include <unordered_map>
#include <mutex>
#include <optional>

using namespace std;

struct SessaoUsuario {
    string id;
    string nome;
    string email;
    string tipo; // "admin" ou "comum"
};

class AuthManager {
private:
    DBManager& db;
    unordered_map<string, SessaoUsuario> sessoes;
    mutex mtx;

    string gerarToken();

public:
    AuthManager(DBManager& dbManager);

    string autenticar(const string& email, const string& senha);
    optional<SessaoUsuario> obterSessao(const crow::request& req);
    void encerrarSessao(const crow::request& req);
    static string extrairCookie(const crow::request& req, const string& nomeCookie);
};
