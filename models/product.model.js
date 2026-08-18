const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define(
  'Product',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.INTEGER, allowNull: false }, // rupiah, tanpa desimal
    stock: { type: DataTypes.INTEGER, defaultValue: 0 },
    category: { type: DataTypes.STRING, defaultValue: 'Pakaian' },
    discount: { type: DataTypes.INTEGER, defaultValue: 0 }, // persentase diskon
    rating: { type: DataTypes.FLOAT, defaultValue: 4.5 },
    imageUrl: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: 'products', timestamps: true }
);

module.exports = Product;
