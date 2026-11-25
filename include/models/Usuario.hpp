#pragma once

#include <string>
#include <crow.h>

using namespace std;
using namespace crow;
using namespace json;

class Usuario {
private:
    string id;
    string nome;
    string email;
    string tipo;

public:
    Usuario() : id(""), nome(""), email(""), tipo("comum") {}

    Usuario(const string& i, const string& n, const string& e, const string& t)
        : id(i), nome(n), email(e), tipo(t) {}

    string getId() const { return id; }
    string getNome() const { return nome; }
    string getEmail() const { return email; }
    string getTipo() const { return tipo; }

    wvalue toJSON() const {
        wvalue json;
        json["id"] = id;
        json["nome"] = nome;
        json["email"] = email;
        json["tipo"] = tipo;
        json["password"] = "";
        return json;
    }
};
