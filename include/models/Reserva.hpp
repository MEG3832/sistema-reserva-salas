#pragma once
#include <string>
#include<crow.h>

using namespace std;
using namespace crow;
using namespace json;

class Reserva {
    private:
    string id;
    string user_id;
    string nome;
    string turma;
    string data;
    string hrInicio, hrFim;
    string objetivo;


    public:
    Reserva():
    id(""),user_id(""),nome(""),turma(""),data(""),hrInicio(""),hrFim(""),objetivo(""){}

    Reserva(const string &i,const string &ui,const string &n,const string &t,const string &d, const string &hi,const string &hf,const string &o){
        id=i; user_id=ui;nome=n; turma=t; data=d; hrInicio=hi; hrFim=hf;objetivo=o;
    }
    string getId() const { return id; }
    string getUserId() const { return  user_id;}
    string getNome() const { return nome;}
    string getTurma() const { return turma;}
    string getData() const {return data;}
    string gethrInicio() const { return hrInicio;}
    string gethrFim() const { return hrFim;}
    string getobjetivo() const { return objetivo;}

    wvalue toJSON() const {
        wvalue json;
        json["id"] = id;
        json["userId"] = user_id;
        json["nome"] = nome;
        json["turma"] = turma;
        json["data"] = data;
        json["hrInicio"] = hrInicio;
        json["hrFim"] = hrFim;
        json["objetivo"] = objetivo;
        return json;
    }
    
};
