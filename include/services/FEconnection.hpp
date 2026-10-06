#pragma once

#include "crow.h"
#include "services/ConjuntoReservas.hpp"

using namespace crow;

class FEconnection {
private:
    ConjuntoReservas &reservas;

public:
    FEconnection(ConjuntoReservas& r);

    void fazcoisas(SimpleApp &app);
};
