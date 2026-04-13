/* ══════════════════════════════════════
   LUXE ECOMMERCE — cart.js
   Carrito, wishlist, toast, checkout
   ══════════════════════════════════════ */

// ── CART ───────────────────────────────
function toggleCart() {
  const overlay = document.getElementById('cart-overlay');
  overlay.classList.toggle('open');
  if (overlay.classList.contains('open')) renderCart();
}

function renderCart() {
  const itemsEl = document.getElementById('cart-items');
  const footerEl = document.getElementById('cart-footer');

  if (state.cart.length === 0) {
    itemsEl.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">🛍</div><p>Tu carrito está vacío</p></div>`;
    footerEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = state.cart.map(item => {
    const p = products.find(x => x.id === item.id);
    return `
      <div class="cart-item">
        <div class="cart-item-img">${p.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-meta">Talla: ${item.size} | $${p.price}</div>
          <div class="cart-item-controls">
            <div class="cart-item-qty">
              <button class="qty-mini" onclick="updateQty(${item.id}, '${item.size}', -1)">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-mini" onclick="updateQty(${item.id}, '${item.size}', 1)">+</button>
              <button class="cart-remove" onclick="removeFromCart(${item.id}, '${item.size}')">quitar</button>
            </div>
            <span class="cart-item-price">$${(p.price * item.qty).toFixed(2)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  const subtotal = calcSubtotal();
  const shipping = calcShipping(subtotal);
  footerEl.innerHTML = `
    <div class="cart-subtotal"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="cart-subtotal"><span>Envío</span><span>${shipping === 0 ? '🎁 Gratis' : '$' + shipping.toFixed(2)}</span></div>
    <div class="cart-total"><span>Total</span><span>$${(subtotal + shipping).toFixed(2)}</span></div>
    <button class="btn-checkout" onclick="toggleCart(); navigate('checkout')">Ir al pago →</button>`;
}

function addToCart(productId, size, qty = 1) {
  const existing = state.cart.find(x => x.id === productId && x.size === size);
  if (existing) existing.qty += qty;
  else state.cart.push({ id: productId, size, qty });
  saveCart();
  updateCartCount();
  showToast('Producto agregado al carrito');
}

function quickAdd(productId) {
  const p = products.find(x => x.id === productId);
  addToCart(productId, p.sizes[0], 1);
}

function removeFromCart(id, size) {
  state.cart = state.cart.filter(x => !(x.id === id && x.size === size));
  saveCart();
  updateCartCount();
  renderCart();
}

function updateQty(id, size, delta) {
  const item = state.cart.find(x => x.id === id && x.size === size);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem('luxe-cart', JSON.stringify(state.cart));
}

function updateCartCount() {
  const count = state.cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cart-count').textContent = count;
}

function calcSubtotal() {
  return state.cart.reduce((s, item) => {
    const p = products.find(x => x.id === item.id);
    return s + p.price * item.qty;
  }, 0);
}

function calcShipping(subtotal) {
  return subtotal > 150 ? 0 : 9.99;
}

// ── WISHLIST ───────────────────────────
function toggleWish(id, btn) {
  const idx = state.wishlist.indexOf(id);
  if (idx === -1) {
    state.wishlist.push(id);
    btn.classList.add('active');
    showToast('Guardado en deseos ♥');
  } else {
    state.wishlist.splice(idx, 1);
    btn.classList.remove('active');
  }
  localStorage.setItem('luxe-wish', JSON.stringify(state.wishlist));
}

function toggleWishCurrentProduct() {
  if (!state.currentProduct) return;
  const id = state.currentProduct.id;
  const idx = state.wishlist.indexOf(id);
  if (idx === -1) { state.wishlist.push(id); showToast('Guardado en deseos ♥'); }
  else            { state.wishlist.splice(idx, 1); showToast('Eliminado de deseos'); }
  localStorage.setItem('luxe-wish', JSON.stringify(state.wishlist));
}

// ── CHECKOUT ───────────────────────────
function renderCheckout() {
  const itemsEl = document.getElementById('checkout-items');
  itemsEl.innerHTML = state.cart.map(item => {
    const p = products.find(x => x.id === item.id);
    return `<div class="summary-item"><span>${p.name} x${item.qty}</span><span>$${(p.price * item.qty).toFixed(2)}</span></div>`;
  }).join('');

  const subtotal = calcSubtotal();
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;
  document.getElementById('checkout-totals').innerHTML = `
    <div class="summary-item"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="summary-item"><span>Envío</span><span>${shipping === 0 ? 'Gratis' : '$' + shipping.toFixed(2)}</span></div>
    <div class="summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
}

function placeOrder() {
  state.cart = [];
  saveCart();
  updateCartCount();
  navigate('success');
}

// ── TOAST ──────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}