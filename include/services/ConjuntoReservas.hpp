#pragma once

#include "models/Reserva.hpp"
#include "services/DBManager.hpp"
#include <vector>
#include <string>

using namespace std;

class ConjuntoReservas {
private:
    DBManager& db;

public:
    ConjuntoReservas(DBManager& dbManager);

    bool add(const Reserva &r);
    vector<Reserva> listar() const;
    bool atualizar(const Reserva &r);
    bool remover(const string &id);
    string obterUsuarioIdReserva(const string& id);
};


