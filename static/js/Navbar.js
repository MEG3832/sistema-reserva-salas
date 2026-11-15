export class Navbar {
    constructor() {
        this.#init();
    }

    async #init() {
        let isAdmin = false;
        try {
            const resp = await fetch('/api/me');
            if (resp.ok) {
                const user = await resp.json();
                isAdmin = user.tipo === 'admin';
            }
        } catch (e) {
            console.warn("Não foi possível verificar permissões do usuário.", e);
        }

        this.#render(isAdmin);
    }

    #render(isAdmin) {
        const navContainer = document.getElementById('navbar-container');
        if (!navContainer) return;

        const currentPath = window.location.pathname;

        const adminLinks = isAdmin ? `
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
        ` : '';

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
                    ${adminLinks}
                    <li>
                        <a href="/login" id="logout-btn">
                            <i class="fa-solid fa-right-from-bracket"></i> Log Out
                        </a>
                    </li>
                </ul>
            </nav>
        `;

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                sessionStorage.clear();
            });
        }
    }
}
