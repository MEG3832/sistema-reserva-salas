#pragma once

#include <string>
#include <crow.h>

using namespace std;
using namespace crow;
using namespace json;

class Sala {
private:
    string id;
    string nome;
    int capacidade;

public:
    Sala() : id(""), nome(""), capacidade(0) {}

    Sala(const string& i, const string& n, int c)
        : id(i), nome(n), capacidade(c) {}

    string getId() const { return id; }
    string getNome() const { return nome; }
    int getCapacidade() const { return capacidade; }

    wvalue toJSON() const {
        wvalue json;
        json["id"] = id;
        json["nome"] = nome;
        json["capacidade"] = capacidade;
        return json;
    }
};
