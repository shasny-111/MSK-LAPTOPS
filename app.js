// =====================
//  MSK LAPTOPS – app.js
// =====================

// ---- State ----
let products = JSON.parse(localStorage.getItem('mskProducts') || '[]');
let users = JSON.parse(localStorage.getItem('mskUsers') || '[{"username":"admin","password":"admin123","name":"Admin"}]');
let currentUser = JSON.parse(localStorage.getItem('mskCurrentUser') || 'null');
let currentFilter = 'all';

// ---- Sample Products (pre-load if empty) ----
if (products.length === 0) {
  products = [
    {
      id: Date.now() + 1, name: "HP Pavilion 15", brand: "HP", category: "student",
      price: 145000, oldPrice: 165000,
      processor: "Intel Core i5-12th Gen", ram: "8GB DDR4", storage: "512GB SSD",
      image: "", stock: "instock",
      desc: "Perfect for students and everyday computing tasks."
    },
    {
      id: Date.now() + 2, name: "Lenovo IdeaPad Gaming 3", brand: "Lenovo", category: "gaming",
      price: 225000, oldPrice: 260000,
      processor: "AMD Ryzen 5 5600H", ram: "16GB DDR4", storage: "1TB SSD",
      image: "", stock: "instock",
      desc: "Powerful gaming laptop with NVIDIA GTX 1650 graphics."
    },
    {
      id: Date.now() + 3, name: "Dell Latitude 5420", brand: "Dell", category: "business",
      price: 195000, oldPrice: 0,
      processor: "Intel Core i7-11th Gen", ram: "16GB DDR4", storage: "512GB SSD",
      image: "", stock: "instock",
      desc: "Professional business laptop built for enterprise use."
    },
    {
      id: Date.now() + 4, name: "Asus ProArt Studiobook", brand: "Asus", category: "creative",
      price: 320000, oldPrice: 350000,
      processor: "Intel Core i9-12th Gen", ram: "32GB DDR5", storage: "2TB SSD",
      image: "", stock: "limited",
      desc: "OLED display with 100% DCI-P3 colour accuracy for creators."
    },
    // ---- USED LAPTOPS ----
    {
      id: Date.now() + 5, name: "HP 250 G7 (Used – Good)", brand: "HP", category: "used",
      price: 42000, oldPrice: 95000,
      processor: "Intel Core i3-8th Gen", ram: "4GB DDR4", storage: "256GB SSD",
      image: "", stock: "instock",
      desc: "Lightly used, fully tested. Battery holds 3+ hours. Minor cosmetic scratches."
    },
    {
      id: Date.now() + 6, name: "Dell Inspiron 15 (Used – Excellent)", brand: "Dell", category: "used",
      price: 68000, oldPrice: 145000,
      processor: "Intel Core i5-10th Gen", ram: "8GB DDR4", storage: "512GB SSD",
      image: "", stock: "instock",
      desc: "Excellent condition, looks almost new. Full charge cycle tested."
    },
    {
      id: Date.now() + 7, name: "Lenovo ThinkPad E14 (Used – Very Good)", brand: "Lenovo", category: "used",
      price: 85000, oldPrice: 180000,
      processor: "AMD Ryzen 5 4500U", ram: "8GB DDR4", storage: "512GB SSD",
      image: "", stock: "instock",
      desc: "Business grade ThinkPad, sturdy build. Very good condition."
    },
    {
      id: Date.now() + 8, name: "Acer Aspire 3 (Used – Fair)", brand: "Acer", category: "used",
      price: 28000, oldPrice: 75000,
      processor: "Intel Celeron N4020", ram: "4GB DDR4", storage: "128GB SSD",
      image: "", stock: "instock",
      desc: "Budget pick for basic tasks. Functional, some visible wear."
    }
  ];
  saveProducts();
}

function saveProducts() {
  localStorage.setItem('mskProducts', JSON.stringify(products));
}

// ---- NAVIGATION ----
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const map = { home: 'navHome', about: 'navAbout', admin: 'navAdmin' };
  if (map[page]) document.getElementById(map[page])?.classList.add('active');

  window.scrollTo(0, 0);

  if (page === 'home') renderProducts();
  if (page === 'admin') {
    if (!currentUser) { showPage('home'); openModal(); return; }
    renderAdminList();
  }
  // Close mobile menu
  document.getElementById('mobileMenu').classList.remove('open');
}

function toggleMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ---- LOGIN / AUTH ----
function toggleLogin() {
  if (currentUser) {
    logout();
  } else {
    openModal();
  }
}

function openModal() {
  document.getElementById('loginModal').classList.add('open');
  showLogin();
}

function closeModal() {
  document.getElementById('loginModal').classList.remove('open');
  clearLoginErrors();
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('loginModal')) closeModal();
}

function showLogin() {
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('registerForm').style.display = 'none';
  clearLoginErrors();
}

function showRegister() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'block';
  clearLoginErrors();
}

function clearLoginErrors() {
  document.getElementById('loginError').style.display = 'none';
  document.getElementById('registerError').style.display = 'none';
  document.getElementById('registerSuccess').style.display = 'none';
}

function doLogin() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    document.getElementById('loginError').style.display = 'flex';
    return;
  }

  currentUser = user;
  localStorage.setItem('mskCurrentUser', JSON.stringify(user));
  closeModal();
  updateAuthUI();
  showToast(`Welcome back, ${user.name}! 👋`, 'success');
}

function doRegister() {
  const name = document.getElementById('regName').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value.trim();
  const err = document.getElementById('registerError');
  const suc = document.getElementById('registerSuccess');

  if (!name || !username || !password) {
    err.style.display = 'block'; err.textContent = 'All fields are required.'; return;
  }
  if (password.length < 6) {
    err.style.display = 'block'; err.textContent = 'Password must be at least 6 characters.'; return;
  }
  if (users.find(u => u.username === username)) {
    err.style.display = 'block'; err.textContent = 'Username already taken.'; return;
  }

  err.style.display = 'none';
  users.push({ username, password, name });
  localStorage.setItem('mskUsers', JSON.stringify(users));
  suc.style.display = 'block';
  suc.textContent = '✅ Account created! You can now login.';
  setTimeout(showLogin, 1500);
}

function logout() {
  currentUser = null;
  localStorage.removeItem('mskCurrentUser');
  updateAuthUI();
  showPage('home');
  showToast('Logged out successfully.', 'success');
}

function updateAuthUI() {
  const loggedIn = !!currentUser;
  document.getElementById('loginBtnText').textContent = loggedIn ? 'Logout' : 'Login';
  document.getElementById('mobileLoginText').textContent = loggedIn ? 'Logout' : 'Login';
  document.getElementById('navAdmin').style.display = loggedIn ? 'flex' : 'none';
  document.getElementById('mobileAdminLink').style.display = loggedIn ? 'flex' : 'none';
}

// ---- SEARCH ----
function searchProducts() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  runSearch(query);
}

function heroSearchProducts() {
  const query = document.getElementById('heroSearch').value.trim().toLowerCase();
  if (!query) return;
  document.getElementById('searchInput').value = query;
  runSearch(query);
}

function runSearch(query) {
  const results = document.getElementById('searchResults');
  const grid = document.getElementById('searchGrid');

  if (!query) {
    results.style.display = 'none';
    document.getElementById('productsSection').style.display = 'block';
    return;
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.brand.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    (p.processor && p.processor.toLowerCase().includes(query)) ||
    (p.desc && p.desc.toLowerCase().includes(query))
  );

  results.style.display = 'block';
  document.getElementById('productsSection').style.display = 'none';
  grid.innerHTML = filtered.length ? filtered.map(productCard).join('') : `
    <div class="empty-state" style="grid-column:1/-1">
      <i class="fas fa-search" style="font-size:3rem;display:block;margin-bottom:.5rem;color:var(--border)"></i>
      <p>No results for "<strong>${query}</strong>"</p>
    </div>`;
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('heroSearch').value = '';
  document.getElementById('searchResults').style.display = 'none';
  document.getElementById('productsSection').style.display = 'block';
}

// ---- PRODUCTS RENDER ----
function renderProducts(filter) {
  if (filter !== undefined) currentFilter = filter;
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  document.getElementById('totalProducts').textContent = products.length;

  let list = products;
  if (currentFilter !== 'all') list = products.filter(p => p.category === currentFilter);

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    grid.innerHTML = list.map(productCard).join('');
  }
}

