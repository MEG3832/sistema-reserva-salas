import { Calendar } from './Calendar.js';
import { ReservationModal } from './ReservationModal.js';
import { Navbar } from './Navbar.js';

document.addEventListener('DOMContentLoaded', () => {
    new Navbar();
    new Calendar();
    new ReservationModal();
});