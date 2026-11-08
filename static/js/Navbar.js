export class Navbar {
    constructor() {
        this.#render();
    }

    #render() {
        const navContainer = document.getElementById('navbar-container');
        if (!navContainer) return;

        // Descobre em qual página o utilizador está para marcar o link como 'active'
        const currentPath = window.location.pathname;

        navContainer.innerHTML = `
            <nav class="navbar">
                <div class="logo">
                    <img src="static/simbolo_escola_navbar.jpeg" alt="Símbolo Escola Francisco Derosso">
                </div>
                <ul class="nav-links">
                    <li>
                        <a href="/" class="${currentPath === '/' || currentPath === '/index.html' ? 'active' : ''}">
                            Calendário
                        </a>
                    </li>
                    <li>
                        <a href="/turmas" class="${currentPath.includes('turmas') ? 'active' : ''}">
                            Turmas
                        </a>
                    </li>
                    <li>
                        <a href="/usuarios" class="${currentPath.includes('usuarios') ? 'active' : ''}">
                            Usuários
                        </a>
                    </li>
                    <li>
                        <a href="/login" id="logout-btn">
                            <i class="fa-solid fa-right-from-bracket"></i> Log Out
                        </a>
                    </li>
                </ul>
            </nav>
        `;

        // Lógica do botão de Log Out para limpar a sessão
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                sessionStorage.clear();
            });
        }
    }
}