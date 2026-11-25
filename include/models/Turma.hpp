#pragma once

#include <string>
#include <crow.h>

using namespace std;
using namespace crow;
using namespace json;

class Turma {
private:
    string id;
    string nome;
    string turno;
    string idSala;
    string nomeSala;

public:
    Turma() : id(""), nome(""), turno(""), idSala(""), nomeSala("") {}

    Turma(const string& i, const string& n, const string& t, const string& s)
        : id(i), nome(n), turno(t), idSala(s), nomeSala("") {}

    Turma(const string& i, const string& n, const string& t, const string& s, const string& ns)
        : id(i), nome(n), turno(t), idSala(s), nomeSala(ns) {}

    string getId() const { return id; }
    string getNome() const { return nome; }
    string getTurno() const { return turno; }
    string getIdSala() const { return idSala; }
    string getNomeSala() const { return nomeSala; }

    wvalue toJSON() const {
        wvalue json;
        json["id"] = id;
        json["turma"] = nome;
        json["turno"] = turno;
        json["sala"] = idSala;
        json["salaNome"] = nomeSala;
        return json;
    }
};
