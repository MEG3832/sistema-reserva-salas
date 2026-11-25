#include "services/ConjuntoSalas.hpp"
#include <cppconn/prepared_statement.h>
#include <cppconn/resultset.h>

ConjuntoSalas::ConjuntoSalas(DBManager& dbManager) : db(dbManager) {}

vector<Sala> ConjuntoSalas::listar() const {
    vector<Sala> lista;
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT ID, nome, capacidade FROM sala ORDER BY nome"
    ));
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());

    while (res->next()) {
        lista.emplace_back(
            res->getString("ID"),
            res->getString("nome"),
            res->getInt("capacidade")
        );
    }
    return lista;
}

bool ConjuntoSalas::adicionar(const Sala& sala) {
    if (sala.getId().empty() ||
        sala.getNome().empty() ||
        sala.getCapacidade() <= 0 ||
        existe(sala.getId()))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "INSERT INTO sala (ID, nome, capacidade) VALUES (?, ?, ?)"
    ));
    stmt->setString(1, sala.getId());
    stmt->setString(2, sala.getNome());
    stmt->setInt(3, sala.getCapacidade());
    return stmt->executeUpdate() > 0;
}

bool ConjuntoSalas::atualizar(const Sala& sala) {
    if (sala.getId().empty() ||
        sala.getNome().empty() ||
        sala.getCapacidade() <= 0 ||
        !existe(sala.getId()))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "UPDATE sala SET nome = ?, capacidade = ? WHERE ID = ?"
    ));
    stmt->setString(1, sala.getNome());
    stmt->setInt(2, sala.getCapacidade());
    stmt->setString(3, sala.getId());
    return stmt->executeUpdate() > 0;
}

bool ConjuntoSalas::remover(const string& id) {
    if (id.empty() || !existe(id) || estaEmUso(id))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "DELETE FROM sala WHERE ID = ?"
    ));
    stmt->setString(1, id);
    return stmt->executeUpdate() > 0;
}

bool ConjuntoSalas::existe(const string& id) const {
    if (id.empty()) return false;
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT 1 FROM sala WHERE ID = ? LIMIT 1"
    ));
    stmt->setString(1, id);
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    return res->next();
}

bool ConjuntoSalas::estaEmUso(const string& id) const {
    if (id.empty()) return false;
    auto con = db.getConnection();

    unique_ptr<sql::PreparedStatement> turmaStmt(con->prepareStatement(
        "SELECT 1 FROM turma WHERE ID_sala = ? LIMIT 1"
    ));
    turmaStmt->setString(1, id);
    unique_ptr<sql::ResultSet> turmaRes(turmaStmt->executeQuery());
    if (turmaRes->next()) return true;

    return false;
}
