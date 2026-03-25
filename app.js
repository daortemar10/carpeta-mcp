// ===== ESTADO GLOBAL =====
let servicioSeleccionado = null;
let precioSeleccionado = 0;
let whatsappURL = '';

const NUMERO_WHATSAPP = '51924224021'; // Número del negocio (Perú)

// ===== SELECCIONAR SERVICIO DESDE TARJETA =====
function elegirServicioCard(nombre, precio) {
  servicioSeleccionado = nombre;
  precioSeleccionado = precio;

  // Sincronizar con el select del formulario
  const select = document.getElementById('servicio-select');
  for (let opt of select.options) {
    if (opt.value.startsWith(nombre + '|')) {
      select.value = opt.value;
      break;
    }
  }

  // Marcar visualmente la tarjeta
  document.querySelectorAll('.card').forEach(c => c.classList.remove('card-activa'));
  event.currentTarget.classList.add('card-activa');

  // Scroll al formulario
  document.getElementById('reservar').scrollIntoView({ behavior: 'smooth' });
  actualizarResumen();
}

// ===== SELECCIONAR SERVICIO DESDE EL SELECT DEL FORMULARIO =====
function seleccionarServicioForm() {
  const select = document.getElementById('servicio-select');
  const val = select.value;

  if (!val) {
    servicioSeleccionado = null;
    precioSeleccionado = 0;
    document.getElementById('resumen').style.display = 'none';
    return;
  }

  const [nombre, precio] = val.split('|');
  servicioSeleccionado = nombre;
  precioSeleccionado = parseInt(precio);

  // Sincronizar tarjetas
  document.querySelectorAll('.card').forEach(c => c.classList.remove('card-activa'));

  actualizarResumen();
}

// ===== ACTUALIZAR RESUMEN =====
function actualizarResumen() {
  const fecha = document.getElementById('fecha').value;
  const hora = document.getElementById('hora').value;
  const resumen = document.getElementById('resumen');

  if (servicioSeleccionado) {
    resumen.style.display = 'block';
    document.getElementById('resumen-servicio').textContent = `🛁 Servicio: ${servicioSeleccionado}`;
    document.getElementById('resumen-precio').textContent = `💰 Total: S/ ${precioSeleccionado}`;

    if (fecha && hora) {
      const fechaFormateada = new Date(fecha + 'T00:00:00').toLocaleDateString('es-PE', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      });
      document.getElementById('resumen-fecha').textContent = `📅 ${fechaFormateada} a las ${hora}`;
    } else {
      document.getElementById('resumen-fecha').textContent = '📅 Fecha y hora por confirmar';
    }
  }
}

// Escuchar cambios en fecha y hora para actualizar resumen
document.getElementById('fecha').addEventListener('change', actualizarResumen);
document.getElementById('hora').addEventListener('change', actualizarResumen);

// ===== CONFIRMAR RESERVA =====
function confirmarReserva() {
  const nombre = document.getElementById('nombre').value.trim();
  const telefono = document.getElementById('telefono').value.trim();
  const vehiculo = document.getElementById('vehiculo').value;
  const fecha = document.getElementById('fecha').value;
  const hora = document.getElementById('hora').value;

  // Validaciones
  if (!nombre) return mostrarError('nombre', 'Ingresa tu nombre');
  if (!telefono) return mostrarError('telefono', 'Ingresa tu teléfono');
  if (!vehiculo) return mostrarError('vehiculo', 'Selecciona tu tipo de vehículo');
  if (!servicioSeleccionado) return mostrarError('servicio-select', 'Selecciona un servicio');
  if (!fecha) return mostrarError('fecha', 'Selecciona una fecha');
  if (!hora) return mostrarError('hora', 'Selecciona una hora');

  // Validar que la fecha no sea pasada
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fechaElegida = new Date(fecha + 'T00:00:00');
  if (fechaElegida < hoy) {
    return mostrarError('fecha', 'La fecha no puede ser en el pasado');
  }

  const fechaFormateada = fechaElegida.toLocaleDateString('es-PE', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  // Armar mensaje de WhatsApp
  const mensaje =
    `🚗 *NUEVA RESERVA - AquaShine*\n\n` +
    `👤 *Cliente:* ${nombre}\n` +
    `📱 *Teléfono:* ${telefono}\n` +
    `🚙 *Vehículo:* ${vehiculo}\n` +
    `🛁 *Servicio:* ${servicioSeleccionado}\n` +
    `💰 *Precio:* S/ ${precioSeleccionado}\n` +
    `📅 *Fecha:* ${fechaFormateada}\n` +
    `🕐 *Hora:* ${hora}\n\n` +
    `_Reserva realizada desde la web AquaShine_`;

  whatsappURL = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;

  // Mostrar modal con resumen
  document.getElementById('modal-msg').innerHTML =
    `Se enviará la reserva de <strong>${servicioSeleccionado}</strong> para el 
    <strong>${fechaFormateada}</strong> a las <strong>${hora}</strong> 
    al número del negocio por WhatsApp.`;

  document.getElementById('modal').classList.add('show');
  limpiarErrores();
}

// ===== ABRIR WHATSAPP =====
function abrirWhatsApp() {
  if (whatsappURL) {
    window.open(whatsappURL, '_blank');
    cerrarModal();
  }
}

// ===== CERRAR MODAL =====
function cerrarModal() {
  document.getElementById('modal').classList.remove('show');
  limpiarFormulario();
}

// ===== UTILIDADES =====
function mostrarError(campoId, mensaje) {
  const campo = document.getElementById(campoId);
  campo.style.borderColor = '#ff4d6d';
  campo.style.boxShadow = '0 0 0 3px rgba(255,77,109,0.2)';

  let errorEl = document.getElementById('error-' + campoId);
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.id = 'error-' + campoId;
    errorEl.style.cssText = 'color:#ff4d6d; font-size:0.78rem; margin-top:4px; display:block;';
    campo.parentNode.insertBefore(errorEl, campo.nextSibling);
  }
  errorEl.textContent = '⚠ ' + mensaje;
  campo.focus();

  setTimeout(() => {
    campo.style.borderColor = '';
    campo.style.boxShadow = '';
    if (errorEl) errorEl.remove();
  }, 3000);
}

function limpiarErrores() {
  document.querySelectorAll('input, select').forEach(el => {
    el.style.borderColor = '';
    el.style.boxShadow = '';
  });
  document.querySelectorAll('[id^="error-"]').forEach(el => el.remove());
}

function limpiarFormulario() {
  document.getElementById('nombre').value = '';
  document.getElementById('telefono').value = '';
  document.getElementById('vehiculo').value = '';
  document.getElementById('fecha').value = '';
  document.getElementById('hora').value = '';
  document.getElementById('servicio-select').value = '';
  document.querySelectorAll('.card').forEach(c => c.classList.remove('card-activa'));
  document.getElementById('resumen').style.display = 'none';
  servicioSeleccionado = null;
  precioSeleccionado = 0;
  whatsappURL = '';
}

// Cerrar modal al hacer click fuera
document.getElementById('modal').addEventListener('click', function (e) {
  if (e.target === this) cerrarModal();
});

// Fecha mínima: hoy
const inputFecha = document.getElementById('fecha');
const hoy = new Date().toISOString().split('T')[0];
inputFecha.min = hoy;
