#pragma once

#include "models/Usuario.hpp"
#include "services/DBManager.hpp"
#include <vector>
#include <string>

class ConjuntoUsuarios {
private:
    DBManager& db;

public:
    explicit ConjuntoUsuarios(DBManager& dbManager);

    vector<Usuario> listar() const;
    bool adicionar(const Usuario& usuario, const string& senha);
    bool atualizar(const Usuario& usuario, const string& senha);
    bool remover(const string& id);
    bool existe(const string& id) const;
};
