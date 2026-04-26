const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./db');

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./authroutes'));
app.use('/api/products', require('./productroutes'));
app.use('/api/pricing', require('./pricingroutes'));
app.use('/api/admin', require('./adminroutes'));
app.use('/api/contact', require('./contactroutes'));

app.get('/', (req, res) => {
  res.json({
    message: '🚀 SmartPrice AI Backend is Running!',
    status: 'OK',
    version: '1.0.0'
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '❌ API route not found'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: err.message
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ SmartPrice AI Server running on port ${PORT}`);
});


