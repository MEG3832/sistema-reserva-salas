#pragma once

#include "crow.h"
#include "services/ConjuntoReservas.hpp"
#include "services/AuthManager.hpp"


using namespace crow;

class FEconnection {
private:
    ConjuntoReservas &reservas;
    AuthManager &auth;

public:
    FEconnection(ConjuntoReservas& r, AuthManager& a);
    void fazcoisas(SimpleApp &app);
};
