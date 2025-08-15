const mongoose = require('mongoose');
const OrderSchema = new mongoose.Schema({
  email: String,
  items: [{ productId: String, title: String, price: Number, qty: Number }],
  amount: Number,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  status: { type: String, default: 'created' }
}, { timestamps: true });
module.exports = mongoose.model('Order', OrderSchema);
