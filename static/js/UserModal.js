export class UserModal {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #modal;
    #openButtons;
    #closeButtons;
    #saveButton;
    #deleteButton;
    #errorDiv;

    #nomeInput;
    #emailInput;
    #passwordInput;

    // ==================== MÉTODOS PÚBLICOS ====================

    constructor() {
        this.#initElements();
        this.#initListeners();
    }

    openModal(modalId) {
        const targetModal = document.getElementById(modalId);
        if (targetModal) {
            this.#resetToCreateMode();
            targetModal.showModal();
        }
    }

    closeModal(modalId) {
        const targetModal = document.getElementById(modalId);
        if (targetModal) {
            this.#clearForm();
            this.#hideError();
            this.#resetToCreateMode();
            targetModal.close();
        }
    }

    openEditModal(userObj) {
        if (!this.#modal) return;

        const modalTitle = this.#modal.querySelector('.modal-title');
        if (modalTitle) modalTitle.textContent = "Editar Usuário";
        if (this.#saveButton) this.#saveButton.textContent = "Atualizar";
        if (this.#deleteButton) this.#deleteButton.style.display = "block";

        if (this.#nomeInput) this.#nomeInput.value = userObj.nome || '';
        if (this.#emailInput) this.#emailInput.value = userObj.email || '';
        if (this.#passwordInput) this.#passwordInput.value = userObj.password || '';

        this.#modal.dataset.userId = userObj.id || '';
        this.#modal.setAttribute('data-is-edit', 'true');
        this.#modal.setAttribute('data-orig-nome', userObj.nome || '');
        this.#modal.setAttribute('data-orig-email', userObj.email || '');
        this.#modal.setAttribute('data-orig-password', userObj.password || '');

        this.#modal.showModal();
    }

    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#openButtons = document.querySelectorAll('.open-modal');
        this.#closeButtons = document.querySelectorAll('.close-modal');

        this.#modal = document.getElementById('user-modal');
        this.#saveButton = document.getElementById('salvar-btn');
        this.#deleteButton = document.getElementById('excluir-btn');
        this.#errorDiv = document.getElementById('erro');

        this.#nomeInput = document.getElementById('nome');
        this.#emailInput = document.getElementById('email');
        this.#passwordInput = document.getElementById('password');
    }

    #initListeners() {
        this.#openListeners();
        this.#closeListeners();
        this.#escapeKeyGuard();
        this.#saveListener();
        this.#deleteListener();
    }

    #openListeners() {
        this.#openButtons.forEach(button => {
            button.addEventListener('click', () => {
                const modalId = button.getAttribute('data-modal');
                this.openModal(modalId);
            });
        });
    }

    #closeListeners() {
        this.#closeButtons.forEach(button => {
            button.addEventListener('click', () => {
                const modalId = button.getAttribute('data-modal') || 'user-modal';
                this.closeModal(modalId);
            });
        });
    }

    #escapeKeyGuard() {
        if (this.#modal) {
            this.#modal.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                }
            });
        }
    }

    #saveListener() {
        if (this.#saveButton) {
            this.#saveButton.addEventListener('click', (event) => this.#save(event));
        }
    }

    #deleteListener() {
        if (this.#deleteButton) {
            this.#deleteButton.addEventListener('click', async (event) => {
                event.preventDefault();
                this.#hideError();

                const userId = this.#modal.dataset.userId;
                const origNome = this.#modal.getAttribute('data-orig-nome');

                const payload = {
                    acao: "deletar",
                    id: userId,
                    nome: origNome
                };

                try {
                    const resposta = await fetch("/api/usuarios-delete", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    });

                    if (!resposta.ok) {
                        throw new Error("A rota de exclusão ainda não está configurada no servidor.");
                    }

                    this.#saveSuccess();

                } catch (error) {
                    console.warn("Backend não conectado para exclusão. Simulando requisição.", error);
                    alert("Pedido de exclusão enviado. (Aguardando backend).");
                    this.#saveSuccess();
                }
            });
        }
    }

    async #save(event) {
        event.preventDefault();
        this.#hideError();

        const formData = this.#getFormData();

        if (!this.#validateFormData(formData)) {
            this.#showError("Preencha todos os campos antes de salvar.");
            return;
        }

        const isEditMode = this.#modal.getAttribute('data-is-edit') === 'true';

        if (isEditMode) {
            const origNome = this.#modal.getAttribute('data-orig-nome');
            const origEmail = this.#modal.getAttribute('data-orig-email');
            const origPassword = this.#modal.getAttribute('data-orig-password');

            if (
                formData.nome === origNome &&
                formData.email === origEmail &&
                formData.password === origPassword
            ) {
                this.#hideError();
                this.#modal.close(); // Fecha diretamente o dialog sem limpar os inputs abruptamente
                return; 
            }
        }

        const payload = {
            id: isEditMode ? this.#modal.dataset.userId : null,
            nome: formData.nome,
            email: formData.email,
            password: formData.password
        };

        try {
            const resposta = await fetch("/api/usuarios", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!resposta.ok) {
                throw new Error("Erro no servidor ao salvar usuário.");
            }

            this.#saveSuccess();

        } catch (error) {
            console.warn("Backend não conectado. Simulando sucesso do POST.", error);
            alert("Requisição POST enviada com sucesso! (Aguardando implementação do backend).");
            this.#saveSuccess();
        }
    }

    #getFormData() {
        return {
            nome: this.#nomeInput ? this.#nomeInput.value.trim() : "",
            email: this.#emailInput ? this.#emailInput.value.trim() : "",
            password: this.#passwordInput ? this.#passwordInput.value.trim() : ""
        };
    }

    #validateFormData(data) {
        return (
            data.nome !== "" &&
            data.email !== "" &&
            data.password !== ""
        );
    }

    #clearForm() {
        if (this.#nomeInput) this.#nomeInput.value = "";
        if (this.#emailInput) this.#emailInput.value = "";
        if (this.#passwordInput) this.#passwordInput.value = "";
    }

    #resetToCreateMode() {
        if (!this.#modal) return;

        const modalTitle = this.#modal.querySelector('.modal-title');
        if (modalTitle) modalTitle.textContent = "Adicione o usuário";
        if (this.#saveButton) this.#saveButton.textContent = "Salvar";
        if (this.#deleteButton) this.#deleteButton.style.display = "none";

        this.#modal.removeAttribute('data-is-edit');
        this.#modal.removeAttribute('data-user-id');
        this.#modal.removeAttribute('data-orig-nome');
        this.#modal.removeAttribute('data-orig-email');
        this.#modal.removeAttribute('data-orig-password');
        this.#clearForm();
    }

    #showError(message) {
        if (this.#errorDiv) {
            this.#errorDiv.textContent = message;
            this.#errorDiv.style.display = "block";
        }
    }

    #hideError() {
        if (this.#errorDiv) {
            this.#errorDiv.textContent = "";
            this.#errorDiv.style.display = "none";
        }
    }

    #saveSuccess() {
        this.closeModal('user-modal');
        window.location.reload();
    }
}