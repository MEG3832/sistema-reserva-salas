export class ReservationModal {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #modal;
    #openButtons;
    #closeButtons;
    #saveButton;
    #deleteButton; 
    #errorDiv;

    #nameInput;
    #classInput;
    #startTimeInput;
    #endTimeInput;
    #purposeInput;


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


    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#openButtons = document.querySelectorAll('.open-modal');
        this.#closeButtons = document.querySelectorAll('.close-modal');

        this.#modal = document.getElementById('reserve-modal');

        this.#saveButton = document.getElementById('salvar-btn');
        this.#deleteButton = document.getElementById('excluir-btn'); 
        this.#errorDiv = document.getElementById('erro_reserva');

        this.#nameInput = document.getElementById('nome');
        this.#classInput = document.getElementById('turma');

        this.#startTimeInput = document.getElementById('hr_in');
        this.#endTimeInput = document.getElementById('hr_fim');

        this.#purposeInput = document.getElementById('objetivo');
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
                const modalId = button.getAttribute('data-modal');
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
            this.#saveButton.addEventListener(
                'click',
                (event) => this.#save(event)
            );
        }
    }


    #deleteListener() {
        if (this.#deleteButton) {
            this.#deleteButton.addEventListener('click', async (event) => {
                event.preventDefault();
                this.#hideError();

                const reservationId = this.#modal.dataset.reservationId;
                

                if (!reservationId) {
                    this.#showError("Erro ao identificar a reserva para exclusão.");
                    return;
                }

                const payload = {
                    acao: "deletar",
                    id: reservationId
                };

                try {
                    const resposta = await fetch("/delete", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(payload)
                    });

                    if (!resposta.ok) {
                        const msgErro = await resposta.text();
                        this.#showError(msgErro || "Erro ao excluir reserva.");
                        return;
                    }

                    this.#saveSuccess();

                } catch (error) {
                    console.error("Erro ao excluir reserva:", error);
                    this.#showError("Não foi possível conectar ao servidor.");
                }

            });
        }
    }


    #clearForm() {
        if (this.#nameInput) this.#nameInput.value = "";
        if (this.#classInput) this.#classInput.value = "";
        if (this.#startTimeInput) this.#startTimeInput.value = "";
        if (this.#endTimeInput) this.#endTimeInput.value = "";
        if (this.#purposeInput) this.#purposeInput.value = "";
    }


    #resetToCreateMode() {
        if (!this.#modal) return;

        const modalTitle = this.#modal.querySelector('.reserve-title');
        const modalActions = this.#modal.querySelector('.modal-actions');

        if (modalTitle) modalTitle.textContent = "Faça sua reserva";
        if (modalActions) modalActions.style.display = "";
        if (this.#saveButton) {
            this.#saveButton.textContent = "Salvar";
            this.#saveButton.style.display = "block";
        }
        
        if (this.#deleteButton) this.#deleteButton.style.display = "none";

        [this.#nameInput, this.#classInput, this.#startTimeInput, this.#endTimeInput, this.#purposeInput].forEach(input => {
            if (input) input.disabled = false;
        });

        this.#modal.removeAttribute('data-is-edit');
        this.#modal.removeAttribute('data-orig-nome');
        this.#modal.removeAttribute('data-orig-turma');
        this.#modal.removeAttribute('data-orig-hrin');
        this.#modal.removeAttribute('data-orig-hrfim');
        this.#modal.removeAttribute('data-orig-obj');

        delete this.#modal.dataset.reservationId;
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


    async #save(event) {
        event.preventDefault();
        this.#hideError();

        const selectedDate = this.#getSelectedDate();

        if (!selectedDate) {
            this.#showError(
                "Por favor, selecione um dia do calendário antes de salvar a reserva."
            );
            return;
        }

        const formData = this.#getFormData();

        if (!this.#validateFormData(formData)) {
            this.#showError(
                "Preencha todos os campos antes de salvar."
            );
            return;
        }

        const isEditMode = this.#modal.getAttribute('data-is-edit') === 'true';

        if (isEditMode) {
            const origNome = this.#modal.getAttribute('data-orig-nome');
            const origTurma = this.#modal.getAttribute('data-orig-turma');
            const origHrin = this.#modal.getAttribute('data-orig-hrin');
            const origHrfim = this.#modal.getAttribute('data-orig-hrfim');
            const origObj = this.#modal.getAttribute('data-orig-obj');

            if (
                formData.nome === origNome &&
                formData.turma === origTurma &&
                formData.hrInicio === origHrin &&
                formData.hrFim === origHrfim &&
                formData.obj === origObj
            ) {
                this.closeModal('reserve-modal');
                return; 
            }
        }

        const payload = {
            id: isEditMode ? String(this.#modal.dataset.reservationId) : null,
            nome: formData.nome,
            turma: formData.turma,
            data: selectedDate,
            hrInicio: formData.hrInicio,
            hrFim: formData.hrFim,
            obj: formData.obj
        };

        try {
            const resposta = await fetch("/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!resposta.ok) {
                const msgErro = await resposta.text();
                this.#showError(msgErro || "Erro no servidor ao salvar reserva.");
                return;
            }

            this.#saveSuccess();

        } catch (error) {
            console.error("Erro ao salvar reserva.", error);
            
            this.#showError("Não foi possível conectar ao servidor.");
        }
    }


    #getSelectedDate() {
        if (!this.#modal) return null;
        return this.#modal.getAttribute('data-selected-date');
    }


    #getFormData() {
        return {
            nome: this.#nameInput ? this.#nameInput.value.trim() : "",
            turma: this.#classInput ? this.#classInput.value.trim() : "",
            hrInicio: this.#startTimeInput ? this.#startTimeInput.value.trim() : "",
            hrFim: this.#endTimeInput ? this.#endTimeInput.value.trim() : "",
            obj: this.#purposeInput ? this.#purposeInput.value.trim() : ""
        };
    }


    #validateFormData(data) {
        return (
            data.nome !== "" &&
            data.turma !== "" && 
            data.hrInicio !== "" &&
            data.hrFim !== "" &&
            data.obj !== ""
        );
    }


    #saveSuccess() {
        this.closeModal('reserve-modal');
        
        // Define a flag de preservação para manter o dia atual após o reload programático
        sessionStorage.setItem('preserveDate', 'true');
        
        window.location.reload();
    }
}
