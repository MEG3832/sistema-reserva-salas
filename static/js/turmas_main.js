import { Navbar } from './Navbar.js';
import { TurmasManager } from './TurmasManager.js';
import { ClassModal } from './ClassModal.js';

document.addEventListener('DOMContentLoaded', () => {
    new Navbar();
    new TurmasManager();
});