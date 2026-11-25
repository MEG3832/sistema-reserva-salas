#pragma once

#include "crow.h"
#include "services/ConjuntoReservas.hpp"
#include "services/AuthManager.hpp"
#include "services/ConjuntoTurmas.hpp"
#include "services/ConjuntoSalas.hpp"
#include "services/ConjuntoUsuarios.hpp"


using namespace crow;

class FEconnection {
private:
    ConjuntoReservas &reservas;
    ConjuntoTurmas &turmas;
    ConjuntoSalas &salas;
    ConjuntoUsuarios &usuarios;
    AuthManager &auth;

public:
    FEconnection(ConjuntoReservas& r, ConjuntoTurmas& t, ConjuntoSalas& s, ConjuntoUsuarios& u, AuthManager& a);
    void fazcoisas(SimpleApp &app);
};
