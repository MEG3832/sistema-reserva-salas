class LoginController {
    constructor() {
        this.#initElements();
        this.#initListeners();
    }

    #emailInput;
    #passwordInput;
    #rememberCheckbox;
    #entrarButton;
    #errorDiv;

    #initElements() {
        this.#emailInput = document.getElementById('email');
        this.#passwordInput = document.getElementById('password');
        this.#rememberCheckbox = document.getElementById('remember-password');
        this.#entrarButton = document.getElementById('entrar-btn');
        this.#errorDiv = document.getElementById('erro-login'); // Atualizado para o novo ID
    }

    #initListeners() {
        if (this.#entrarButton) {
            this.#entrarButton.addEventListener('click', (event) => this.#handleLogin(event));
        }
    }

    #handleLogin(event) {
        event.preventDefault();
        this.#hideError();

        const email = this.#emailInput ? this.#emailInput.value.trim() : '';
        const password = this.#passwordInput ? this.#passwordInput.value.trim() : '';
        const remember = this.#rememberCheckbox ? this.#rememberCheckbox.checked : false;

        if (!email || !password) {
            this.#showError("Por favor, preencha o e-mail e a senha.");
            return;
        }

        // Requisição assíncrona para o backend C/C++ (Crow)
        this.#sendLoginData({ email, password, remember });
    }

    async #sendLoginData(payload) {
        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Credenciais inválidas ou erro no servidor.");
            }

            const data = await response.json();
            
            // Redireciona após login bem-sucedido
            window.location.href = data.redirectUrl || "/dashboard";

        } catch (error) {
            console.error("Erro no login:", error);
            this.#showError("E-mail ou senha incorretos.");
        }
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
}

document.addEventListener('DOMContentLoaded', () => {
    new LoginController();
});