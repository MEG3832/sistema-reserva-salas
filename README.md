  Como fazer o repo rodar:
  
sudo apt update
sudo apt install g++ cmake make libasio-dev

clonar o repo dos caras:
git clone https://github.com/CrowCpp/Crow

testar e compilar:
cd Crow
cmake -B build -DCROW_BUILD_TESTS=OFF -DCROW_BUILD_EXAMPLES=OFF

instalar os cabecalhos:
sudo cmake --install build

voltar e remover a pasta do crow pq n precisa mais e é pesada pkrl
cd .. && rm -rf Crow

dai só dar um git clone no nosso repositorio e cd sistema-reserva-sala

ah, e pra compilar é assim:

1 ÚNICA VEZ:
<br>
mkdir -p build
<br>
QUANDO MEXER EM ALGUM ARQUIVO:
<br>
cd build
<br>
QUANDO MEXER EM ALGUM ARQUIVO DO CMAKE: cmake ..
<br>
make
<br>
./build/servidor  (lembre de estar na raiz do projeto..)
