#pragma once
#include <string>
#include<crow.h>

using namespace std;
using namespace crow;
using namespace json;

class Reserva {
    private:
    string nome;
    string turma;
    string hrInicio, hrFim;
    string objetivo;


    public:
    Reserva():
    nome(""),turma(""),hrInicio(""),hrFim(""),objetivo(""){}

    Reserva(const string &n,const string &t,const string &hi,const string &hf,const string &o){
        nome=n; turma=t; hrInicio=hi; hrFim=hf;objetivo=o;
    }
    
    string getNome() const { return nome;}
    string getTurma() const { return turma;}
    string gethrInicio() const { return hrInicio;}
    string gethrFim() const { return hrFim;}
    string getobjetivo() const { return objetivo;}

    wvalue toJSON() const {
        wvalue json;
        json["nome"] = nome;
        json["turma"] = turma;
        json["hrInicio"] = hrInicio;
        json["hrFim"] = hrFim;
        json["objetivo"] = objetivo;
        return json;
    }




};
