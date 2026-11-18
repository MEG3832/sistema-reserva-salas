export class Calendar {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #events;
    #currentUser;
    #currentDate;
    #selectedDate;
    #monthNames;

    #monthYearEl;
    #daysEl;
    #eventPanel;
    #eventDateEl;
    #eventListEl;

    #prevMonthBtn;
    #nextMonthBtn;
    #todayBtn;

    #modalElement;


    // ==================== MÉTODOS PÚBLICOS ====================

    constructor() {
        this.#currentUser = null;
        this.#initElements();
        this.#initStates();
        this.#initListeners();

        this.#renderCalendar();
        this.#carregarUsuarioAtual();
        this.#carregarReservas();
    }


    // Atualiza a data selecionada no modal.
    updateModalSelection(dateStr) {
        if (this.#modalElement) {
            this.#modalElement.setAttribute(
                'data-selected-date',
                dateStr
            );
        }
    }


    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#monthYearEl = document.getElementById('month-year');
        this.#daysEl = document.getElementById('days');

        this.#eventPanel = document.getElementById('event-panel');
        this.#eventDateEl = document.getElementById('event-date');
        this.#eventListEl = document.getElementById('event-list');

        this.#prevMonthBtn = document.getElementById('prev-month');
        this.#nextMonthBtn = document.getElementById('next-month');
        this.#todayBtn = document.getElementById('today-btn');

        this.#modalElement = document.getElementById('reserve-modal');
    }


    // Inicializa os estados e estruturas de dados com controlo de refresh
    #initStates() {
        this.#events = new Map();

        const preserve = sessionStorage.getItem('preserveDate');
        const savedDate = sessionStorage.getItem('calendarSelectedDate');

        // Só mantém a data selecionada se a flag 'preserveDate' estiver ativa (veio de uma ação)
        if (preserve === 'true' && savedDate) {
            this.#selectedDate = this.#parseDateString(savedDate);

            this.#currentDate = new Date(
                this.#selectedDate.getFullYear(),
                this.#selectedDate.getMonth(),
                1
            );

            // Consome a flag para que o próximo refresh manual volte para hoje
            sessionStorage.removeItem('preserveDate');

        } else {
            // Refresh normal, recompile ou nova sessão: volta para o dia de hoje
            sessionStorage.removeItem('calendarSelectedDate');
            sessionStorage.removeItem('preserveDate');

            this.#currentDate = new Date();
            this.#selectedDate = null;
        }

        this.#monthNames = [
            "Janeiro", "Fevereiro", "Março",
            "Abril", "Maio", "Junho",
            "Julho", "Agosto", "Setembro",
            "Outubro", "Novembro", "Dezembro"
        ];
    }


    #initListeners() {
        if (this.#prevMonthBtn) {
            this.#prevMonthBtn.addEventListener(
                'click',
                () => this.#prevMonth()
            );
        }

        if (this.#nextMonthBtn) {
            this.#nextMonthBtn.addEventListener(
                'click',
                () => this.#nextMonth()
            );
        }

        if (this.#todayBtn) {
            this.#todayBtn.addEventListener(
                'click',
                () => this.#goToday()
            );
        }

        this.#dayClickListeners();
    }


    #prevMonth() {
        this.#currentDate = new Date(
            this.#currentDate.getFullYear(),
            this.#currentDate.getMonth() - 1,
            1
        );

        this.#renderPrevMonth();
    }


    #renderPrevMonth() {
        this.#resetSelectionPanel();
        this.#renderCalendar();
    }


    #nextMonth() {
        this.#currentDate = new Date(
            this.#currentDate.getFullYear(),
            this.#currentDate.getMonth() + 1,
            1
        );

        this.#renderNextMonth();
    }


    #renderNextMonth() {
        this.#resetSelectionPanel();
        this.#renderCalendar();
    }


    #goToday() {
        this.#currentDate = new Date();

        const dateStr = this.#formatDateKey(
            this.#currentDate.getFullYear(),
            this.#currentDate.getMonth() + 1,
            this.#currentDate.getDate()
        );

        this.#daySelection(dateStr);
    }


    #isToday(date) {
        const today = new Date();

        return (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        );
    }


    async #carregarReservas() {
        try {
            const resposta = await fetch("/api/reservas");

            if (!resposta.ok) {
                throw new Error("Erro ao buscar reservas.");
            }

            const dadosJson = await resposta.json();

            this.#processDataReservas(dadosJson);

            this.#renderCalendar();

            if (this.#selectedDate) {
                const dateStr = this.#formatDateKey(
                    this.#selectedDate.getFullYear(),
                    this.#selectedDate.getMonth() + 1,
                    this.#selectedDate.getDate()
                );

                this.updateModalSelection(dateStr);
                this.#showEvents(dateStr);
            }
        } catch (error) {
            console.error(
                "Erro ao buscar reservas no servidor.",
                error
            );
        }
    }

    async #carregarUsuarioAtual() {
        try {
            const resp = await fetch('/api/me');
            if (resp.ok) {
                this.#currentUser = await resp.json();
            }
        } catch (e) {
            console.warn("Erro ao carregar usuário atual.", e);
        }
    }


    #processDataReservas(reservas) {
        this.#events.clear();

        reservas.forEach(reserva => {
            const dataChave = reserva.data;

            if (!this.#events.has(dataChave)) {
                this.#events.set(dataChave, []);
            }

            this.#events.get(dataChave).push(reserva);
        });

        this.#events.forEach((listaEventos) => {
            listaEventos.sort((a, b) => {
                return a.hrInicio.localeCompare(b.hrInicio);
            });
        });
    }


    #calculateData() {
        const year = this.#currentDate.getFullYear();
        const month = this.#currentDate.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const prevLastDay = new Date(year, month, 0);

        return {
            year,
            month,
            firstDayIndex: firstDay.getDay(),
            lastDay: lastDay.getDate(),
            lastDayIndex: lastDay.getDay(),
            prevLastDay: prevLastDay.getDate(),
            nextDays: 6 - lastDay.getDay()
        };
    }


    #renderHeader() {
        const year = this.#currentDate.getFullYear();
        const month = this.#currentDate.getMonth();

        if (!this.#monthYearEl) return;

        this.#monthYearEl.textContent =
            `${this.#monthNames[month]} ${year}`;
    }


    #formatDateKey(year, month, day) {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }


    #isSelected(date) {
        if (!this.#selectedDate) return false;

        return (
            date.getDate() === this.#selectedDate.getDate() &&
            date.getMonth() === this.#selectedDate.getMonth() &&
            date.getFullYear() === this.#selectedDate.getFullYear()
        );
    }


    #renderCalendar() {
        if (!this.#daysEl) return;

        const data = this.#calculateData();

        const {
            year,
            month,
            firstDayIndex,
            lastDay,
            prevLastDay,
            nextDays
        } = data;

        this.#renderHeader();

        this.#daysEl.innerHTML = '';

        for (let i = firstDayIndex; i > 0; i--) {
            const day = prevLastDay - i + 1;
            const date = new Date(year, month - 1, day);
            const dateKey = this.#formatDateKey(
                date.getFullYear(),
                date.getMonth() + 1,
                date.getDate()
            );

            const dayCell = document.createElement('div');
            dayCell.classList.add('day', 'other-month');

            if (this.#events.has(dateKey)) {
                dayCell.classList.add('has-events');
            }

            dayCell.textContent = day;
            this.#daysEl.appendChild(dayCell);
        }

        for (let i = 1; i <= lastDay; i++) {
            const date = new Date(year, month, i);
            const dateKey = this.#formatDateKey(
                year,
                month + 1,
                i
            );

            const dayCell = document.createElement('div');
            dayCell.classList.add('day');
            dayCell.textContent = i;
            dayCell.setAttribute('data-date', dateKey);

            if (this.#isToday(date)) {
                dayCell.classList.add('today');
            }

            if (this.#isSelected(date)) {
                dayCell.classList.add('selected');
            }

            if (this.#events.has(dateKey)) {
                dayCell.classList.add('has-events');
            }

            this.#daysEl.appendChild(dayCell);
        }

        for (let i = 1; i <= nextDays; i++) {
            const date = new Date(year, month + 1, i);
            const dateKey = this.#formatDateKey(
                date.getFullYear(),
                date.getMonth() + 1,
                date.getDate()
            );

            const dayCell = document.createElement('div');
            dayCell.classList.add('day', 'other-month');

            if (this.#events.has(dateKey)) {
                dayCell.classList.add('has-events');
            }

            dayCell.textContent = i;
            this.#daysEl.appendChild(dayCell);
        }
    }


    #updateEventHeader(dateObj) {
        if (!this.#eventDateEl) return;

        this.#eventDateEl.textContent =
            dateObj.toLocaleDateString('pt-BR', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
    }


    #updateEventItemsList(dateStr) {
        if (!this.#eventListEl) return;

        this.#eventListEl.innerHTML = '';

        const events = this.#events.get(dateStr);

        if (events && events.length > 0) {
            events.forEach(reserva => {
                const eventElement = this.#createEvent(reserva);
                this.#eventListEl.appendChild(eventElement);
            });
        } else {
            this.#eventListEl.innerHTML =
                '<div class="no-events">Nenhum evento foi marcado nesse dia</div>';
        }
    }


    #createEvent(reserva) {
        const eventItem = document.createElement('div');
        eventItem.className = 'event-item';

        const eventColor = document.createElement('div');
        eventColor.className = 'event-color';

        const eventTime = document.createElement('div');
        eventTime.className = 'event-time';
        eventTime.textContent =
            `${reserva.hrInicio} - ${reserva.hrFim}`;

        const eventText = document.createElement('div');
        eventText.className = 'event-text';
        eventText.textContent = reserva.nome;

        const eventArrow = document.createElement('i');
        eventArrow.className = "fa-solid fa-right-long event-arrow";

        eventItem.appendChild(eventColor);
        eventItem.appendChild(eventTime);
        eventItem.appendChild(eventText);
        eventItem.appendChild(eventArrow);

        eventItem.addEventListener('click', () => {
            this.#openEditModal(reserva);
        });

        return eventItem;
    }


    #openEditModal(reserva) {
        const modal = document.getElementById('reserve-modal');
        
        const modalTitle = modal.querySelector('.reserve-title');
        const modalActions = modal.querySelector('.modal-actions');
        const salvarBtn = document.getElementById('salvar-btn');
        const excluirBtn = document.getElementById('excluir-btn');
        
        const nomeInput = document.getElementById('nome');
        const turmaInput = document.getElementById('turma');
        const hrInInput = document.getElementById('hr_in');
        const hrFimInput = document.getElementById('hr_fim');
        const objetivoInput = document.getElementById('objetivo');

        if (nomeInput) nomeInput.value = reserva.nome || '';
        if (turmaInput) turmaInput.value = reserva.turma || '';
        if (hrInInput) hrInInput.value = reserva.hrInicio || '';
        if (hrFimInput) hrFimInput.value = reserva.hrFim || '';
        if (objetivoInput) objetivoInput.value = reserva.obj || reserva.objetivo || '';

        const isAdmin = this.#currentUser?.tipo === 'admin';
        const isOwner = this.#currentUser && reserva.userId &&
                        String(reserva.userId) === String(this.#currentUser.id);
        const podeModificar = isAdmin || isOwner;

        [nomeInput, turmaInput, hrInInput, hrFimInput, objetivoInput].forEach(input => {
            if (input) input.disabled = !podeModificar;
        });

        if (podeModificar) {
            if (modalTitle) modalTitle.textContent = "Editar Reserva";
            if (modalActions) modalActions.style.display = "";
            if (salvarBtn) {
                salvarBtn.textContent = "Atualizar";
                salvarBtn.style.display = "block";
            }
            if (excluirBtn) excluirBtn.style.display = "block";
        } else {
            if (modalTitle) modalTitle.textContent = "Detalhes da Reserva";
            if (modalActions) modalActions.style.display = "none";
            if (salvarBtn) salvarBtn.style.display = "none";
            if (excluirBtn) excluirBtn.style.display = "none";
        }

        modal.dataset.reservationId = reserva.id || '';
        modal.setAttribute('data-is-edit', 'true');
        modal.setAttribute('data-orig-nome', reserva.nome || '');
        modal.setAttribute('data-orig-turma', reserva.turma || '');
        modal.setAttribute('data-orig-hrin', reserva.hrInicio || '');
        modal.setAttribute('data-orig-hrfim', reserva.hrFim || '');
        modal.setAttribute('data-orig-obj', reserva.obj || reserva.objetivo || '');

        modal.showModal();

    }


    #showEvents(dateStr) {
        if (!this.#eventPanel) return;

        const dateObj = this.#parseDateString(dateStr);

        this.#updateEventHeader(dateObj);
        this.#updateEventItemsList(dateStr);
    }


    #dayClickListeners() {
        if (!this.#daysEl) return;

        this.#daysEl.addEventListener('click', (event) => {
            const dayCell = event.target.closest('.day');

            if (!dayCell || dayCell.classList.contains('other-month')) {
                return;
            }

            const dateStr = dayCell.getAttribute('data-date');

            if (dateStr) {
                this.#daySelection(dateStr);
            }
        });
    }


    #daySelection(dateStr) {
        this.#selectedDate = this.#parseDateString(dateStr);

        sessionStorage.setItem(
            'calendarSelectedDate',
            dateStr
        );

        this.updateModalSelection(dateStr);
        this.#renderCalendar();
        this.#showEvents(dateStr);
    }


    #parseDateString(dateStr) {
        const [year, month, day] = dateStr.split('-').map(Number);

        return new Date(year, month - 1, day);
    }


    #resetSelectionPanel() {
        this.#selectedDate = null;

        sessionStorage.removeItem('calendarSelectedDate');
        sessionStorage.removeItem('preserveDate');

        if (this.#modalElement) {
            this.#modalElement.removeAttribute('data-selected-date');
        }

        if (this.#eventDateEl) {
            this.#eventDateEl.textContent = 'Select a date';
        }

        if (this.#eventListEl) {
            this.#eventListEl.innerHTML =
                '<div class="no-events">Select a date with events to view them here</div>';
        }
    }
}
