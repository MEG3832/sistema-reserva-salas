import { Navbar } from './Navbar.js';
import { UsuariosManager } from './UsuariosManager.js';
import { UserModal } from './UserModal.js';

document.addEventListener('DOMContentLoaded', () => {
    new Navbar();
    new UsuariosManager();
});