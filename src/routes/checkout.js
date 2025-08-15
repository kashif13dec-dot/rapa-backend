const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const router = express.Router();

const rzp = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Razorpay order
router.post('/create-order', async (req,res)=>{
  const { items, email } = req.body;
  const amount = Math.round(items.reduce((s,i)=> s + i.price * i.qty, 0) * 100); // paise
  const rzpOrder = await rzp.orders.create({ amount, currency:'INR', receipt: 'rcpt_'+Date.now() });
  const order = await Order.create({ email, items, amount: amount/100, razorpayOrderId: rzpOrder.id, status:'created' });
  res.json({ orderId: rzpOrder.id, amount, currency:'INR', receipt: rzpOrder.receipt });
});

// Verify signature
router.post('/verify', async (req,res)=>{
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
  hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
  const digest = hmac.digest('hex');
  const ok = (digest === razorpay_signature);
  if(ok){
    await Order.findOneAndUpdate({ razorpayOrderId: razorpay_order_id }, { razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, status:'paid' });
    return res.json({ ok:true });
  }
  res.status(400).json({ ok:false });
});

module.exports = router;
