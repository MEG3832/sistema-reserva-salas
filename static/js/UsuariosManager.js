import { UserModal } from './UserModal.js';

export class UsuariosManager {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #usuarios;
    #usuariosListEl;
    #searchInput;
    #userModal;

    // ==================== MÉTODOS PÚBLICOS ====================

    constructor() {
        this.#userModal = new UserModal();
        this.#initElements();
        this.#initListeners();
        this.#carregarUsuarios();
    }

    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#usuariosListEl = document.getElementById('user-list');
        this.#searchInput = document.getElementById('search-input');
    }

    #initListeners() {
        if (this.#searchInput) {
            this.#searchInput.addEventListener('input', (e) => {
                const termo = e.target.value.toLowerCase();
                this.#filtrarUsuarios(termo);
            });
        }
    }

    async #carregarUsuarios() {
        try {
            const resposta = await fetch("/api/usuarios");

            if (!resposta.ok) {
                throw new Error("Erro ao buscar usuários.");
            }

            const dadosJson = await resposta.json();
            this.#usuarios = dadosJson;
            this.#renderUsuarios(this.#usuarios);

        } catch (error) {
            console.warn("API não disponível, carregando dados estáticos (mock).", error);
            
            // Mock estático pronto para quando o backend for integrado
            const dadosJson = [
                { id: 1, nome: "Michael Jackson", email: "michaelj@exemplo.com", password: "321" },
                { id: 2, nome: "Elvis Presley", email: "elvis@exemplo.com", password: "123" },
                { id: 3, nome: "Freddie Mercury", email: "queen@exemplo.com", password: "123" }
            ];

            this.#usuarios = dadosJson;
            this.#renderUsuarios(this.#usuarios);
        }
    }

    #filtrarUsuarios(termo) {
        if (!this.#usuarios) return;

        const filtradas = this.#usuarios.filter(u => 
            u.nome.toLowerCase().includes(termo) || 
            u.email.toLowerCase().includes(termo)
        );

        this.#renderUsuarios(filtradas);
    }

    #renderUsuarios(lista) {
        if (!this.#usuariosListEl) return;

        this.#usuariosListEl.innerHTML = '';

        if (lista && lista.length > 0) {
            lista.forEach(userObj => {
                const itemElement = this.#createUserItem(userObj);
                this.#usuariosListEl.appendChild(itemElement);
            });
        } else {
            this.#usuariosListEl.innerHTML = '<div class="no-events">Nenhum usuário encontrado</div>';
        }
    }

    #createUserItem(userObj) {
        const userItem = document.createElement('div');
        userItem.classList.add('user-item'); // Atualizado para user-item

        const userColor = document.createElement('div');
        userColor.classList.add('user-color'); // Atualizado para user-color

        const userInfo = document.createElement('div');
        userInfo.classList.add('user-info'); // Atualizado para user-info

        const userNomeSpan = document.createElement('span');
        userNomeSpan.classList.add('user-nome'); // Atualizado para user-nome
        userNomeSpan.textContent = userObj.nome;

        const userEmailSpan = document.createElement('span');
        userEmailSpan.classList.add('user-email'); // Atualizado para user-email
        userEmailSpan.textContent = userObj.email;

        userInfo.appendChild(userNomeSpan);
        userInfo.appendChild(userEmailSpan);

        userItem.appendChild(userColor);
        userItem.appendChild(userInfo);

        // Delega a abertura do modal de edição para a classe UserModal
        userItem.addEventListener('click', () => {
            this.#userModal.openEditModal(userObj);
        });

        return userItem;
    }
}