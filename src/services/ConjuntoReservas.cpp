#include "services/ConjuntoReservas.hpp"
#include <cppconn/prepared_statement.h>
#include <cppconn/resultset.h>

ConjuntoReservas::ConjuntoReservas(DBManager& dbManager) : db(dbManager) {}

bool ConjuntoReservas::add(const Reserva& r) {
    auto con = db.getConnection();

    // Verifica se ha choque de horario na mesma data
    unique_ptr<sql::PreparedStatement> checkStmt(con->prepareStatement(
        "SELECT COUNT(*) AS total FROM reserva "
        "WHERE data = ? AND (? < hora_fim AND ? > hora_ini)"
    ));
    checkStmt->setString(1, r.getData());
    checkStmt->setString(2, r.gethrInicio());
    checkStmt->setString(3, r.gethrFim());

    unique_ptr<sql::ResultSet> res(checkStmt->executeQuery());
    if (res->next() && res->getInt("total") > 0) {
        return false;
    }

    unique_ptr<sql::PreparedStatement> insertStmt(con->prepareStatement(
        "INSERT INTO reserva (nome,user_id, turma, data, hora_ini, hora_fim, objetivo) "
        "VALUES (?, ?, ?, ?, ?, ?,?)"
    ));


    insertStmt->setString(1, r.getNome());

    r.getUserId().empty() ? insertStmt->setNull(2, sql::DataType::INTEGER) : insertStmt->setInt(2, stoi(r.getUserId()));
   
    insertStmt->setString(3, r.getTurma());
    insertStmt->setString(4, r.getData());
    insertStmt->setString(5, r.gethrInicio());
    insertStmt->setString(6, r.gethrFim());
    insertStmt->setString(7, r.getobjetivo());

    insertStmt->executeUpdate();
    return true;
}

vector<Reserva> ConjuntoReservas::listar() const {
    vector<Reserva> lista;
    auto con = db.getConnection();

    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT id, user_id , nome, turma, data, hora_ini, hora_fim, objetivo "
        "FROM reserva ORDER BY data, hora_ini"
    ));
    unique_ptr<sql::ResultSet> res(stmt->executeQuery());

    while (res->next()) {
        string uid = res->isNull("user_id") ? "" : res->getString("user_id");

        lista.emplace_back(
            res->getString("id"),
            uid,
            res->getString("nome"),
            res->getString("turma"),
            res->getString("data"),
            res->getString("hora_ini"),
            res->getString("hora_fim"),
            res->getString("objetivo")
        );
    }

    return lista;
}

bool ConjuntoReservas::atualizar(const Reserva& r) {
    auto con = db.getConnection();

    // Verifica choque de horario ignorando a propria reserva editada
    unique_ptr<sql::PreparedStatement> checkStmt(con->prepareStatement(
        "SELECT COUNT(*) AS total FROM reserva "
        "WHERE data = ? AND id <> ? AND (? < hora_fim AND ? > hora_ini)"
    ));
    checkStmt->setString(1, r.getData());
    checkStmt->setString(2, r.getId());
    checkStmt->setString(3, r.gethrInicio());
    checkStmt->setString(4, r.gethrFim());

    unique_ptr<sql::ResultSet> res(checkStmt->executeQuery());
    if (res->next() && res->getInt("total") > 0) {
        return false;
    }

    unique_ptr<sql::PreparedStatement> updateStmt(con->prepareStatement(
        "UPDATE reserva SET nome = ?, turma = ?, data = ?, hora_ini = ?, hora_fim = ?, objetivo = ? "
        "WHERE id = ?"
    ));
    updateStmt->setString(1, r.getNome());
    updateStmt->setString(2, r.getTurma());
    updateStmt->setString(3, r.getData());
    updateStmt->setString(4, r.gethrInicio());
    updateStmt->setString(5, r.gethrFim());
    updateStmt->setString(6, r.getobjetivo());
    updateStmt->setString(7, r.getId());

    return updateStmt->executeUpdate() > 0;
}

bool ConjuntoReservas::remover(const string& id) {
    auto con = db.getConnection();

    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "DELETE FROM reserva WHERE id = ?"
    ));
    stmt->setString(1, id);

    return stmt->executeUpdate() > 0;
}

string ConjuntoReservas::obterUsuarioIdReserva(const string& id) {
    auto con = db.getConnection();
    unique_ptr<sql::PreparedStatement> stmt(con->prepareStatement(
        "SELECT user_id FROM reserva WHERE id = ?"
    ));
    stmt->setString(1, id);

    unique_ptr<sql::ResultSet> res(stmt->executeQuery());
    if (res->next() && !res->isNull("user_id")) return res->getString("user_id");
    return "";
}
