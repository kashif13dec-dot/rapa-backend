require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const app = express();

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rapa';
mongoose.connect(MONGODB_URI).then(()=>console.log('Mongo connected')).catch(console.error);

// Models
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Order = require('./src/models/Order');

// Seed admin on first run
const bcrypt = require('bcryptjs');
(async ()=>{
  try{
    const count = await User.countDocuments({ isAdmin: true });
    if(count === 0){
      const email = process.env.ADMIN_EMAIL || 'admin@example.com';
      const pass = process.env.ADMIN_PASSWORD || 'Admin!123';
      const hash = await bcrypt.hash(pass, 10);
      await User.create({ email, passwordHash: hash, isAdmin: true });
      console.log('Seeded admin:', email);
    }
  }catch(e){
    console.error('Admin seed error', e);
  }
})();

app.get('/api/health', (_req,res)=>res.json({ ok:true }));

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/products', require('./src/routes/products'));
app.use('/api/checkout', require('./src/routes/checkout'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>console.log('Backend running on', PORT));
