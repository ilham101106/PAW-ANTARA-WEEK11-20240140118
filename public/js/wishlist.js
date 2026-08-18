// Wishlist Store - State management sederhana untuk produk favorit
function loadWishlistFromStorage() {
  try {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

const wishlistStore = createStore({
  items: loadWishlistFromStorage(), // [{ id, name, price }]
  isOpen: false,
});

function renderWishlist(state) {
  const badge = document.getElementById('wishlist-badge');
  const totalCount = state.items.length;

  if (badge) {
    if (totalCount > 0) {
      badge.textContent = totalCount > 99 ? '99+' : totalCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // Simpan ke localStorage
  localStorage.setItem('wishlist', JSON.stringify(state.items));
}

wishlistStore.subscribe(renderWishlist);

function toggleWishlist(product) {
  const items = wishlistStore.getState().items;
  const existingIndex = items.findIndex((item) => item.id == product.id);

  let updated;
  let added = false;
  if (existingIndex > -1) {
    updated = items.filter((item) => item.id != product.id);
  } else {
    updated = [...items, { id: product.id, name: product.name, price: product.price }];
    added = true;
  }

  wishlistStore.setState({ items: updated });

  if (typeof showToast === 'function') {
    const message = added
      ? `"<b>${product.name}</b>" ditambahkan ke Wishlist! ❤️`
      : `"<b>${product.name}</b>" dihapus dari Wishlist.`;
    showToast(message, added ? 'heart' : 'info');
  }

  // Re-render katalog produk agar status tombol hati ter-update secara dinamis
  if (typeof productStore !== 'undefined') {
    renderProductList(productStore.getState());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderWishlist(wishlistStore.getState());

  // Delegasi event klik tombol wishlist di list produk
  const productListContainer = document.getElementById('product-list');
  if (productListContainer) {
    productListContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.wishlist-btn');
      if (!btn) return;

      const product = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: Number(btn.dataset.price),
      };

      toggleWishlist(product);
    });
  }

  // Event toggle drawer / modal wishlist jika ada
  const wishlistToggleBtn = document.getElementById('wishlist-toggle');
  if (wishlistToggleBtn) {
    wishlistToggleBtn.addEventListener('click', () => {
      const items = wishlistStore.getState().items;
      if (items.length === 0) {
        if (typeof showToast === 'function') {
          showToast('Wishlist kamu masih kosong!', 'info');
        }
      } else {
        const names = items.map((i) => `• ${i.name}`).join('<br>');
        if (typeof showToast === 'function') {
          showToast(`<b>Produk Favorit Kamu:</b><br>${names}`, 'heart');
        }
      }
    });
  }
});
