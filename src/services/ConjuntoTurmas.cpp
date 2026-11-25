#include "services/ConjuntoTurmas.hpp"
#include <cppconn/prepared_statement.h>
#include <cppconn/resultset.h>
#include <random>
#include <sstream>
#include <iomanip>

ConjuntoTurmas::ConjuntoTurmas(DBManager& dbManager) : db(dbManager) {}

vector<Turma> ConjuntoTurmas::listar() const {
    vector<Turma> lista;
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT t.ID, t.nome, t.turno, t.ID_sala, s.nome AS nome_sala "
        "FROM turma t LEFT JOIN sala s ON s.ID = t.ID_sala ORDER BY t.nome"
    ));
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());

    while (res->next()) {
        lista.emplace_back(
            res->getString("ID"),
            res->getString("nome"),
            res->getString("turno"),
            res->isNull("ID_sala") ? "" : res->getString("ID_sala"),
            res->isNull("nome_sala") ? "" : res->getString("nome_sala")
        );
    }
    return lista;
}

bool ConjuntoTurmas::adicionar(const Turma& turma) {
    if (turma.getNome().empty() || turma.getTurno().empty())
        return false;
    if (turma.getIdSala().empty()) return false;
    if (!salaExiste(turma.getIdSala()) &&
        resolverIdSala(turma.getIdSala()).empty())
        return false;

    auto con = db.getConnection();

    string id;
    random_device rd;
    mt19937_64 gen(rd());
    do {
        stringstream ss;
        ss << "T" << hex << setw(12) << setfill('0') << (gen() & 0xFFFFFFFFFFFFULL);
        id = ss.str();
    } while (existe(id));

    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "INSERT INTO turma (ID, nome, turno, ID_sala) VALUES (?, ?, ?, ?)"
    ));
    stmt->setString(1, id);
    stmt->setString(2, turma.getNome());
    stmt->setString(3, turma.getTurno());
    if (turma.getIdSala().empty())
        stmt->setNull(4, sql::DataType::VARCHAR);
    else
        stmt->setString(4, turma.getIdSala());

    return stmt->executeUpdate() > 0;
}

bool ConjuntoTurmas::atualizar(const Turma& turma) {
    if (turma.getId().empty() ||
        turma.getNome().empty() ||
        turma.getTurno().empty())
        return false;
    if (turma.getIdSala().empty()) return false;
    if (!salaExiste(turma.getIdSala()) &&
        resolverIdSala(turma.getIdSala()).empty())
        return false;
    if (!existe(turma.getId()))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "UPDATE turma SET nome = ?, turno = ?, ID_sala = ? WHERE ID = ?"
    ));
    stmt->setString(1, turma.getNome());
    stmt->setString(2, turma.getTurno());
    if (turma.getIdSala().empty())
        stmt->setNull(3, sql::DataType::VARCHAR);
    else
        stmt->setString(3, turma.getIdSala());
    stmt->setString(4, turma.getId());

    return stmt->executeUpdate() > 0;
}

bool ConjuntoTurmas::remover(const string& id) {
    if (id.empty() || !existe(id) || estaEmUso(id))
        return false;

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "DELETE FROM turma WHERE ID = ?"
    ));
    stmt->setString(1, id);
    return stmt->executeUpdate() > 0;
}

bool ConjuntoTurmas::existe(const string& id) const {
    if (id.empty()) return false;
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT 1 FROM turma WHERE ID = ? LIMIT 1"
    ));
    stmt->setString(1, id);
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    return res->next();
}

bool ConjuntoTurmas::salaExiste(const string& idSala) const {
    if (idSala.empty()) return false;
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT 1 FROM sala WHERE ID = ? LIMIT 1"
    ));
    stmt->setString(1, idSala);
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    return res->next();
}

string ConjuntoTurmas::resolverIdSala(const string& idOuNome) const {
    if (idOuNome.empty()) return "";

    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT ID FROM sala WHERE ID = ? OR nome = ? LIMIT 1"
    ));
    stmt->setString(1, idOuNome);
    stmt->setString(2, idOuNome);
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    return res->next() ? res->getString("ID") : "";
}

bool ConjuntoTurmas::estaEmUso(const string& id) const {
    if (id.empty()) return false;
    auto con = db.getConnection();

    unique_ptr<sql::PreparedStatement> turmaStmt(con->prepareStatement(
        "SELECT nome FROM turma WHERE ID = ?"
    ));
    turmaStmt->setString(1, id);
    unique_ptr<sql::ResultSet> turmaRes(turmaStmt->executeQuery());
    if (!turmaRes->next()) return false;

    string nomeTurma = turmaRes->getString("nome");
    unique_ptr<sql::PreparedStatement> reservaStmt(con->prepareStatement(
        "SELECT 1 FROM reserva WHERE turma = ? LIMIT 1"
    ));
    reservaStmt->setString(1, nomeTurma);
    unique_ptr<sql::ResultSet> reservaRes(reservaStmt->executeQuery());
    return reservaRes->next();
}
