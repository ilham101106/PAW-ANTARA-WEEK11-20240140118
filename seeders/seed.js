require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, Admin, Product } = require('../models');

const SALT_ROUNDS = 10;

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Koneksi database berhasil');
    await sequelize.sync();

    const hashedPassword = await bcrypt.hash('admin123', SALT_ROUNDS);
    const [admin] = await Admin.findOrCreate({
      where: { username: 'admin' },
      defaults: { password: hashedPassword },
    });
    console.log('Admin siap:', admin.username);

    const existingProducts = await Product.count();
    if (existingProducts === 0) {
      await Product.bulkCreate([
        { name: 'Kaos Polos Cotton Combed 30s', description: 'Bahan adem, nyaman dipakai sehari-hari', price: 75000, stock: 50, category: 'Pakaian', discount: 10, rating: 4.8 },
        { name: 'Kemeja Flanel Casual', description: 'Motif kotak-kotak modern, bahan tebal', price: 150000, stock: 20, category: 'Pakaian', discount: 15, rating: 4.6 },
        { name: 'Celana Chino Slim Fit', description: 'Warna khaki elegan, bahan stretch lentur', price: 180000, stock: 15, category: 'Pakaian', discount: 0, rating: 4.7 },
        { name: 'Sepatu Sneakers Canvas Urban', description: 'Desain kasual trendi, sol karet empuk', price: 220000, stock: 30, category: 'Sepatu', discount: 20, rating: 4.9 },
        { name: 'Topi Baseball Classic', description: 'Strap adjustable, tersedia banyak warna', price: 45000, stock: 0, category: 'Aksesoris', discount: 0, rating: 4.3 },
        { name: 'Jaket Bomber Premium Water-Resistant', description: 'Bahan tebal anti angin, hangat & stylish', price: 250000, stock: 5, category: 'Pakaian', discount: 25, rating: 4.9 },
        { name: 'Jam Tangan Digital Sport', description: 'Tahan air 50m, fitur alarm & stopwatch', price: 195000, stock: 12, category: 'Aksesoris', discount: 5, rating: 4.5 },
        { name: 'Tas Ransel Laptop Minimalis', description: 'Kapasitas besar, slot kompartemen laptop 15 inch', price: 210000, stock: 8, category: 'Aksesoris', discount: 12, rating: 4.8 },
      ]);
      console.log('Produk dummy berhasil ditambahin');
    } else {
      console.log('Produk udah ada, skip supaya gak dobel');
    }

    console.log('\nSeeding selesai ✅');
    console.log('Login admin: username=admin password=admin123');
    process.exit(0);
  } catch (err) {
    console.error('Gagal seeding:', err.message);
    process.exit(1);
  }
}

seed();
