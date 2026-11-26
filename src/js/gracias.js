import '@fortawesome/fontawesome-free/css/all.min.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/layout.css';
import '../styles/components.css';

const params = new URLSearchParams(window.location.search);
const status = params.get('status');
const titleEl = document.querySelector('#thanks-title');
const textEl = document.querySelector('#thanks-text');

if (status === 'pending' && titleEl && textEl) {
  titleEl.textContent = 'Tu pago está en proceso';
  textEl.textContent =
    'Estamos esperando la confirmación de tu operación (por ejemplo OXXO o transferencia). Apenas se acredite te notificaremos por correo.';
}
