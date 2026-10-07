#include <crow.h>

#include "services/ConjuntoReservas.hpp"
#include "services/FEconnection.hpp"

using namespace std;
using namespace crow;
using namespace json;

int main(){
    SimpleApp app;   //aq eu crio a API
    ConjuntoReservas r;

    FEconnection conexao(r);
    conexao.fazcoisas(app);

    app.port(18080).multithreaded().run();

    return 0;
}
