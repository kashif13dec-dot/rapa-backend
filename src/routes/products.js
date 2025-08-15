const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const router = express.Router();

// public list & get
router.get('/', async (_req,res)=>{
  const items = await Product.find().sort({ createdAt:-1 });
  res.json(items);
});
router.get('/:id', async (req,res)=>{
  const item = await Product.findById(req.params.id);
  res.json(item);
});

// admin create
router.post('/', auth, async (req,res)=>{
  if(!req.user.isAdmin) return res.status(403).json({ msg:'Forbidden' });
  const p = await Product.create(req.body);
  res.json(p);
});

module.exports = router;
