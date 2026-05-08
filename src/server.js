const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/logistics_dashboard';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const Driver = require('./models/Driver');
const Order = require('./models/Order');

// REST Endpoints
app.get('/api/drivers', async (req, res) => {
  try {
    const drivers = await Driver.find({});
    res.json(drivers);
  } catch(err) {
    res.status(500).json({error: err.message});
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find({}).populate('assignedDriver');
    res.json(orders);
  } catch(err) {
    res.status(500).json({error: err.message});
  }
});

app.get('/api/analytics', async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
    const pendingOrders = await Order.countDocuments({ status: { $ne: 'delivered' } });
    const activeDrivers = await Driver.countDocuments({ status: 'active' });

    res.json({
      totalOrders,
      deliveredOrders,
      pendingOrders,
      activeDrivers
    });
  } catch(err) {
    res.status(500).json({error: err.message});
  }
});

io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

require('./simulator')(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
