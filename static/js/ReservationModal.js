
export class ReservationModal {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #modal;
    #openButtons;
    #closeButtons;
    #saveButton;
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


    // Abre o modal informado.
    openModal(modalId) {
        const targetModal = document.getElementById(modalId);

        if (targetModal) {
            targetModal.showModal();
        }
    }


    // Fecha o modal informado.
    closeModal(modalId) {
        const targetModal = document.getElementById(modalId);

        if (targetModal) {
            this.#clearForm();
            this.#hideError();

            targetModal.close();
        }
    }


    // ==================== MÉTODOS PRIVADOS ====================

    // Inicializa os elementos HTML.
    #initElements() {
        this.#openButtons = document.querySelectorAll('.open-modal');
        this.#closeButtons = document.querySelectorAll('.close-modal');

        this.#modal = document.getElementById('reserve-modal');

        this.#saveButton = document.getElementById('salvar-btn');
        this.#errorDiv = document.getElementById('erro_reserva');

        this.#nameInput = document.getElementById('nome');
        this.#classInput = document.getElementById('turma');

        this.#startTimeInput = document.getElementById('hr_in');
        this.#endTimeInput = document.getElementById('hr_fim');

        this.#purposeInput = document.getElementById('objetivo');
    }


    // Inicializa os listeners dos elementos.
    #initListeners() {
        this.#openListeners();
        this.#closeListeners();
        this.#escapeKeyGuard();
        this.#saveListener();
    }


    // Adiciona os listeners para abertura do modal.
    #openListeners() {
        this.#openButtons.forEach(button => {

            button.addEventListener('click', () => {

                const modalId = button.getAttribute('data-modal');

                this.openModal(modalId);
            });
        });
    }


    // Adiciona os listeners para fechamento do modal.
    #closeListeners() {
        this.#closeButtons.forEach(button => {

            button.addEventListener('click', () => {

                const modalId = button.getAttribute('data-modal');

                this.closeModal(modalId);
            });
        });
    }


    // Impede o fechamento do modal pela tecla Escape.
    #escapeKeyGuard() {
        if (this.#modal) {

            this.#modal.addEventListener('keydown', (event) => {

                if (event.key === 'Escape') {
                    event.preventDefault();
                }
            });
        }
    }


    // Adiciona o listener do botão de salvar.
    #saveListener() {
        if (this.#saveButton) {

            this.#saveButton.addEventListener(
                'click',
                (event) => this.#save(event)
            );
        }
    }


    // Limpa os campos do formulário.
    #clearForm() {
        if (this.#nameInput) {
            this.#nameInput.value = "";
        }

        if (this.#classInput) {
            this.#classInput.value = "";
        }

        if (this.#startTimeInput) {
            this.#startTimeInput.value = "";
        }

        if (this.#endTimeInput) {
            this.#endTimeInput.value = "";
        }

        if (this.#purposeInput) {
            this.#purposeInput.value = "";
        }
    }


    // Exibe uma mensagem de erro.
    #showError(message) {
        if (this.#errorDiv) {
            this.#errorDiv.textContent = message;
            this.#errorDiv.style.display = "block";
        }
    }


    // Oculta a mensagem de erro.
    #hideError() {
        if (this.#errorDiv) {
            this.#errorDiv.style.display = "none";
        }
    }


    // Coleta os dados, valida e envia a reserva.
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

        const payload = this.#buildReservationPayload(
            formData,
            selectedDate
        );

        try {
            await this.#sendReservation(payload);

            this.#saveSuccess();

        } catch (error) {
            console.error(
                "Erro ao salvar reserva.",
                error
            );

            this.#showError(
                "Não foi possível conectar ao servidor."
            );
        }
    }


    // Obtém a data selecionada no calendário.
    // Comunicação indireta com Calendar pelo HTML.
    #getSelectedDate() {
        if (!this.#modal) return null;

        return this.#modal.getAttribute('data-selected-date');
    }


    // Recolhe os dados preenchidos no formulário.
    #getFormData() {
        return {
            nome: this.#nameInput
                ? this.#nameInput.value.trim()
                : "",

            turma: this.#classInput
                ? this.#classInput.value.trim()
                : "",

            hrInicio: this.#startTimeInput
                ? this.#startTimeInput.value.trim()
                : "",

            hrFim: this.#endTimeInput
                ? this.#endTimeInput.value.trim()
                : "",

            obj: this.#purposeInput
                ? this.#purposeInput.value.trim()
                : ""
        };
    }


    // Verifica se todos os campos foram preenchidos.
    #validateFormData(data) {
        return (
            data.nome !== "" &&
            data.turma !== "" &&
            data.hrInicio !== "" &&
            data.hrFim !== "" &&
            data.obj !== ""
        );
    }


    // Monta o objeto que será enviado ao servidor.
    #buildReservationPayload(data, date) {
        return {
            nome: data.nome,
            turma: data.turma,
            data: date,
            hrInicio: data.hrInicio,
            hrFim: data.hrFim,
            obj: data.obj
        };
    }


    // Envia os dados da reserva ao backend.
    async #sendReservation(payload) {
        const resposta = await fetch("/", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(payload)
        });

        if (!resposta.ok) {
            throw new Error(
                "Erro no servidor ao salvar reserva."
            );
        }

        return resposta;
    }


    // Finaliza o processo após salvar a reserva.
    #saveSuccess() {
        this.closeModal('reserve-modal');

        window.location.reload();
    }
}
