#include <crow.h>

#include "services/ConjuntoReservas.hpp"
#include "services/FEconnection.hpp"
#include "services/DBManager.hpp"
#include "services/AuthManager.hpp"
#include "services/ConjuntoTurmas.hpp"
#include "services/ConjuntoSalas.hpp"
#include "services/ConjuntoUsuarios.hpp"


using namespace std;
using namespace crow;
using namespace json;

int main(){
    DBManager db("tcp://127.0.0.1:3306", "root", "1234", "reserva_salas");

    try{
        auto con=db.getConnection();
        cout<<"Conexao com MySQL estabelecida com sucesso!"<<endl;
    }catch(...){
        cerr<<"Encerrando: nao foi possivel conectar ao banco de dados."<<endl;
        return 1;
    }
    SimpleApp app;  
    ConjuntoReservas r(db);
    ConjuntoTurmas turmas(db);
    ConjuntoSalas salas(db);
    ConjuntoUsuarios usuarios(db);
    AuthManager auth(db);

    FEconnection conexao(r, turmas, salas, usuarios, auth);
    conexao.fazcoisas(app);

    app.port(18080).multithreaded().run();

    return 0;
}
