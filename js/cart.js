/* ============================================================
   EL BUEN TRIGO — Carrito de compras
   Persiste en localStorage para que funcione entre páginas.
   ============================================================ */

const CART_KEY = 'elbuentrigo_cart';

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('No se pudo leer el carrito:', e);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {
    console.error('No se pudo guardar el carrito:', e);
  }
  updateCartBadge();
}

function addToCart(nombre, precio, cantidad) {
  const cart = getCart();
  const existente = cart.find(item => item.nombre === nombre);
  if (existente) {
    existente.cantidad += cantidad;
  } else {
    cart.push({ nombre, precio, cantidad });
  }
  saveCart(cart);
}

function removeFromCart(nombre) {
  const cart = getCart().filter(item => item.nombre !== nombre);
  saveCart(cart);
}

function setCantidad(nombre, cantidad) {
  const cart = getCart();
  const item = cart.find(i => i.nombre === nombre);
  if (!item) return;
  item.cantidad = Math.max(1, cantidad);
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.cantidad, 0);
}

function cartTotal() {
  return getCart().reduce((sum, item) => sum + item.cantidad * item.precio, 0);
}

function updateCartBadge() {
  const badge = document.querySelector('[data-cart-badge]');
  if (!badge) return;
  const count = cartCount();
  badge.textContent = count;
  badge.style.display = count > 0 ? 'inline-flex' : 'none';
}

/* ---- Botones "Agregar / Comprar" presentes en tarjetas de producto ---- */
function initAddToCartButtons() {
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-nombre]');
      if (!card) return;
      const nombre = card.dataset.nombre;
      const precio = parseFloat(card.dataset.precio);
      const qtyInput = card.querySelector('.qty-input');
      const cantidad = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;

      addToCart(nombre, precio, cantidad);

      const original = btn.textContent;
      btn.textContent = 'Agregado ✓';
      btn.disabled = true;
      setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 1200);
    });
  });
}

/* ---- Render de la página del carrito (carrito.html) ---- */
function renderCartPage() {
  const tbody = document.querySelector('[data-cart-body]');
  if (!tbody) return; // no estamos en la página del carrito

  const emptyState = document.querySelector('[data-cart-empty]');
  const tableWrap = document.querySelector('[data-cart-table-wrap]');
  const totalEl = document.querySelector('[data-cart-total]');
  const cart = getCart();

  if (cart.length === 0) {
    if (tableWrap) tableWrap.style.display = 'none';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (tableWrap) tableWrap.style.display = '';
  if (emptyState) emptyState.style.display = 'none';

  tbody.innerHTML = '';
  cart.forEach(item => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${item.nombre}</td>
      <td>
        <div class="qty-cell">
          <button type="button" class="qty-btn" data-decrease aria-label="Reducir cantidad de ${item.nombre}">−</button>
          <span>${item.cantidad}</span>
          <button type="button" class="qty-btn" data-increase aria-label="Aumentar cantidad de ${item.nombre}">+</button>
        </div>
      </td>
      <td>S/. ${(item.precio * item.cantidad).toFixed(2)}</td>
      <td><button type="button" class="remove-btn" data-remove aria-label="Eliminar ${item.nombre} del carrito">✕</button></td>
    `;
    fila.querySelector('[data-increase]').addEventListener('click', () => {
      setCantidad(item.nombre, item.cantidad + 1);
      renderCartPage();
    });
    fila.querySelector('[data-decrease]').addEventListener('click', () => {
      if (item.cantidad <= 1) { removeFromCart(item.nombre); }
      else { setCantidad(item.nombre, item.cantidad - 1); }
      renderCartPage();
    });
    fila.querySelector('[data-remove]').addEventListener('click', () => {
      removeFromCart(item.nombre);
      renderCartPage();
    });
    tbody.appendChild(fila);
  });

  if (totalEl) totalEl.textContent = cartTotal().toFixed(2);
}

function initClearCartButton() {
  const btn = document.querySelector('[data-clear-cart]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    clearCart();
    renderCartPage();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initAddToCartButtons();
  renderCartPage();
  initClearCartButton();
});
