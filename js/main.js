/* ============================================================
   EL BUEN TRIGO — Interacciones generales del sitio
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Menú hamburguesa (con guardas para no romper en páginas sin el elemento) ---- */
  const hamburger = document.querySelector('[data-hamburger]');
  const nav = document.querySelector('[data-main-nav]');

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('show');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Cierra el menú al elegir una opción (en móvil)
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('show');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Buscador de productos (solo activo si existe #buscador) ---- */
  const buscador = document.getElementById('buscador');
  if (buscador) {
    const tarjetas = document.querySelectorAll('[data-product-card]');
    const sinResultados = document.querySelector('[data-no-results]');

    buscador.addEventListener('input', e => {
      const term = e.target.value.trim().toLowerCase();
      let visibles = 0;

      tarjetas.forEach(card => {
        const nombre = card.dataset.nombre.toLowerCase();
        const coincide = nombre.includes(term);
        card.style.display = coincide ? '' : 'none';
        if (coincide) visibles++;
      });

      if (sinResultados) {
        sinResultados.style.display = visibles === 0 ? 'block' : 'none';
      }
    });
  }

  /* ---- Formulario de contacto: validación accesible + confirmación ---- */
  const form = document.getElementById('contactForm');
  if (form) {
    const status = document.querySelector('[data-form-status]');

    const validarCampo = (field, mensaje) => {
      const wrapper = field.closest('.form-field');
      const valido = field.checkValidity();
      wrapper.classList.toggle('invalid', !valido);
      const errorEl = wrapper.querySelector('.field-error');
      if (errorEl) errorEl.textContent = valido ? '' : mensaje;
      return valido;
    };

    form.addEventListener('submit', e => {
      e.preventDefault();

      const nombre = form.querySelector('#nombre');
      const email = form.querySelector('#email');
      const mensaje = form.querySelector('#mensaje');

      const nombreOk = validarCampo(nombre, 'Escribe tu nombre.');
      const emailOk = validarCampo(email, 'Escribe un correo válido.');
      const mensajeOk = validarCampo(mensaje, 'Cuéntanos tu consulta.');

      if (!(nombreOk && emailOk && mensajeOk)) {
        if (status) { status.textContent = ''; status.classList.remove('show'); }
        return;
      }

      // Nota: este formulario es solo de demostración (no hay backend conectado).
      // Para producción real, conectar a un servicio como Formspree, un backend propio o correo directo.
      if (status) {
        status.textContent = `¡Gracias, ${nombre.value.split(' ')[0]}! Tu mensaje fue recibido. Te responderemos pronto.`;
        status.classList.add('show');
      }
      form.reset();
      form.querySelectorAll('.form-field').forEach(f => f.classList.remove('invalid'));
    });

    // Validación en vivo al salir de cada campo
    ['#nombre', '#email', '#mensaje'].forEach(sel => {
      const field = form.querySelector(sel);
      if (!field) return;
      const mensajes = {
        '#nombre': 'Escribe tu nombre.',
        '#email': 'Escribe un correo válido.',
        '#mensaje': 'Cuéntanos tu consulta.'
      };
      field.addEventListener('blur', () => validarCampo(field, mensajes[sel]));
    });
  }

  /* ---- Año dinámico en el footer ---- */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

});
