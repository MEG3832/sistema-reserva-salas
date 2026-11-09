import { ClassModal } from './ClassModal.js';

export class TurmasManager {

    // ==================== ATRIBUTOS PRIVADOS ====================

    #turmas;
    #turmasListEl;
    #searchInput;
    #classModal;

    // ==================== MÉTODOS PÚBLICOS ====================

    constructor() {
        this.#classModal = new ClassModal();
        this.#initElements();
        this.#initListeners();
        this.#carregarTurmas();
    }

    // ==================== MÉTODOS PRIVADOS ====================

    #initElements() {
        this.#turmasListEl = document.getElementById('class-list');
        this.#searchInput = document.getElementById('search-input');
    }

    #initListeners() {
        if (this.#searchInput) {
            this.#searchInput.addEventListener('input', (e) => {
                const termo = e.target.value.toLowerCase();
                this.#filtrarTurmas(termo);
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
                { id: 4, turma: "6º Ano A", turno: "Tarde", sala: "Sala 04" }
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

        // Delega a abertura do modal de edição para a classe ClassModal
        turmaItem.addEventListener('click', () => {
            this.#classModal.openEditModal(turmaObj);
        });

        return turmaItem;
    }
}