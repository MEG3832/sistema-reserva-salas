#include <crow.h>

using namespace std;
using namespace crow;
using namespace json;


void fazcoisas(SimpleApp &app){
    
    /*
    Seguinte, quando temos CROW_ROUTE, assuma que ele é uma "funcão"(vou chamar de funcaoCROW daq pra frente),
    ou seja, pega o pedido do site, carrega, deleta, ou faz alguma coisa, e então retorna.
   
      O " ([](){ " no comeco das funcoesCROW é uma funcao lambda que usamos em programacao competitiva, 
      meio q uma funcao embutida dentro da outra funcao, entao fica mais fácil de declarar e usar as coisas.
    dentro de [] temos os parametros da funcao de fora, pra conseguir usar eles
    dentro de () temos os parametros que a chamada da funcao vai passar pra ela
        é isso.

      wvalue é basicamente writevalue, uma "estrutura de dado" que vai settar
      o valor em uma chave com oq vc quiser, parece o map do c++!!!

        ex: resposta["message"] = "API deu boa", ele vai criar isso de uma forma
        que fique de acordo com as regras do json e entao vai devolver tudo no formato json.
    */


    CROW_ROUTE(app,"/")([](const request&, response& res){
        //meio desnecessário verificar sendo que o index é um arquivo html estático, mas ok...
        
        if(filesystem::exists("index.html"))          //se o arquivo index existe, pega seus valores 
            res.set_static_file_info("index.html");
        else{                                         //senao deu ruim né, durrr
            res.code = 404;
            res.set_header("Content-Type","text/html; charset=utf-8");   //setta que vai devolver um valor configurado em html
            res.write("<h1>Deu merda,n encontrou arquivo estatico</h1>");  //auto explicativo
        }

        res.end();
    });

    CROW_ROUTE(app,"/api/hello")([](){           //isso é só um teste
        wvalue resposta;                         //json que mencionei anteriormente
        resposta["message"]="API deu boa";       //settei valor
        return resposta;
    });



    app.port(18080).multithreaded().run(); //o crow roda normalmente na porta 18080, settei que é multithread e dale
}




int main(){
    SimpleApp app;   //aq eu crio a API

    fazcoisas(app);

    return 0;
}
