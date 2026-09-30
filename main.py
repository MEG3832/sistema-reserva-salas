# Calendário baseado em: https://github.com/WingsBRStudio/javascripts/tree/main/Calendar-with-Events

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import os

app = FastAPI(  # Cria uma instância de FastAPI
    #metadados descritivos que servem para documentar o projeto automaticamente na página de documentação
    title="Sistema de Reserva de Salas - APS",
    description="API e Interface para gerenciamento e reserva de salas.",
    version="1.0.0"
)

# Monta a pasta 'static' para servir CSS e JavaScript
app.mount("/static", StaticFiles(directory="static"), name="static")

# Rota principal que entrega o arquivo index.html no navegador
@app.get("/", response_class=HTMLResponse)  # ("/" é a página principal)
async def read_root():
    if os.path.exists("index.html"):
        with open("index.html", "r", encoding="utf-8") as f:
            return f.read()
    return "<h1>Arquivo index.html não encontrado na raiz do projeto!</h1>"

# Rota de teste da API (JSON) (vai ser usado no futuro)
@app.get("/api/hello")
async def api_hello():
    return {"message": "API do Sistema de Reserva de Salas está funcionando com sucesso!"}

'''
    Para rodar, use uvicorn main:app --reload

    app é a instância do FastAPI e --reload ativa o hot reload
    (não precisa recolocar o comando para toda mudança)
'''
