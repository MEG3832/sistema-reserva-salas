export class ClassModal {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #modal;
    #openButtons;
    #closeButtons;
    #saveButton;
    #deleteButton;
    #errorDiv;

    #nomeInput;
    #turnoInput;
    #salaInput;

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

    openEditModal(turmaObj) {
        if (!this.#modal) return;

        const modalTitle = this.#modal.querySelector('.modal-title');
        if (modalTitle) modalTitle.textContent = "Editar Turma";
        if (this.#saveButton) this.#saveButton.textContent = "Atualizar";
        if (this.#deleteButton) this.#deleteButton.style.display = "block";

        if (this.#nomeInput) this.#nomeInput.value = turmaObj.turma || '';
        if (this.#turnoInput) this.#turnoInput.value = turmaObj.turno || '';
        if (this.#salaInput) this.#salaInput.value = turmaObj.sala || '';

        this.#modal.dataset.turmaId = turmaObj.id || '';
        this.#modal.setAttribute('data-is-edit', 'true');
        this.#modal.setAttribute('data-orig-nome', turmaObj.turma || '');
        this.#modal.setAttribute('data-orig-turno', turmaObj.turno || '');
        this.#modal.setAttribute('data-orig-sala', turmaObj.sala || '');

        this.#modal.showModal();
    }

    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#openButtons = document.querySelectorAll('.open-modal');
        this.#closeButtons = document.querySelectorAll('.close-modal');

        this.#modal = document.getElementById('class-modal');
        this.#saveButton = document.getElementById('salvar-btn');
        this.#deleteButton = document.getElementById('excluir-btn');
        this.#errorDiv = document.getElementById('erro');

        this.#nomeInput = document.getElementById('nome');
        this.#turnoInput = document.getElementById('turno');
        this.#salaInput = document.getElementById('sala');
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
                const modalId = button.getAttribute('data-modal') || 'class-modal';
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

                const turmaId = this.#modal.dataset.turmaId;
                const origNome = this.#modal.getAttribute('data-orig-nome');

                const payload = {
                    acao: "deletar",
                    id: turmaId,
                    turma: origNome
                };

                try {
                    const resposta = await fetch("/api/turmas-delete", {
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

        // Só prossegue se algo realmente mudou na edição
        if (isEditMode) {
            const origNome = this.#modal.getAttribute('data-orig-nome');
            const origTurno = this.#modal.getAttribute('data-orig-turno');
            const origSala = this.#modal.getAttribute('data-orig-sala');

            if (
                formData.turma === origNome &&
                formData.turno === origTurno &&
                formData.sala === origSala
            ) {
                this.#hideError();
                this.#modal.close(); // Altera de closeModal para fechar diretamente o dialog
                return; 
            }
        }

        const payload = {
            id: isEditMode ? this.#modal.dataset.turmaId : null,
            turma: formData.turma,
            turno: formData.turno,
            sala: formData.sala
        };

        try {
            const resposta = await fetch("/api/turmas", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!resposta.ok) {
                throw new Error("Erro no servidor ao salvar turma.");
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
            turma: this.#nomeInput ? this.#nomeInput.value.trim() : "",
            turno: this.#turnoInput ? this.#turnoInput.value.trim() : "",
            sala: this.#salaInput ? this.#salaInput.value.trim() : ""
        };
    }

    #validateFormData(data) {
        return (
            data.turma !== "" &&
            data.turno !== "" &&
            data.sala !== ""
        );
    }

    #clearForm() {
        if (this.#nomeInput) this.#nomeInput.value = "";
        if (this.#turnoInput) this.#turnoInput.value = "";
        if (this.#salaInput) this.#salaInput.value = "";
    }

    #resetToCreateMode() {
        if (!this.#modal) return;

        const modalTitle = this.#modal.querySelector('.modal-title');
        if (modalTitle) modalTitle.textContent = "Adicione a turma";
        if (this.#saveButton) this.#saveButton.textContent = "Salvar";
        if (this.#deleteButton) this.#deleteButton.style.display = "none";

        this.#modal.removeAttribute('data-is-edit');
        this.#modal.removeAttribute('data-turma-id');
        this.#modal.removeAttribute('data-orig-nome');
        this.#modal.removeAttribute('data-orig-turno');
        this.#modal.removeAttribute('data-orig-sala');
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
        this.closeModal('class-modal');
        window.location.reload();
    }
}