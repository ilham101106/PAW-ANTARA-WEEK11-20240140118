// Utility Notifikasi Toast Melayang Dinamis
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const typeClasses = {
    success: 'bg-emerald-600 text-white shadow-emerald-500/20',
    error: 'bg-rose-600 text-white shadow-rose-500/20',
    info: 'bg-blue-600 text-white shadow-blue-500/20',
    heart: 'bg-rose-500 text-white shadow-rose-500/20',
  };

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    heart: '❤️',
  };

  toast.className = `flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg transition-all transform translate-y-2 opacity-0 text-sm font-medium ${
    typeClasses[type] || typeClasses.info
  }`;

  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> <div>${message}</div>`;

  container.appendChild(toast);

  // Animasikan masuk
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Hapus setelah 3.5 detik
  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3500);
}
