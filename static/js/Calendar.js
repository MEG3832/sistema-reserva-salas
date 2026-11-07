
export class Calendar {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #events;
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
        this.#initElements();
        this.#initStates();
        this.#initListeners();

        this.#renderCalendar();
        this.#carregarReservas();
    }


    // Atualiza a data selecionada no modal.
    // Comunicação indireta com ReservationModal pelo HTML.
    updateModalSelection(dateStr) {
        if (this.#modalElement) {
            this.#modalElement.setAttribute(
                'data-selected-date',
                dateStr
            );
        }
    }


    // ==================== MÉTODOS PRIVADOS ====================

    // Inicializa os elementos HTML.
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


    // Inicializa os estados e estruturas de dados.
    #initStates() {
        this.#events = new Map();

    const savedDate = sessionStorage.getItem(
        'calendarSelectedDate'
    );

    if (savedDate) {
        this.#selectedDate = this.#parseDateString(savedDate);

        this.#currentDate = new Date(
            this.#selectedDate.getFullYear(),
            this.#selectedDate.getMonth(),
            1
        );

    } else {
        this.#currentDate = new Date();
        this.#selectedDate = null;
    }

    this.#monthNames = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];
    }


    // Inicializa os listeners dos elementos.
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


    // Navega para o mês anterior.
    #prevMonth() {
        this.#currentDate = new Date(
            this.#currentDate.getFullYear(),
            this.#currentDate.getMonth() - 1,
            1
        );

        this.#renderPrevMonth();
    }


    // Renderiza o mês anterior.
    #renderPrevMonth() {
        this.#resetSelectionPanel();
        this.#renderCalendar();
    }


    // Navega para o próximo mês.
    #nextMonth() {
        this.#currentDate = new Date(
            this.#currentDate.getFullYear(),
            this.#currentDate.getMonth() + 1,
            1
        );

        this.#renderNextMonth();
    }


    // Renderiza o próximo mês.
    #renderNextMonth() {
        this.#resetSelectionPanel();
        this.#renderCalendar();
    }


    // Retorna o calendário para o mês atual.
    #goToday() {
        this.#currentDate = new Date();

        const dateStr = this.#formatDateKey(
            this.#currentDate.getFullYear(),
            this.#currentDate.getMonth() + 1,
            this.#currentDate.getDate()
        );

        this.#daySelection(dateStr);
    }


    // Verifica se a data informada corresponde ao dia atual.
    #isToday(date) {
        const today = new Date();

        return (
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear()
        );
    }


    // Consulta as reservas no servidor.
    async #carregarReservas() {
        try {
            const resposta = await fetch("/api/reservas");

            if (!resposta.ok) {
                throw new Error("Erro ao buscar reservas.");
            }

            const dadosJson = await resposta.json();

            this.#processDataReservas(dadosJson);

            this.#renderCalendar();

            // Recupera a seleção após carregar as reservas.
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


    // Processa as reservas recebidas do servidor.
    // Organiza as reservas em um Map, utilizando a data como chave.
    #processDataReservas(reservas) {
        this.#events.clear();

        reservas.forEach(reserva => {

            const dataChave = reserva.data;

            if (!this.#events.has(dataChave)) {
                this.#events.set(dataChave, []);
            }

            // Armazena o objeto Reserva completo.
            this.#events.get(dataChave).push(reserva);
        });
    }


    // Calcula as informações necessárias para renderizar o calendário.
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


    // Renderiza o cabeçalho do calendário.
    #renderHeader() {
        const year = this.#currentDate.getFullYear();
        const month = this.#currentDate.getMonth();

        if (!this.#monthYearEl) return;

        this.#monthYearEl.textContent =
            `${this.#monthNames[month]} ${year}`;
    }


    // Formata uma data para o padrão YYYY-MM-DD.
    #formatDateKey(year, month, day) {
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }


    // Verifica se uma data corresponde à data selecionada.
    #isSelected(date) {
        if (!this.#selectedDate) return false;

        return (
            date.getDate() === this.#selectedDate.getDate() &&
            date.getMonth() === this.#selectedDate.getMonth() &&
            date.getFullYear() === this.#selectedDate.getFullYear()
        );
    }


    // Renderiza os dias do calendário.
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


        // Dias do mês anterior.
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


        // Dias do mês atual.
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


        // Dias do próximo mês.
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


    // Atualiza o cabeçalho do painel de eventos.
    #updateEventHeader(dateObj) {
        if (!this.#eventDateEl) return;

        this.#eventDateEl.textContent =
            dateObj.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
    }


    // Atualiza a lista de eventos de determinada data.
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
                '<div class="no-events">No events scheduled for this day</div>';
        }
    }


    // Cria o elemento HTML que representa uma reserva.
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

        eventItem.appendChild(eventColor);
        eventItem.appendChild(eventTime);
        eventItem.appendChild(eventText);

        return eventItem;
    }


    // Exibe os eventos de determinada data.
    #showEvents(dateStr) {
        if (!this.#eventPanel) return;

        const dateObj = this.#parseDateString(dateStr);

        this.#updateEventHeader(dateObj);
        this.#updateEventItemsList(dateStr);
    }


    // Adiciona o listener para seleção dos dias.
    #dayClickListeners() {
        if (!this.#daysEl) return;

        // Delegação de eventos: o listener não precisa ser
        // recriado toda vez que o calendário é renderizado.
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


    // Seleciona uma data no calendário.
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


    // Converte uma string YYYY-MM-DD em um objeto Date.
    #parseDateString(dateStr) {
        const [year, month, day] = dateStr.split('-').map(Number);

        return new Date(year, month - 1, day);
    }


    // Limpa a seleção e o painel de eventos.
    #resetSelectionPanel() {
        this.#selectedDate = null;

        sessionStorage.removeItem('calendarSelectedDate');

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
