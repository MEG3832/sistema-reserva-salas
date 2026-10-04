#pragma once

#include "models/Reserva.hpp"
#include <vector>

using namespace std;

class ConjuntoReservas{
    private:
        vector<Reserva> Reservas;
    public:
        ConjuntoReservas();

        void add(const Reserva &r);
        vector<Reserva> listar() const;

};


