const productStore = createStore({
  products: window.__INITIAL_PRODUCTS__ || [],
  filter: 'all', // 'all' | 'available' | 'out'
  category: 'all', // 'all' | 'Pakaian' | 'Aksesoris' | 'Sepatu'
  searchQuery: '',
});

// Komponen badge & card versi JS (paralel dengan versi EJS)
function renderBadge({ label, color }) {
  const colorMap = {
    green: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700',
    red: 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-900/50 dark:text-rose-300 dark:border-rose-700',
    amber: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/50 dark:text-amber-300 dark:border-amber-700',
    blue: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700',
    indigo: 'bg-indigo-100 text-indigo-700 border-indigo-300 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-700',
    purple: 'bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-700',
    gray: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600',
  };
  const classes = colorMap[color] || colorMap.gray;
  return `<span class="inline-block px-2 py-0.5 text-xs font-semibold rounded-full border ${classes}">${label}</span>`;
}

function renderProductCard(product) {
  const isAvailable = product.stock > 0;
  let badgeLabel = 'Tersedia';
  let badgeColor = 'green';
  if (product.stock === 0) {
    badgeLabel = 'Habis';
    badgeColor = 'red';
  } else if (product.stock <= 5) {
    badgeLabel = 'Stok Menipis';
    badgeColor = 'amber';
  }

  const stockBadge = renderBadge({ label: badgeLabel, color: badgeColor });
  const categoryBadge = renderBadge({ label: product.category || 'Umum', color: 'indigo' });
  const discount = product.discount || 0;
  const discountBadge = discount > 0 ? renderBadge({ label: `Diskon ${discount}%`, color: 'amber' }) : '';

  const finalPrice = discount > 0 ? Math.round(product.price * (1 - discount / 100)) : product.price;

  const isWishlisted = typeof wishlistStore !== 'undefined' && wishlistStore.getState().items.some(item => item.id == product.id);
  const heartFill = isWishlisted ? 'currentColor' : 'none';
  const heartColor = isWishlisted ? 'text-rose-500 fill-rose-500' : 'text-gray-400 hover:text-rose-500';

  return `
    <div class="product-card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between" data-stock="${product.stock}" data-category="${product.category || 'Umum'}">
      <div>
        <div class="flex items-start justify-between gap-2 mb-2">
          <div class="flex flex-wrap gap-1 items-center">
            ${categoryBadge}
            ${discountBadge}
          </div>
          <button 
            class="wishlist-btn p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${heartColor}"
            data-id="${product.id}"
            data-name="${product.name}"
            data-price="${finalPrice}"
            title="Tambah ke Wishlist"
          >
            <svg class="w-5 h-5 heart-icon" fill="${heartFill}" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.684a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
            </svg>
          </button>
        </div>
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-semibold text-gray-800 dark:text-gray-100 text-base">${product.name}</h3>
          ${stockBadge}
        </div>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">${product.description || 'Tanpa deskripsi'}</p>
      </div>

      <div>
        <div class="flex items-center justify-between mb-3">
          <div>
            ${discount > 0 ? `<span class="text-xs text-gray-400 line-through block">Rp${Number(product.price).toLocaleString('id-ID')}</span>` : ''}
            <span class="text-blue-600 dark:text-blue-400 font-bold text-base">Rp${Number(finalPrice).toLocaleString('id-ID')}</span>
          </div>
          <div class="text-right">
            <span class="text-xs text-amber-500 font-medium block">★ ${product.rating || '4.5'}</span>
            <span class="text-xs text-gray-400 dark:text-gray-500">Stok: ${product.stock}</span>
          </div>
        </div>
        <button
          class="add-to-cart-btn w-full ${isAvailable ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'} text-sm font-semibold py-2 rounded-lg transition-colors"
          data-id="${product.id}"
          data-name="${product.name}"
          data-price="${finalPrice}"
          ${isAvailable ? '' : 'disabled'}
        >
          ${isAvailable ? '+ Tambah ke Keranjang' : 'Stok Habis'}
        </button>
      </div>
    </div>
  `;
}

function getFilteredProducts(state) {
  return state.products.filter((p) => {
    // Filter stok
    if (state.filter === 'available' && p.stock <= 0) return false;
    if (state.filter === 'out' && p.stock > 0) return false;

    // Filter kategori
    if (state.category !== 'all' && p.category !== state.category) return false;

    // Filter pencarian
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = (p.description || '').toLowerCase().includes(q);
      const matchCategory = (p.category || '').toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchCategory) return false;
    }

    return true;
  });
}

function renderProductList(state) {
  const container = document.getElementById('product-list');
  const emptyState = document.getElementById('empty-state');
  if (!container) return;

  const filtered = getFilteredProducts(state);

  if (filtered.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  container.innerHTML = filtered.map(renderProductCard).join('');
}

productStore.subscribe(renderProductList);

// Tombol filter stok & pencarian
document.addEventListener('DOMContentLoaded', () => {
  const filterBtnsContainer = document.getElementById('filter-buttons');
  if (filterBtnsContainer) {
    filterBtnsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      productStore.setState({ filter: btn.dataset.filter });

      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.remove('bg-blue-600', 'text-white');
        b.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
      });
      btn.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-gray-700', 'dark:text-gray-300');
      btn.classList.add('bg-blue-600', 'text-white');
    });
  }

  // Filter kategori badge
  const categoryBtnsContainer = document.getElementById('category-buttons');
  if (categoryBtnsContainer) {
    categoryBtnsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.category-btn');
      if (!btn) return;

      productStore.setState({ category: btn.dataset.category });

      document.querySelectorAll('.category-btn').forEach((b) => {
        b.classList.remove('bg-indigo-600', 'text-white');
        b.classList.add('bg-gray-100', 'dark:bg-gray-800', 'text-gray-600', 'dark:text-gray-300');
      });
      btn.classList.remove('bg-gray-100', 'dark:bg-gray-800', 'text-gray-600', 'dark:text-gray-300');
      btn.classList.add('bg-indigo-600', 'text-white');
    });
  }

  // Live search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      productStore.setState({ searchQuery: e.target.value.trim() });
    });
  }

  // Event delegation tombol Tambah ke Keranjang
  const productListContainer = document.getElementById('product-list');
  if (productListContainer) {
    productListContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-to-cart-btn');
      if (!btn || btn.disabled) return;

      addToCart({
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: Number(btn.dataset.price),
      });

      if (typeof showToast === 'function') {
        showToast(`"<b>${btn.dataset.name}</b>" berhasil ditambahkan ke keranjang!`, 'success');
      }

      cartStore.setState({ isOpen: true });
    });
  }
});
