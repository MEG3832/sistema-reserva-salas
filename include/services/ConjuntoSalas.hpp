#pragma once

#include "models/Sala.hpp"
#include "services/DBManager.hpp"
#include <vector>
#include <string>

class ConjuntoSalas {
private:
    DBManager& db;

public:
    explicit ConjuntoSalas(DBManager& dbManager);

    vector<Sala> listar() const;
    bool adicionar(const Sala& sala);
    bool atualizar(const Sala& sala);
    bool remover(const string& id);
    bool existe(const string& id) const;
    bool estaEmUso(const string& id) const;
};
