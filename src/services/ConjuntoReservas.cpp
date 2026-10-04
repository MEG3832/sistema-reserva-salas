#include"services/ConjuntoReservas.hpp"

ConjuntoReservas::ConjuntoReservas(){}

void ConjuntoReservas::add(const Reserva& r) {Reservas.push_back(r);}

std::vector<Reserva> ConjuntoReservas::listar() const {return Reservas;}
