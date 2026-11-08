export class TurmasManager {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #turmas;
    #turmasListEl;
    #searchInput;
    #openModalBtn;
    #modal;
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
        this.#carregarTurmas();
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

    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#turmasListEl = document.getElementById('turmas-list');
        this.#searchInput = document.getElementById('search-input');
        this.#openModalBtn = document.querySelectorAll('.open-modal');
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
        if (this.#searchInput) {
            this.#searchInput.addEventListener('input', (e) => {
                const termo = e.target.value.toLowerCase();
                this.#filtrarTurmas(termo);
            });
        }

        if (this.#openModalBtn) {
            this.#openModalBtn.forEach(btn => {
                btn.addEventListener('click', () => {
                    const modalId = btn.getAttribute('data-modal');
                    this.openModal(modalId);
                });
            });
        }

        if (this.#closeButtons) {
            this.#closeButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const modalId = btn.getAttribute('data-modal') || 'class-modal';
                    this.closeModal(modalId);
                });
            });
        }

        if (this.#saveButton) {
            this.#saveButton.addEventListener('click', (e) => this.#save(e));
        }

        if (this.#deleteButton) {
            this.#deleteButton.addEventListener('click', (e) => this.#deleteTurma(e));
        }

        if (this.#modal) {
            this.#modal.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                }
            });
        }
    }

    async #carregarTurmas() {
        try {
            const resposta = await fetch("/api/turmas");

            if (!resposta.ok) {
                throw new Error("Erro ao buscar turmas.");
            }

            const dadosJson = await resposta.json();
            this.#turmas = dadosJson;
            this.#renderTurmas(this.#turmas);

        } catch (error) {
            console.warn("API não disponível, carregando dados estáticos (mock).", error);
            
            // Mock estático pronto para quando o backend for integrado
            const dadosJson = [
                { id: 1, turma: "5º Ano B", turno: "Manhã", sala: "Sala 12" },
                { id: 2, turma: "3º Ano A", turno: "Tarde", sala: "Sala 08" },
                { id: 3, turma: "4º Ano C", turno: "Manhã", sala: "Sala 10" },
                { id: 4, turma: "6º Ano A", turno: "Tarde", sala: "Lab de Informática" }
            ];

            this.#turmas = dadosJson;
            this.#renderTurmas(this.#turmas);
        }
    }

    #filtrarTurmas(termo) {
        if (!this.#turmas) return;

        const filtradas = this.#turmas.filter(t => 
            t.turma.toLowerCase().includes(termo) || 
            t.turno.toLowerCase().includes(termo) ||
            t.sala.toLowerCase().includes(termo)
        );

        this.#renderTurmas(filtradas);
    }

    #renderTurmas(lista) {
        if (!this.#turmasListEl) return;

        this.#turmasListEl.innerHTML = '';

        if (lista && lista.length > 0) {
            lista.forEach(turmaObj => {
                const itemElement = this.#createTurmaItem(turmaObj);
                this.#turmasListEl.appendChild(itemElement);
            });
        } else {
            this.#turmasListEl.innerHTML = '<div class="no-events">Nenhuma turma encontrada</div>';
        }
    }

    #createTurmaItem(turmaObj) {
        const turmaItem = document.createElement('div');
        turmaItem.classList.add('turma-item');

        const turmaColor = document.createElement('div');
        turmaColor.classList.add('turma-color');

        const turmaInfo = document.createElement('div');
        turmaInfo.classList.add('turma-info');

        const turmaNomeSpan = document.createElement('span');
        turmaNomeSpan.classList.add('turma-nome');
        turmaNomeSpan.textContent = turmaObj.turma;

        const turmaTurnoSpan = document.createElement('span');
        turmaTurnoSpan.classList.add('turma-turno');
        turmaTurnoSpan.textContent = turmaObj.turno;

        const turmaSalaSpan = document.createElement('span');
        turmaSalaSpan.classList.add('turma-sala');
        turmaSalaSpan.textContent = turmaObj.sala;

        turmaInfo.appendChild(turmaNomeSpan);
        turmaInfo.appendChild(turmaTurnoSpan);
        turmaInfo.appendChild(turmaSalaSpan);

        turmaItem.appendChild(turmaColor);
        turmaItem.appendChild(turmaInfo);

        // O item inteiro funciona como botão para abrir o modal de edição
        turmaItem.addEventListener('click', () => {
            this.#openEditModal(turmaObj);
        });

        return turmaItem;
    }

    #openEditModal(turmaObj) {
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

    async #save(event) {
        event.preventDefault();
        this.#hideError();

        const formData = this.#getFormData();

        if (!this.#validateFormData(formData)) {
            this.#showError("Preencha todos os campos antes de salvar.");
            return;
        }

        const isEditMode = this.#modal.getAttribute('data-is-edit') === 'true';

        // Verifica se houve alguma alteração real antes de enviar
        if (isEditMode) {
            const origNome = this.#modal.getAttribute('data-orig-nome');
            const origTurno = this.#modal.getAttribute('data-orig-turno');
            const origSala = this.#modal.getAttribute('data-orig-sala');

            if (
                formData.turma === origNome &&
                formData.turno === origTurno &&
                formData.sala === origSala
            ) {
                this.closeModal('class-modal');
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
                headers: {
                    "Content-Type": "application/json"
                },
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

    async #deleteTurma(event) {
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
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!resposta.ok) {
                throw new Error("Rota de exclusão não configurada.");
            }

            this.#saveSuccess();

        } catch (error) {
            console.warn("Backend não conectado para exclusão. Simulando requisição.", error);
            alert("Pedido de exclusão enviado. (Aguardando backend).");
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
            this.#errorDiv.style.display = "none";
        }
    }

    #saveSuccess() {
        this.closeModal('class-modal');
        window.location.reload();
    }
}