#pragma once
#include <string>
#include<crow.h>

using namespace std;
using namespace crow;
using namespace json;

class Reserva {
    private:
    string id;
    string nome;
    string turma;
    string data;
    string hrInicio, hrFim;
    string objetivo;


    public:
    Reserva():
    id(""),nome(""),turma(""),data(""),hrInicio(""),hrFim(""),objetivo(""){}

    Reserva(const string &i,const string &n,const string &t,const string &d, const string &hi,const string &hf,const string &o){
        id=i;nome=n; turma=t; data=d; hrInicio=hi; hrFim=hf;objetivo=o;
    }
    string getId() const { return id; }
    string getNome() const { return nome;}
    string getTurma() const { return turma;}
    string getData() const {return data;}
    string gethrInicio() const { return hrInicio;}
    string gethrFim() const { return hrFim;}
    string getobjetivo() const { return objetivo;}

    wvalue toJSON() const {
        wvalue json;
        json["id"] = id;
        json["nome"] = nome;
        json["turma"] = turma;
        json["data"] = data;
        json["hrInicio"] = hrInicio;
        json["hrFim"] = hrFim;
        json["objetivo"] = objetivo;
        return json;
    }
    
};
