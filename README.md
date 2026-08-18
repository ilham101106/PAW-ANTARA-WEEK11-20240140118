# Toko Cart App — State Management, Dynamic Rendering, Komponen Berbasis Data

Tugas Praktikum Pengembangan Aplikasi Web (PAW) Week 11. Aplikasi toko online interaktif berbasis **Express.js**, **Sequelize (PostgreSQL)**, **EJS**, **Tailwind CSS**, dan **Vanilla JavaScript State Management**.

---

## 👤 Identitas Mahasiswa

- **Nama**: Ilham Saputra
- **NIM**: 20240140118
- **Kelas**: Pengembangan Aplikasi Web B
- **Repository Submission**: [PAW-ANTARA-WEEK11-20240140118](https://github.com/ilham101106/PAW-ANTARA-WEEK11-20240140118.git)

---

## 📁 Struktur Folder Proyek

```text
PAW-ANTARA-WEEK11-20240140118/
├── app.js                      # Entry point Express backend server
├── package.json                # Manifest dependensi & script proyek
├── config/
│   └── database.js             # Koneksi Sequelize PostgreSQL
├── models/
│   ├── admin.model.js          # Skema data Admin
│   ├── product.model.js        # Skema data Produk (category, discount, rating)
│   └── index.js                # Ekspor Sequelize & Model
├── controllers/
│   ├── admin.controller.js     # Logika autentikasi session admin
│   ├── product.controller.js   # Endpoints REST API CRUD produk
│   └── page.controller.js      # Server-Side Rendering (SSR) halaman utama
├── middlewares/
│   └── auth.middleware.js      # Proteksi session admin
├── routes/
│   ├── admin.routes.js         # Rute API admin
│   ├── product.routes.js       # Rute API produk
│   └── page.routes.js          # Rute utama tampilan EJS
├── seeders/
│   └── seed.js                 # Seeding data awal admin & produk dummy
├── utils/
│   └── response.js             # Formatter standar JSON API response
├── views/
│   ├── index.ejs               # Layout EJS utama (Search, Filters, Header, Drawer)
│   └── partials/
│       ├── badge.ejs           # Komponen Badge generic berbasis data
│       └── product-card.ejs    # Komponen Kartu Produk dinamis
└── public/js/
    ├── store.js                # Core reactive Store pattern (getState, setState, subscribe)
    ├── theme.js                # State management mode gelap/terang (Dark/Light mode)
    ├── cart.js                 # State keranjang belanja, diskon promo & kalkulasi total
    ├── wishlist.js             # State wishlist produk favorit & counter navbar
    ├── toast.js                # Utility notifikasi melayang dinamis
    └── products.js             # Client-side dynamic rendering, live search & filter
```

---

## 🎯 Konsep Utama yang Diimplementasikan

### 1. State Management Sederhana (`public/js/store.js`)
Menggunakan pola **Pub-Sub (Publisher-Subscriber)** tanpa library pihak ketiga. Object `state` menjadi satu-satunya sumber kebenaran (*single source of truth*).
Fungsi utama:
- `getState()`: Mengambil snapshot data state saat ini.
- `setState(partialState)`: Memperbarui state secara immutably dan memicu pemanggilan seluruh callback subscriber.
- `subscribe(listener)`: Mengaitkan komponen UI ke perubahan state agar merender ulang tampilan secara otomatis.

Store yang tersedia di aplikasi:
1. `themeStore`: Mengelola tema mode gelap/terang (`dark` / `light`) + sinkronisasi ke `localStorage`.
2. `cartStore`: Mengelola daftar barang belanjaan, status drawer, kode kupon promo (`PAW2024`), serta kalkulasi subtotal dan diskon.
3. `wishlistStore`: Mengelola daftar produk favorit pengguna dan memperbarui counter badge secara realtime.
4. `productStore`: Mengelola daftar produk, kata kunci pencarian (*live search*), filter stok, dan filter kategori.

---

### 2. Komponen Berbasis Data (Data-Driven Components)
- **Komponen Badge Generic (`views/partials/badge.ejs` & `renderBadge` di JS)**:
  Menerima payload berbasis data `{ label, color }` tanpa mengandung logika khusus. Mendukung pemetaan warna dinamis (`green`, `red`, `amber`, `blue`, `indigo`, `purple`) untuk menandai status stok (`Tersedia`, `Stok Menipis`, `Habis`), badge kategori produk (`Pakaian`, `Sepatu`, `Aksesoris`), serta badge diskon persentase.
- **Komponen Kartu Produk (`product-card.ejs` & `renderProductCard` di JS)**:
  Menyusun elemen UI secara terstruktur menggunakan data produk (harga akhir setelah diskon, rating, stok, ikon wishlist favorit, dan status stok) yang terhubung langsung ke state pembeli.

---

### 3. Dynamic Rendering
- **Katalog Produk & Live Search**: Render pertama dilakukan dari server (SSR EJS). Selanjutnya, setiap pengetikan pada input pencarian atau penekanan tombol filter kategori/stok akan memperbarui UI secara murni di client-side (*Zero Page Reload*).
- **Badge & Drawer Keranjang Belanja**: Setiap aksi `addToCart()` atau perubahan jumlah barang (`changeQty()`) secara otomatis memicu pembaruan badge angka navbar, kalkulasi potongan diskon promo, dan total bayar.
- **Wishlist Realtime**: Menekan tombol hati pada kartu produk langsung meng-update `wishlistStore`, memperbarui badge counter navbar, serta mengubah warna ikon hati secara instan.
- **Notifikasi Toast**: Memberikan respons balik secara visual ketika pengguna menambah barang ke keranjang atau memfavoritkan produk.

---

## 💡 Fitur-Fitur Utama Aplikasi

1. 🔍 **Live Search Realtime**: Pencarian produk berdasarkan nama, deskripsi, atau kategori secara instan.
2. 🏷️ **Multi-Filter Kategori & Stok**: Penyaringan produk berdasarkan status ketersediaan dan jenis produk.
3. ❤️ **Wishlist Produk Favorit**: Menyimpan produk kesukaan dengan penanda badge jumlah di navbar.
4. 🛒 **Keranjang Belanja & Drawer Dinamis**: Manajemen kuantitas barang belanjaan secara mudah.
5. 🎟️ **Kupon Promo Diskon**: Gunakan kode promo `PAW2024` untuk mendapatkan potongan harga 10%.
6. 🌙 **Dark & Light Mode**: Peralihan tema gelap/terang dengan persistensi preferensi di `localStorage`.
7. 🚀 **Checkout Interaktif**: Proses checkout cepat disertai pembersihan state keranjang dan notifikasi toast.

---

## 🛠️ Cara Menginstal & Jalankan Aplikasi

### 1. Prasyarat
- Node.js versi 16+
- PostgreSQL Server

### 2. Persiapan Database
Buat database baru di PostgreSQL:
```sql
CREATE DATABASE toko_cart_db;
```

### 3. Konfigurasi Environment
Salin file `.env.example` menjadi `.env`, lalu sesuaikan kredensial PostgreSQL Anda:
```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=toko_cart_db
DB_USER=postgres
DB_PASS=password_db_anda
SESSION_SECRET=rahasia_super_aman
```

### 4. Instal Dependensi & Seeding Data
```bash
npm install
npm run seed
```

### 5. Jalankan Server Development
```bash
npm run dev
```

Buka browser di alamat `http://localhost:3000` untuk melihat aplikasi.

---

## 🔐 Credentials Login Admin Default
- **Username**: `admin`
- **Password**: `admin123`

---

*Dikembangkan untuk Tugas Praktikum Pengembangan Aplikasi Web (PAW) Week 11.*
