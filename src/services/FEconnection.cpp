#include "services/FEconnection.hpp"
#include <cppconn/exception.h>
#include <filesystem>
#include <vector>

using namespace crow;
using namespace std;


FEconnection::FEconnection(ConjuntoReservas& r) : reservas(r) {}

    void FEconnection::fazcoisas(SimpleApp &app){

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

    // Adicionei um path aleatório para o login só para que eu conseguisse fazer o frontend

    CROW_ROUTE(app, "/login")([this](const request&, response& res){
        string filepath = "static/login.html";
        if(filesystem::exists(filepath))
            res.set_static_file_info(filepath);
        else {
            res.code = 404;
            res.write("<h1>login.html nao encontrado</h1>");
        }
        res.end();
    });

    CROW_ROUTE(app,"/")([this](const request&, response& res){
    //meio desnecessário verificar sendo que o index é um arquivo html estático, mas ok...

        if(filesystem::exists("static/index.html"))          //se o arquivo index existe, pega seus valores
            res.set_static_file_info("static/index.html");
        else{                                         //senao deu ruim né, durrr
            res.code = 404;
            res.set_header("Content-Type","text/html; charset=utf-8");   //setta que vai devolver um valor configurado em html
            res.write("<h1>Deu merda,n encontrou arquivo estatico</h1>");  //auto explicativo
        }

        res.end();
    });

    // Adicionei os dois blocos abaixo porque o js e o css não estavam sendo encontrados


    CROW_ROUTE(app, "/css/<string>")([this](string filename){
        string filepath = "static/css/" + filename;
        if(filesystem::exists(filepath)) {
            response res;
            res.set_static_file_info(filepath);
            res.set_header("Content-Type", "text/css");
            return res;
        }
        return response(404);
    });


    CROW_ROUTE(app, "/js/<string>")([this](string filename){
        string filepath = "static/js/" + filename;
        if(filesystem::exists(filepath)) {
            response res;
            res.set_static_file_info(filepath);
            res.set_header("Content-Type", "application/javascript");
            return res;
        }
        return response(404);
    });

    CROW_ROUTE(app,"/").methods(HTTPMethod::POST)([this](const request & r){
        rvalue json = load(r.body);
        if(!json) return response(400, "JSON invalido");

        string id = (json.has("id") && json["id"].t() == crow::json::type::String) ? string(json["id"].s()) : "";
        string nome = json["nome"].s();
        string turma = json["turma"].s();
        string data = json["data"].s();
        string hrInicio = json["hrInicio"].s();
        string hrFim = json["hrFim"].s();
        string objetivo = json["obj"].s();

        Reserva res(id,nome,turma,data,hrInicio,hrFim,objetivo);
        try {
            if(id.empty())
            {   if(!reservas.add(res)) return response(409, "Ja existe uma reserva nesse horario.");}
            else
                if(!reservas.atualizar(res)){ return response(409, "Conflito de horario ou reserva nao encontrada.");}
            return response(200);
        } catch (const sql::SQLException& e) {
            return response(500, e.what());
        }
    });

    CROW_ROUTE(app, "/delete").methods(HTTPMethod::POST)([this](const request& r) {
        rvalue json = load(r.body);
        if (!json || !json.has("id")) return response(400, "ID nao informado");

        string id = json["id"].s();

        try {
            if (reservas.remover(id)) return response(200);
            return response(404, "Reserva nao encontrada");
        } catch (const sql::SQLException& e) {
            return response(500, e.what());
        }
    });

    // Adicionei essa rota para a página de Turmas
    CROW_ROUTE(app, "/turmas")([](){
        // Aqui ele lê o ficheiro HTML de turmas e o devolve como resposta
        crow::response res;
        res.code = 200;
        res.set_header("Content-Type", "text/html; charset=utf-8");
        
        std::ifstream file("static/turmas.html");
        if (file) {
            std::string str((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
            res.body = str;
        } else {
            res.code = 404;
            res.body = "<h1>Página de Turmas não encontrada</h1>";
        }
        return res;
    });

    // Adicionei essa rota para a página de Usuários
    CROW_ROUTE(app, "/usuarios")([](){
        crow::response res;
        res.code = 200;
        res.set_header("Content-Type", "text/html; charset=utf-8");
        
        std::ifstream file("static/usuarios.html");
        if (file) {
            std::string str((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
            res.body = str;
        } else {
            res.code = 404;
            res.body = "<h1>Página de Usuários não encontrada</h1>";
        }
        return res;
    });

    CROW_ROUTE(app,"/api/reservas")([this](){
        wvalue lista;
        vector<Reserva>v=reservas.listar();
        for(int i=0;i<(int)v.size();i++) lista[i]=v[i].toJSON();
        return lista;
    });
}
