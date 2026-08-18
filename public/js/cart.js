// Cart disimpen di localStorage juga, biar gak ilang kalo reload halaman
function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

const cartStore = createStore({
  items: loadCartFromStorage(), // [{ id, name, price, qty }]
  isOpen: false,
  promoCode: null, // 'PAW2024' diskon 10%
  discountPercent: 0,
});

// --- helper hitung nilai turunan dari state (derived value) ---
function getTotalQty(items) {
  return items.reduce((sum, item) => sum + item.qty, 0);
}
function getSubtotalPrice(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

// --- komponen item keranjang (berbasis data) ---
function renderCartItem(item) {
  return `
    <div class="flex items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-700 pb-3">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-800 dark:text-gray-100">${item.name}</p>
        <p class="text-xs text-gray-400 dark:text-gray-500">Rp${Number(item.price).toLocaleString('id-ID')} / item</p>
      </div>
      <div class="flex items-center gap-2">
        <button class="cart-decrease w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-bold transition-colors" data-id="${item.id}">-</button>
        <span class="text-sm w-6 text-center font-semibold">${item.qty}</span>
        <button class="cart-increase w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-bold transition-colors" data-id="${item.id}">+</button>
      </div>
    </div>
  `;
}

/**
 * BADGE & RENDERING DINAMIS KERANJANG
 */
function renderCart(state) {
  const badge = document.getElementById('cart-badge');
  const itemsContainer = document.getElementById('cart-items');
  const subtotalEl = document.getElementById('cart-subtotal');
  const discountRow = document.getElementById('discount-row');
  const discountEl = document.getElementById('cart-discount');
  const totalEl = document.getElementById('cart-total');
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  const promoBadgeContainer = document.getElementById('promo-badge-container');

  const totalQty = getTotalQty(state.items);
  const subtotalPrice = getSubtotalPrice(state.items);

  let discountAmount = 0;
  if (state.discountPercent > 0) {
    discountAmount = Math.round(subtotalPrice * (state.discountPercent / 100));
  }

  const finalTotalPrice = Math.max(0, subtotalPrice - discountAmount);

  // Update badge angka navbar
  if (badge) {
    if (totalQty > 0) {
      badge.textContent = totalQty > 99 ? '99+' : totalQty;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // Render isi drawer
  if (itemsContainer) {
    if (state.items.length === 0) {
      itemsContainer.innerHTML = `
        <div class="text-center text-gray-400 dark:text-gray-500 py-12">
          <span class="text-4xl block mb-2">🛍️</span>
          <p class="text-sm font-medium">Keranjang belanja kamu masih kosong</p>
        </div>`;
    } else {
      itemsContainer.innerHTML = state.items.map(renderCartItem).join('');
    }
  }

  // Rincian harga
  if (subtotalEl) subtotalEl.textContent = 'Rp' + subtotalPrice.toLocaleString('id-ID');

  if (discountRow && discountEl) {
    if (discountAmount > 0) {
      discountRow.classList.remove('hidden');
      discountEl.textContent = '-Rp' + discountAmount.toLocaleString('id-ID');
    } else {
      discountRow.classList.add('hidden');
    }
  }

  if (totalEl) totalEl.textContent = 'Rp' + finalTotalPrice.toLocaleString('id-ID');

  // Dynamic Badge Kupon Promo
  if (promoBadgeContainer) {
    if (state.promoCode) {
      promoBadgeContainer.innerHTML = `
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700 text-xs font-semibold">
          <span>🏷️ Kupon ${state.promoCode} (${state.discountPercent}% OFF)</span>
          <button id="remove-promo" class="hover:text-emerald-900 dark:hover:text-emerald-100 font-bold ml-1">✕</button>
        </div>`;
    } else {
      promoBadgeContainer.innerHTML = '';
    }
  }

  // Toggle visibilitas drawer
  if (drawer && overlay) {
    if (state.isOpen) {
      drawer.classList.remove('translate-x-full');
      overlay.classList.remove('hidden');
    } else {
      drawer.classList.add('translate-x-full');
      overlay.classList.add('hidden');
    }
  }

  // Persist keranjang di localStorage
  localStorage.setItem('cart', JSON.stringify(state.items));
}

cartStore.subscribe(renderCart);

// --- actions: tambah, ubah qty, promo, checkout ---
function addToCart({ id, name, price }) {
  const items = cartStore.getState().items;
  const existing = items.find((item) => item.id == id);

  if (existing) {
    cartStore.setState({
      items: items.map((item) => (item.id == id ? { ...item, qty: item.qty + 1 } : item)),
    });
  } else {
    cartStore.setState({ items: [...items, { id, name, price, qty: 1 }] });
  }
}

function changeQty(id, delta) {
  const items = cartStore.getState().items;
  const updated = items
    .map((item) => (item.id == id ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);

  cartStore.setState({ items: updated });
}

function applyPromoCode(code) {
  const cleanCode = (code || '').trim().toUpperCase();
  if (cleanCode === 'PAW2024') {
    cartStore.setState({ promoCode: 'PAW2024', discountPercent: 10 });
    if (typeof showToast === 'function') {
      showToast('Kupon <b>PAW2024</b> berhasil dipakai! Diskon 10% diterapkan.', 'success');
    }
  } else {
    if (typeof showToast === 'function') {
      showToast('Kode promo tidak valid! (Gunakan kode: <b>PAW2024</b>)', 'error');
    }
  }
}

function removePromoCode() {
  cartStore.setState({ promoCode: null, discountPercent: 0 });
  if (typeof showToast === 'function') {
    showToast('Kupon diskon dilepas.', 'info');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart(cartStore.getState());

  const cartToggleBtn = document.getElementById('cart-toggle');
  const cartCloseBtn = document.getElementById('cart-close');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartItemsContainer = document.getElementById('cart-items');
  const promoApplyBtn = document.getElementById('promo-apply');
  const promoInput = document.getElementById('promo-input');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (cartToggleBtn) {
    cartToggleBtn.addEventListener('click', () => cartStore.setState({ isOpen: true }));
  }
  if (cartCloseBtn) {
    cartCloseBtn.addEventListener('click', () => cartStore.setState({ isOpen: false }));
  }
  if (cartOverlay) {
    cartOverlay.addEventListener('click', () => cartStore.setState({ isOpen: false }));
  }

  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
      const increaseBtn = e.target.closest('.cart-increase');
      const decreaseBtn = e.target.closest('.cart-decrease');

      if (increaseBtn) changeQty(increaseBtn.dataset.id, 1);
      if (decreaseBtn) changeQty(decreaseBtn.dataset.id, -1);
    });
  }

  if (promoApplyBtn && promoInput) {
    promoApplyBtn.addEventListener('click', () => {
      applyPromoCode(promoInput.value);
      promoInput.value = '';
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.id === 'remove-promo' || e.target.closest('#remove-promo')) {
      removePromoCode();
    }
  });

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const items = cartStore.getState().items;
      if (items.length === 0) {
        if (typeof showToast === 'function') {
          showToast('Keranjang kamu masih kosong!', 'error');
        }
        return;
      }

      // Bersihkan keranjang
      cartStore.setState({ items: [], isOpen: false, promoCode: null, discountPercent: 0 });
      if (typeof showToast === 'function') {
        showToast('🎉 <b>Pesanan Berhasil Dibuat!</b> Terima kasih telah berbelanja.', 'success');
      }
    });
  }
});
