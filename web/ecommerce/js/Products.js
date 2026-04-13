/* ══════════════════════════════════════
   LUXE ECOMMERCE — products.js
   Cards, renders, filtros, búsqueda, detalle
   ══════════════════════════════════════ */

// ── PRODUCT CARD TEMPLATE ──────────────
function productCard(p) {
  const inWish = state.wishlist.includes(p.id);
  const stars   = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  return `
    <div class="product-card" onclick="navigate('detail', ${p.id})">
      <div class="product-img">
        ${p.badge ? `<span class="product-badge ${p.badge === 'sale' ? 'sale' : ''}">${p.badge === 'sale' ? 'Oferta' : 'Nuevo'}</span>` : ''}
        ${p.emoji}
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="stars">${stars}</div>
        <div class="product-price">
          <span class="price-current">$${p.price}</span>
          ${p.oldPrice ? `<span class="price-old">$${p.oldPrice}</span>` : ''}
        </div>
        <div class="product-actions">
          <button class="btn-add"  onclick="event.stopPropagation(); quickAdd(${p.id})">+ Agregar</button>
          <button class="btn-wish ${inWish ? 'active' : ''}" onclick="event.stopPropagation(); toggleWish(${p.id}, this)">♥</button>
        </div>
      </div>
    </div>`;
}

// ── RENDER FEATURED (HOME) ─────────────
function renderFeatured() {
  const grid = document.getElementById('featured-grid');
  grid.innerHTML = products.filter(p => p.featured).map(productCard).join('');
}

// ── RENDER PRODUCTS (SHOP) ─────────────
function renderProducts() {
  let filtered = [...products];

  if (state.activeCategory) {
    filtered = filtered.filter(p => p.category === state.activeCategory);
  }
  if (state.categoryFilters.length > 0) {
    filtered = filtered.filter(p => state.categoryFilters.includes(p.category));
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }

  filtered = filtered.filter(p => p.price <= state.priceMax);
  if (state.ratingFilter > 0) filtered = filtered.filter(p => p.rating >= state.ratingFilter);

  if (state.sortBy === 'price-asc')  filtered.sort((a, b) => a.price - b.price);
  if (state.sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (state.sortBy === 'rating')     filtered.sort((a, b) => b.rating - a.rating);

  const grid = document.getElementById('products-grid');
  grid.innerHTML = filtered.length
    ? filtered.map(productCard).join('')
    : '<p style="color:var(--muted);padding:2rem">No se encontraron productos.</p>';

  document.getElementById('products-count').textContent = filtered.length + ' productos';
}

// ── RENDER DETAIL ─────────────────────
function renderDetail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  state.currentProduct = p;
  state.currentQty     = 1;
  state.selectedSize   = p.sizes[0];

  document.getElementById('qty-val').textContent = '1';
  document.getElementById('detail-breadcrumb').innerHTML =
    `<span onclick="navigate('home')">Inicio</span><span class="sep">/</span>
     <span onclick="navigate('shop')">Tienda</span><span class="sep">/</span>
     <span>${p.name}</span>`;

  document.getElementById('detail-category').textContent = p.category;
  document.getElementById('detail-name').textContent     = p.name;
  document.getElementById('detail-main-img').textContent = p.emoji;
  document.getElementById('detail-stars').textContent    = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  document.getElementById('detail-reviews').textContent  = `(${p.reviews} reseñas)`;
  document.getElementById('detail-price').textContent    = '$' + p.price;
  document.getElementById('detail-price-old').textContent = p.oldPrice ? '$' + p.oldPrice : '';

  document.getElementById('detail-thumbs').innerHTML =
    [p.emoji, '📦', '🏷', '✨'].map((e, i) =>
      `<div class="detail-thumb ${i === 0 ? 'active' : ''}">${e}</div>`
    ).join('');

  document.getElementById('detail-sizes').innerHTML =
    p.sizes.map(s =>
      `<button class="size-btn ${s === state.selectedSize ? 'selected' : ''}" onclick="selectSize('${s}', this)">${s}</button>`
    ).join('');
}

// ── DETAIL CONTROLS ───────────────────
function changeQty(delta) {
  state.currentQty = Math.max(1, state.currentQty + delta);
  document.getElementById('qty-val').textContent = state.currentQty;
}

function selectSize(size, btn) {
  state.selectedSize = size;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function addCurrentToCart() {
  if (!state.currentProduct) return;
  addToCart(
    state.currentProduct.id,
    state.selectedSize || state.currentProduct.sizes[0],
    state.currentQty
  );
}

// ── FILTERS ───────────────────────────
function filterCategory(cat) {
  state.activeCategory  = cat;
  state.categoryFilters = [];
  document.querySelectorAll('.filter-option input[type=checkbox]').forEach(cb => {
    cb.checked = cb.value === cat;
  });
  navigate('shop');
}

function applyFilters() {
  state.activeCategory = null;

  state.categoryFilters = Array.from(
    document.querySelectorAll('.filter-option input[type=checkbox]:checked')
  ).filter(cb => !cb.value.match(/^\d+$/)).map(cb => cb.value);

  const ratingCbs = Array.from(
    document.querySelectorAll('.filter-option input[type=checkbox]:checked')
  ).filter(cb => cb.value.match(/^\d+$/));
  state.ratingFilter = ratingCbs.length > 0
    ? Math.min(...ratingCbs.map(cb => parseInt(cb.value)))
    : 0;

  state.priceMax = parseInt(document.getElementById('price-filter').value);
  renderProducts();
}

function applySort(val) {
  state.sortBy = val;
  renderProducts();
}

function clearFilters() {
  state.categoryFilters = [];
  state.activeCategory  = null;
  state.ratingFilter    = 0;
  state.priceMax        = 500;
  state.sortBy          = 'default';
  document.querySelectorAll('.filter-option input').forEach(cb => cb.checked = false);
  document.getElementById('price-filter').value   = 500;
  document.getElementById('price-val').textContent = '$500';
  renderProducts();
}

function updatePriceDisplay() {
  document.getElementById('price-val').textContent = '$' + document.getElementById('price-filter').value;
}

// ── SEARCH ────────────────────────────
function handleSearch() {
  state.searchQuery = document.getElementById('search-input').value;
  if (state.currentPage !== 'shop') navigate('shop');
  else renderProducts();
}