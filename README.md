## Como fazer o repo rodar:

### 1. Dependências e biblioteca Crow

```bash
sudo apt update
sudo apt install g++ cmake make libasio-dev
```

**Clonar o repo dos caras:**
```bash
git clone https://github.com/CrowCpp/Crow
```

**Testar e compilar:**
```bash
cd Crow
cmake -B build -DCROW_BUILD_TESTS=OFF -DCROW_BUILD_EXAMPLES=OFF
```

**Instalar os cabeçalhos:**
```bash
sudo cmake --install build
```

**Voltar e remover a pasta do crow pq n precisa mais e é pesada pkrl:**
```bash
cd .. && rm -rf Crow
```

Daí só dar um `git clone` no nosso repositório e `cd sistema-reserva-sala`

---

### 2. PARA O BANCO DE DADOS:

Instala o mysql e o driver de C++:
```bash
sudo apt update
sudo apt install -y mysql-server libmysqlcppconn-dev
```

**CRIAR AS TABELAS E LOGINS INICIAIS:**
```bash
mysql -u root -p -e "
CREATE DATABASE IF NOT EXISTS reserva_salas;
USE reserva_salas;

CREATE TABLE IF NOT EXISTS reserva (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    nome VARCHAR(100) NOT NULL,
    turma VARCHAR(20) NOT NULL,
    data VARCHAR(15) NOT NULL,
    hora_ini VARCHAR(10) NOT NULL,
    hora_fim VARCHAR(10) NOT NULL,
    objetivo TEXT
);

CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('admin', 'comum') NOT NULL DEFAULT 'comum'
);

INSERT IGNORE INTO usuario (nome, email, senha, tipo) VALUES
('Administrador', 'admin@escola.com', 'admin123', 'admin'),
('Professor Teste', 'prof@escola.com', '123456', 'comum');"
```

---

### 3. Ah, e pra compilar é assim:

- **1 ÚNICA VEZ:**
  ```bash
  mkdir -p build
  ```

- **QUANDO MEXER EM ALGUM ARQUIVO:**
  ```bash
  cd build
  ```

- **QUANDO MEXER EM ALGUM ARQUIVO DO CMAKE:**
  ```bash
  cmake ..
  ```

- **COMPILAR E RODAR:**
  ```bash
  make
  cd ..
  ./build/servidor
  ```
  > **(lembre de estar na raiz do projeto..)**
  ```
  > **(lembre de estar na raiz do projeto..)**
