#include "services/ConjuntoUsuarios.hpp"
#include <cppconn/prepared_statement.h>
#include <cppconn/resultset.h>

ConjuntoUsuarios::ConjuntoUsuarios(DBManager& dbManager) : db(dbManager) {}

vector<Usuario> ConjuntoUsuarios::listar() const {
    vector<Usuario> lista;
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT id, nome, email, tipo FROM usuario ORDER BY nome"
    ));
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());

    while (res->next()) {
        lista.emplace_back(
            res->getString("id"),
            res->getString("nome"),
            res->getString("email"),
            res->getString("tipo")
        );
    }
    return lista;
}

bool ConjuntoUsuarios::adicionar(const Usuario& usuario, const string& senha) {
    if (usuario.getNome().empty() ||
        usuario.getEmail().empty() ||
        senha.empty())
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "INSERT INTO usuario (nome, email, senha, tipo) VALUES (?, ?, ?, 'comum')"
    ));
    stmt->setString(1, usuario.getNome());
    stmt->setString(2, usuario.getEmail());
    stmt->setString(3, senha);
    return stmt->executeUpdate() > 0;
}

bool ConjuntoUsuarios::atualizar(const Usuario& usuario, const string& senha) {
    if (usuario.getId().empty() ||
        usuario.getNome().empty() ||
        usuario.getEmail().empty() ||
        !existe(usuario.getId()))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt;

    if (senha.empty()) {
        stmt.reset(con->prepareStatement(
            "UPDATE usuario SET nome = ?, email = ? WHERE id = ?"
        ));
        stmt->setString(1, usuario.getNome());
        stmt->setString(2, usuario.getEmail());
        stmt->setString(3, usuario.getId());
    } else {
        stmt.reset(con->prepareStatement(
            "UPDATE usuario SET nome = ?, email = ?, senha = ? WHERE id = ?"
        ));
        stmt->setString(1, usuario.getNome());
        stmt->setString(2, usuario.getEmail());
        stmt->setString(3, senha);
        stmt->setString(4, usuario.getId());
    }

    return stmt->executeUpdate() > 0;
}

bool ConjuntoUsuarios::remover(const string& id) {
    if (id.empty() || !existe(id))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "DELETE FROM usuario WHERE id = ?"
    ));
    stmt->setString(1, id);
    return stmt->executeUpdate() > 0;
}

bool ConjuntoUsuarios::existe(const string& id) const {
    if (id.empty()) return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT 1 FROM usuario WHERE id = ? LIMIT 1"
    ));
    stmt->setString(1, id);
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    return res->next();
}