function productCard(p) {
  const saving = p.oldPrice && p.oldPrice > p.price
    ? `<span class="price-saving">Save LKR ${(p.oldPrice - p.price).toLocaleString()}</span>` : '';
  const stockClass = { instock: 'badge-instock', limited: 'badge-limited', outofstock: 'badge-outofstock' }[p.stock] || 'badge-instock';
  const stockLabel = { instock: 'In Stock', limited: 'Limited', outofstock: 'Out of Stock' }[p.stock] || 'In Stock';
  const usedBadge = p.category === 'used' ? `<div class="product-badge badge-used" style="top:2.5rem">♻️ Used</div>` : '';

  const imgContent = p.image
    ? `<div class="product-img"><img src="${p.image}" alt="${p.name}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-laptop\\'></i>'"/></div>`
    : `<div class="product-img"><i class="fas fa-laptop"></i></div>`;

  const waMsg = encodeURIComponent(`Hi MSK LAPTOPS! I'm interested in *${p.name}* (${p.brand}) for LKR ${p.price.toLocaleString()}. Is it available?`);

  return `
    <div class="product-card">
      <div class="product-badge ${stockClass}">${stockLabel}</div>
      ${p.oldPrice && p.oldPrice > p.price ? '<div class="product-badge badge-sale" style="top:2.5rem">SALE</div>' : ''}
      ${usedBadge}
      ${imgContent}
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-specs">
          ${p.processor ? `<span><i class="fas fa-microchip"></i>${p.processor}</span>` : ''}
          ${p.ram ? `<span><i class="fas fa-memory"></i>${p.ram}</span>` : ''}
          ${p.storage ? `<span><i class="fas fa-hdd"></i>${p.storage}</span>` : ''}
        </div>
        <div class="product-price">
          <span class="price-current">LKR ${p.price.toLocaleString()}</span>
          ${p.oldPrice && p.oldPrice > p.price ? `<span class="price-old">LKR ${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
        ${saving}
        <div class="product-actions">
          <a class="btn-whatsapp" href="https://wa.me/94752646768?text=${waMsg}" target="_blank">
            <i class="fab fa-whatsapp"></i> Buy on WhatsApp
          </a>
        </div>
      </div>
    </div>`;
}

// ---- FILTER ----
function filterProducts(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(cat);
}

// ---- ADMIN LIST ----
function renderAdminList(query = '') {
  const list = document.getElementById('adminProductList');
  document.getElementById('adminCount').textContent = products.length;

  let filtered = products;
  if (query) filtered = products.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.brand.toLowerCase().includes(query.toLowerCase())
  );

  if (filtered.length === 0) {
    list.innerHTML = `<div class="admin-empty"><i class="fas fa-box-open"></i><p>No products found.</p></div>`;
    return;
  }

  list.innerHTML = filtered.map(p => `
    <div class="admin-item" id="item-${p.id}">
      <i class="fas fa-laptop admin-item-icon"></i>
      <div class="admin-item-info">
        <strong>${p.name}</strong>
        <span>${p.brand} · ${p.category} · ${p.stock}</span>
      </div>
      <span class="admin-item-price">LKR ${p.price.toLocaleString()}</span>
      <button class="btn-delete" onclick="deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
    </div>
  `).join('');
}

function filterAdminList(val) {
  renderAdminList(val);
}

// ---- ADD PRODUCT ----
function addProduct(e) {
  e.preventDefault();

  const name = document.getElementById('pName').value.trim();
  const brand = document.getElementById('pBrand').value;
  const category = document.getElementById('pCategory').value;
  const price = parseInt(document.getElementById('pPrice').value);
  const oldPrice = parseInt(document.getElementById('pOldPrice').value) || 0;
  const processor = document.getElementById('pProcessor').value.trim();
  const ram = document.getElementById('pRam').value.trim();
  const storage = document.getElementById('pStorage').value.trim();
  const image = document.getElementById('pImage').value.trim();
  const desc = document.getElementById('pDesc').value.trim();
  const stock = document.getElementById('pStock').value;

  const product = { id: Date.now(), name, brand, category, price, oldPrice, processor, ram, storage, image, desc, stock };

  products.unshift(product);
  saveProducts();
  renderAdminList();
  document.getElementById('addProductForm').reset();
  showToast(`✅ "${name}" added successfully!`, 'success');
}

// ---- DELETE PRODUCT ----
function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return;
  const name = products[idx].name;
  products.splice(idx, 1);
  saveProducts();
  renderAdminList();
  showToast(`🗑️ "${name}" deleted.`, 'error');
}

// ---- TOAST ----
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  setTimeout(() => { t.className = 'toast'; }, 3000);
}

// ---- INIT ----
function init() {
  updateAuthUI();
  renderProducts();
  showPage('home');
}

init();
