#include <crow.h>

using namespace std;
using namespace crow;
using namespace json;


void fazcoisas(SimpleApp &app){
    
    CROW_ROUTE(app,"/")([](const request&, response& res){

        if(filesystem::exists("index.html")) res.set_static_file_info("index.html");
        else{
            res.code = 404;
            res.set_header("Content-Type","text/html; charset=utf-8");
            res.write("<h1>Deu merda,n encontrou arquivo estatico</h1>");
        }

        res.end();
    });

    CROW_ROUTE(app,"/api/hello")([](){
        wvalue resposta;
        resposta["message"]="API deu boa";
        return resposta;
    });



    app.port(18080).multithreaded().run();
}




int main(){
    SimpleApp app;

    fazcoisas(app);

    return 0;
}
