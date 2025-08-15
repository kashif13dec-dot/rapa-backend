const mongoose = require('mongoose');
const ProductSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  images: [String],
  category: { type: String, enum: ['shoes','accessories','jackets'], default: 'shoes' },
  sizes: [String],
  stock: { type: Number, default: 100 },
  sku: String
}, { timestamps: true });
module.exports = mongoose.model('Product', ProductSchema);
