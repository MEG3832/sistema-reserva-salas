#include "services/FEconnection.hpp"
#include <cppconn/exception.h>
#include <filesystem>
#include <vector>

using namespace crow;
using namespace std;


FEconnection::FEconnection(
    ConjuntoReservas& r,
    ConjuntoTurmas& t,
    ConjuntoSalas& s,
    ConjuntoUsuarios& u,
    AuthManager& a
) : reservas(r), turmas(t), salas(s), usuarios(u), auth(a) {}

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
    


    // GET /login encerra a sessao atual (usado ao clicar em Log Out) e exibe login.html
    CROW_ROUTE(app, "/login")([this](const request& req, response& res){
        auth.encerrarSessao(req);
        res.add_header("Set-Cookie", "session_token=; Path=/; Max-Age=0; HttpOnly");

        string filepath = "static/login.html";
        if(filesystem::exists(filepath))
            res.set_static_file_info(filepath);
        else {
            res.code = 404;
            res.write("<h1>login.html nao encontrado</h1>");
        }
        res.end();
    });

    // POST /api/login chamado pelo Login.js
    CROW_ROUTE(app, "/api/login").methods(HTTPMethod::POST)([this](const request& req) {
        rvalue json = load(req.body);
        if (!json) return response(400, "JSON invalido");

        string email = json["email"].s();
        string password = json["password"].s();
        bool remember = json.has("remember") && json["remember"].t() == crow::json::type::True;

        try {
            string token = auth.autenticar(email, password);
            if (token.empty()) {
                return response(401, "E-mail ou senha incorretos.");
            }

            wvalue body;
            body["redirectUrl"] = "/";

            response res(200, body);
            string cookie = "session_token=" + token + "; Path=/; HttpOnly; SameSite=Lax";
            if (remember) {
                cookie += "; Max-Age=2592000"; // 30 dias
            }
            res.add_header("Set-Cookie", cookie);
            return res;
        } catch (const sql::SQLException& e) {
            return response(500, e.what());
        }
    });

    // GET /api/me informa ao frontend quem esta logado
    CROW_ROUTE(app, "/api/me")([this](const request& req) {
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);

        wvalue body;
        body["id"] = sessao->id;
        body["nome"] = sessao->nome;
        body["email"] = sessao->email;
        body["tipo"] = sessao->tipo;
        return response(200, body);
    });

    // GET / exige estar logado; caso contrario redireciona para /login
    CROW_ROUTE(app, "/")([this](const request& req, response& res){
        if (!auth.obterSessao(req)) {
            res.code = 302;
            res.add_header("Location", "/login");
            res.end();
            return;
        }

        if(filesystem::exists("static/index.html"))
            res.set_static_file_info("static/index.html");
        else{
            res.code = 404;
            res.set_header("Content-Type","text/html; charset=utf-8");
            res.write("<h1>Nao encontrou arquivo estatico</h1>");
        }
        res.end();
    });

    // POST / e POST /delete exigem estar logado
    CROW_ROUTE(app, "/").methods(HTTPMethod::POST)([this](const request& r){
        auto sessao = auth.obterSessao(r);
        if (!sessao) return response(401, "Nao autenticado");

        rvalue json = load(r.body);
        if(!json) return response(400, "JSON invalido");

        string id = (json.has("id") && json["id"].t() == crow::json::type::String)
                        ? string(json["id"].s())
                        : "";
        string nome = json["nome"].s();
        string turma = json["turma"].s();
        string data = json["data"].s();
        string hrInicio = json["hrInicio"].s();
        string hrFim = json["hrFim"].s();
        string objetivo = json["obj"].s();

        try {
            if (id.empty()) {
                Reserva res("", sessao->id,nome, turma, data, hrInicio, hrFim, objetivo);
                if (!reservas.add(res))
                    return response(409, "Ja existe uma reserva nesse horario.");
            } else {
                string donoId = reservas.obterUsuarioIdReserva(id);
                if (sessao->tipo != "admin" && donoId != sessao->id)
                    return response(403, "Voce nao tem permissao para alterar esta reserva.");

                Reserva res(id, donoId,nome, turma, data, hrInicio, hrFim, objetivo);
                if (!reservas.atualizar(res))
                    return response(409, "Conflito de horario ou reserva nao encontrada.");
            }
            return response(200);
        } catch (const sql::SQLException& e) {
            return response(500, e.what());
        }
    });

    CROW_ROUTE(app, "/delete").methods(HTTPMethod::POST)([this](const request& r) {
        auto sessao = auth.obterSessao(r);
        if (!sessao) return response(401, "Nao autenticado");

        rvalue json = load(r.body);
        if (!json || !json.has("id")) return response(400, "ID nao informado");

        string id = json["id"].s();

        try {
            string donoId = reservas.obterUsuarioIdReserva(id);
            if (sessao->tipo != "admin" && donoId != sessao->id)
                return response(403, "Voce nao tem permissao para excluir esta reserva.");

            if (reservas.remover(id)) return response(200);
            return response(404, "Reserva nao encontrada");
        } catch (const sql::SQLException& e) {
            return response(500, e.what());
        }
    });
    // GET /turmas exige login + perfil admin
    CROW_ROUTE(app, "/turmas")([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) {
            response res(302);
            res.add_header("Location", "/login");
            return res;
        }
        if (sessao->tipo != "admin") {
            response res(302);
            res.add_header("Location", "/");
            return res;
        }

        crow::response res;
        res.code = 200;
        res.set_header("Content-Type", "text/html; charset=utf-8");

        ifstream file("static/turmas.html");
        if (file) {
            string str((istreambuf_iterator<char>(file)), istreambuf_iterator<char>());
            res.body = str;
        } else {
            res.code = 404;
            res.body = "<h1>Página de Turmas não encontrada</h1>";
        }
        return res;
    });

    // GET /usuarios exige login + perfil admin
    CROW_ROUTE(app, "/usuarios")([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) {
            response res(302);
            res.add_header("Location", "/login");
            return res;
        }
        if (sessao->tipo != "admin") {
            response res(302);
            res.add_header("Location", "/");
            return res;
        }

        crow::response res;
        res.code = 200;
        res.set_header("Content-Type", "text/html; charset=utf-8");

        ifstream file("static/usuarios.html");
        if (file) {
            string str((istreambuf_iterator<char>(file)), istreambuf_iterator<char>());
            res.body = str;
        } else {
            res.code = 404;
            res.body = "<h1>Página de Usuários não encontrada</h1>";
        }
        return res;
    });

    CROW_ROUTE(app, "/api/reservas")([this](const request& req){
        if (!auth.obterSessao(req)) return response(401);

        wvalue lista;
        vector<Reserva> v = reservas.listar();
        for(int i = 0; i < (int)v.size(); i++) lista[i] = v[i].toJSON();
        return response(200, lista);
    });

    CROW_ROUTE(app, "/api/turmas")([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        wvalue lista;
        vector<Turma> v = turmas.listar();
        for (int i = 0; i < (int)v.size(); i++) lista[i] = v[i].toJSON();
        return response(200, lista);
    });

    CROW_ROUTE(app, "/api/turmas").methods(HTTPMethod::POST)([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        rvalue json = load(req.body);
        if (!json) return response(400, "JSON invalido");
        if (!json.has("turma") || !json.has("turno"))
            return response(400, "Nome e turno sao obrigatorios");

        string id = (json.has("id") && json["id"].t() == crow::json::type::String)
                        ? string(json["id"].s()) : "";
        string nome = json["turma"].s();
        string turno = json["turno"].s();
        string salaInformada = (json.has("sala") && json["sala"].t() == crow::json::type::String)
                        ? string(json["sala"].s()) : "";

        if (nome.empty() || turno.empty())
            return response(400, "Nome e turno sao obrigatorios");
        if (salaInformada.empty())
            return response(400, "Sala obrigatoria");

        try {
            string idSala = turmas.resolverIdSala(salaInformada);
            if (idSala.empty())
                return response(404, "Sala nao encontrada");

            Turma turma(id, nome, turno, idSala);
            bool ok = id.empty() ? turmas.adicionar(turma) : turmas.atualizar(turma);
            if (!ok) return response(id.empty() ? 500 : 404, "Nao foi possivel salvar a turma");
            return response(200);
        } catch (const sql::SQLException& e) {
            return response(409, e.what());
        }
    });

    CROW_ROUTE(app, "/api/turmas-delete").methods(HTTPMethod::POST)([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        rvalue json = load(req.body);
        if (!json || !json.has("id")) return response(400, "ID nao informado");

        try {
            string id = json["id"].s();
            if (!turmas.existe(id)) return response(404, "Turma nao encontrada");
            if (turmas.estaEmUso(id))
                return response(409, "Nao e possivel excluir: turma usada em reservas");
            if (turmas.remover(id)) return response(200);
            return response(500, "Nao foi possivel excluir a turma");
        } catch (const sql::SQLException& e) {
            return response(409, e.what());
        }
    });

    CROW_ROUTE(app, "/api/salas")([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        wvalue lista;
        vector<Sala> v = salas.listar();
        for (int i = 0; i < (int)v.size(); i++) lista[i] = v[i].toJSON();
        return response(200, lista);
    });

    CROW_ROUTE(app, "/api/salas").methods(HTTPMethod::POST)([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        rvalue json = load(req.body);
        if (!json) return response(400, "JSON invalido");
        if (!json.has("id") || !json.has("nome") || !json.has("capacidade"))
            return response(400, "ID, nome e capacidade sao obrigatorios");

        string id = json["id"].s();
        string nome = json["nome"].s();
        int capacidade = json["capacidade"].i();
        if (id.empty() || nome.empty() || capacidade <= 0)
            return response(400, "Dados invalidos");

        bool editando = json.has("editar") && json["editar"].t() == crow::json::type::True;
        try {
            Sala sala(id, nome, capacidade);
            bool ok = editando ? salas.atualizar(sala) : salas.adicionar(sala);
            if (!ok) return response(editando ? 404 : 409, "Nao foi possivel salvar a sala");
            return response(200);
        } catch (const sql::SQLException& e) {
            return response(409, e.what());
        }
    });

    CROW_ROUTE(app, "/api/salas-delete").methods(HTTPMethod::POST)([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        rvalue json = load(req.body);
        if (!json || !json.has("id")) return response(400, "ID nao informado");

        try {
            string id = json["id"].s();
            if (!salas.existe(id)) return response(404, "Sala nao encontrada");
            if (salas.estaEmUso(id))
                return response(409, "Nao e possivel excluir: sala usada em turmas ou reservas");
            if (salas.remover(id)) return response(200);
            return response(500, "Nao foi possivel excluir a sala");
        } catch (const sql::SQLException& e) {
            return response(409, e.what());
        }
    });

    CROW_ROUTE(app, "/api/usuarios")([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        try {
            wvalue lista;
            vector<Usuario> v = usuarios.listar();
            for (int i = 0; i < (int)v.size(); i++)
                lista[i] = v[i].toJSON();
            return response(200, lista);
        } catch (const sql::SQLException& e) {
            return response(500, e.what());
        }
    });

    CROW_ROUTE(app, "/api/usuarios").methods(HTTPMethod::POST)([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        rvalue json = load(req.body);
        if (!json) return response(400, "JSON invalido");
        if (!json.has("nome") || !json.has("email") || !json.has("password"))
            return response(400, "Nome, email e senha sao obrigatorios");

        string nome = json["nome"].s();
        string email = json["email"].s();
        string senha = json["password"].s();
        string id = (json.has("id") && json["id"].t() == crow::json::type::String)
                        ? string(json["id"].s()) : "";

        if (nome.empty() || email.empty())
            return response(400, "Nome e email sao obrigatorios");
        if (id.empty() && senha.empty())
            return response(400, "Senha obrigatoria");

        try {
            Usuario usuario(id, nome, email, "comum");
            bool ok = id.empty()
                        ? usuarios.adicionar(usuario, senha)
                        : usuarios.atualizar(usuario, senha);
            if (!ok) return response(id.empty() ? 409 : 404, "Nao foi possivel salvar o usuario");
            return response(200);
        } catch (const sql::SQLException& e) {
            return response(409, e.what());
        }
    });

    CROW_ROUTE(app, "/api/usuarios-delete").methods(HTTPMethod::POST)([this](const request& req){
        auto sessao = auth.obterSessao(req);
        if (!sessao) return response(401);
        if (sessao->tipo != "admin") return response(403);

        rvalue json = load(req.body);
        if (!json || !json.has("id")) return response(400, "ID nao informado");

        string id = json["id"].s();
        if (id.empty()) return response(400, "ID nao informado");
        if (id == sessao->id)
            return response(409, "Nao e possivel excluir o usuario autenticado");

        try {
            if (!usuarios.existe(id)) return response(404, "Usuario nao encontrado");
            if (usuarios.remover(id)) return response(200);
            return response(500, "Nao foi possivel excluir o usuario");
        } catch (const sql::SQLException& e) {
            return response(409, e.what());
        }
    });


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

}
