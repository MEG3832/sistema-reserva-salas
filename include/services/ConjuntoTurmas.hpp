#pragma once

#include "models/Turma.hpp"
#include "services/DBManager.hpp"
#include <vector>
#include <string>

class ConjuntoTurmas {
private:
    DBManager& db;

public:
    explicit ConjuntoTurmas(DBManager& dbManager);

    vector<Turma> listar() const;
    bool adicionar(const Turma& turma);
    bool atualizar(const Turma& turma);
    bool remover(const string& id);
    bool existe(const string& id) const;
    bool salaExiste(const string& idSala) const;
    string resolverIdSala(const string& idOuNome) const;
    bool estaEmUso(const string& id) const;
};
