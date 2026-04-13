/* ══════════════════════════════════════
   LUXE ECOMMERCE — app.js
   Estado global, datos, router, init
   ══════════════════════════════════════ */

// ── STATE ──────────────────────────────
const state = {
  currentPage: 'home',
  currentProduct: null,
  currentQty: 1,
  selectedSize: null,
  cart: JSON.parse(localStorage.getItem('luxe-cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('luxe-wish') || '[]'),
  activeCategory: null,
  searchQuery: '',
  priceMax: 500,
  categoryFilters: [],
  ratingFilter: 0,
  sortBy: 'default',
};

// ── PRODUCTS DATA ──────────────────────
const products = [
  { id:1,  name:'Camisa Oxford Clásica',  category:'hombre',     emoji:'👔', price:89,  oldPrice:null, rating:4.7, reviews:128, badge:'nuevo', sizes:['S','M','L','XL'],              featured:true  },
  { id:2,  name:'Blazer Estructurado',    category:'hombre',     emoji:'🧥', price:245, oldPrice:320,  rating:4.9, reviews:64,  badge:'sale',  sizes:['S','M','L'],                  featured:true  },
  { id:3,  name:'Chino Premium',          category:'hombre',     emoji:'👖', price:119, oldPrice:null, rating:4.5, reviews:89,  badge:null,    sizes:['28','30','32','34','36'],       featured:false },
  { id:4,  name:'Vestido Seda Fluida',    category:'mujer',      emoji:'👗', price:195, oldPrice:250,  rating:4.8, reviews:203, badge:'sale',  sizes:['XS','S','M','L'],             featured:true  },
  { id:5,  name:'Top Estructurado',       category:'mujer',      emoji:'👚', price:75,  oldPrice:null, rating:4.6, reviews:112, badge:'nuevo', sizes:['XS','S','M','L','XL'],        featured:true  },
  { id:6,  name:'Falda Midi Plisada',     category:'mujer',      emoji:'🩱', price:135, oldPrice:null, rating:4.4, reviews:77,  badge:null,    sizes:['XS','S','M','L'],             featured:false },
  { id:7,  name:'Bolso Piel Italiana',    category:'accesorios', emoji:'👜', price:320, oldPrice:420,  rating:4.9, reviews:156, badge:'sale',  sizes:['Único'],                      featured:true  },
  { id:8,  name:'Cinturón Artesanal',     category:'accesorios', emoji:'👛', price:65,  oldPrice:null, rating:4.3, reviews:45,  badge:null,    sizes:['S','M','L'],                  featured:false },
  { id:9,  name:'Reloj Minimalista',      category:'accesorios', emoji:'⌚', price:289, oldPrice:null, rating:4.8, reviews:234, badge:'nuevo', sizes:['Único'],                      featured:true  },
  { id:10, name:'Zapatillas Canvas',      category:'calzado',    emoji:'👟', price:110, oldPrice:145,  rating:4.5, reviews:187, badge:'sale',  sizes:['38','39','40','41','42','43'], featured:false },
  { id:11, name:'Oxford de Cuero',        category:'calzado',    emoji:'👞', price:199, oldPrice:null, rating:4.7, reviews:93,  badge:null,    sizes:['38','39','40','41','42','43'], featured:true  },
  { id:12, name:'Bota Chelsea',           category:'calzado',    emoji:'🥾', price:249, oldPrice:299,  rating:4.6, reviews:68,  badge:'sale',  sizes:['37','38','39','40','41','42'], featured:false },
];

// ── ROUTER ─────────────────────────────
function navigate(page, productId = null) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');
  state.currentPage = page;
  window.scrollTo(0, 0);

  if (page === 'home')                     renderFeatured();
  if (page === 'shop')                     renderProducts();
  if (page === 'detail' && productId)      renderDetail(productId);
  if (page === 'checkout')                 renderCheckout();
}

// ── INIT ───────────────────────────────
function init() {
  updateCartCount();
  renderFeatured();
}

init();