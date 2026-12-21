// Constantes inmutables del dominio
const CREDITO_INICIAL = 5000;

const USUARIOS_VALIDOS = Object.freeze({
  usuario1: "password123",
  admin: "adminpass"
});

// Estado global controlado de la aplicación
let creditoDisponible = CREDITO_INICIAL;
let usuarioLogueado = false;
let usuarioActual = "";
const historialPagos = [];

// Referencias del DOM (asignadas al cargar el documento)
let loginSection;
let loginForm;
let usernameInput;
let passwordInput;
let loginFeedback;
let dashboard;
let usuarioActivoEl;
let creditoInicialEl;
let creditoEl;
let totalPagadoEl;
let montoPagoInput;
let pagarBtn;
let logoutBtn;
let pagoFeedback;
let historialListEl;
let barraProgresoEl;
let barraProgresoFillEl;
let porcentajeTextoEl;

function mostrarMensaje(elemento, mensaje, tipo = "success") {
  elemento.textContent = mensaje;
  elemento.classList.remove("is-success", "is-error");
  elemento.classList.add("is-visible", tipo === "error" ? "is-error" : "is-success");
}

function limpiarMensaje(elemento) {
  elemento.textContent = "";
  elemento.classList.remove("is-visible", "is-success", "is-error");
}

function formatearUSD(cantidad) {
  const esEntero = Number.isInteger(cantidad);
  return `$${esEntero ? cantidad : cantidad.toFixed(2)} USD`;
}

function calcularPorcentajePagado(creditoRestante) {
  const porcentaje = ((CREDITO_INICIAL - creditoRestante) / CREDITO_INICIAL) * 100;
  return Math.max(0, Math.min(100, porcentaje));
}

function mostrarCredito() {
  const montoPagado = CREDITO_INICIAL - creditoDisponible;
  const porcentajePagado = calcularPorcentajePagado(creditoDisponible);
  const porcentajeRedondeado = Number(porcentajePagado.toFixed(2));

  creditoInicialEl.textContent = formatearUSD(CREDITO_INICIAL);
  creditoEl.textContent = formatearUSD(creditoDisponible);
  totalPagadoEl.textContent = formatearUSD(montoPagado);

  barraProgresoFillEl.style.width = `${porcentajePagado}%`;
  barraProgresoEl.setAttribute("aria-valuenow", String(porcentajeRedondeado));
  porcentajeTextoEl.textContent = `${porcentajeRedondeado}%`;
}

function renderizarHistorial() {
  historialListEl.innerHTML = "";

  if (historialPagos.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "history-empty";
    vacio.textContent = "Aún no se han registrado pagos.";
    historialListEl.appendChild(vacio);
    return;
  }

  historialPagos.forEach((pago, indice) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const detalle = document.createElement("span");
    detalle.textContent = `Pago #${indice + 1} — Fecha: ${pago.fecha}`;

    const monto = document.createElement("strong");
    monto.textContent = formatearUSD(pago.monto);

    item.appendChild(detalle);
    item.appendChild(monto);
    historialListEl.appendChild(item);
  });
}

function iniciarSesion(evento) {
  if (evento) {
    evento.preventDefault();
  }

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (
    Object.prototype.hasOwnProperty.call(USUARIOS_VALIDOS, username) &&
    USUARIOS_VALIDOS[username] === password
  ) {
    usuarioLogueado = true;
    usuarioActual = username;

    loginSection.style.display = "none";
    dashboard.style.display = "block";
    pagarBtn.disabled = false;

    usuarioActivoEl.textContent = `Sesión iniciada como: ${usuarioActual}`;
    limpiarMensaje(loginFeedback);
    limpiarMensaje(pagoFeedback);
    passwordInput.value = "";

    mostrarCredito();
    renderizarHistorial();
  } else {
    usuarioLogueado = false;
    usuarioActual = "";
    dashboard.style.display = "none";
    pagarBtn.disabled = true;
    mostrarMensaje(loginFeedback, "Usuario o contraseña incorrectos. Inténtalo de nuevo.", "error");
  }
}

function cerrarSesion() {
  usuarioLogueado = false;
  usuarioActual = "";
  dashboard.style.display = "none";
  loginSection.style.display = "block";
  pagarBtn.disabled = true;
  passwordInput.value = "";
  montoPagoInput.value = "";
  limpiarMensaje(pagoFeedback);
}

function realizarPago() {
  if (!usuarioLogueado) {
    mostrarMensaje(pagoFeedback, "Debes iniciar sesión antes de realizar un pago.", "error");
    return;
  }

  const pago = Number(montoPagoInput.value);

  if (!Number.isFinite(pago) || pago <= 0) {
    mostrarMensaje(pagoFeedback, "Ingresa un monto válido mayor a 0.", "error");
    return;
  }

  if (pago > creditoDisponible) {
    mostrarMensaje(pagoFeedback, "Fondos insuficientes para realizar el pago.", "error");
    return;
  }

  creditoDisponible = Number((creditoDisponible - pago).toFixed(2));

  historialPagos.push({
    fecha: new Date().toLocaleDateString(),
    monto: pago
  });

  mostrarCredito();
  renderizarHistorial();
  montoPagoInput.value = "";

  mostrarMensaje(
    pagoFeedback,
    `Pago realizado con éxito. Nuevo saldo: ${formatearUSD(creditoDisponible)}`,
    "success"
  );
}

function inicializarApp() {
  loginSection = document.getElementById("loginSection");
  loginForm = document.getElementById("loginForm");
  usernameInput = document.getElementById("username");
  passwordInput = document.getElementById("password");
  loginFeedback = document.getElementById("loginFeedback");
  dashboard = document.getElementById("dashboard");
  usuarioActivoEl = document.getElementById("usuarioActivo");
  creditoInicialEl = document.getElementById("creditoInicialTexto");
  creditoEl = document.getElementById("credito");
  totalPagadoEl = document.getElementById("totalPagadoTexto");
  montoPagoInput = document.getElementById("montoPago");
  pagarBtn = document.getElementById("pagarBtn");
  logoutBtn = document.getElementById("logoutBtn");
  pagoFeedback = document.getElementById("pagoFeedback");
  historialListEl = document.getElementById("historialPagos");
  barraProgresoEl = document.getElementById("barraProgreso");
  barraProgresoFillEl = document.getElementById("barraProgresoFill");
  porcentajeTextoEl = document.getElementById("porcentajeTexto");

  dashboard.style.display = "none";
  pagarBtn.disabled = true;

  loginForm.addEventListener("submit", iniciarSesion);
  pagarBtn.addEventListener("click", realizarPago);
  logoutBtn.addEventListener("click", cerrarSesion);

  mostrarCredito();
  renderizarHistorial();
}

document.addEventListener("DOMContentLoaded", inicializarApp);