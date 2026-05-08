const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: String,
  location: {
    lat: Number,
    lng: Number
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'on_delivery'],
    default: 'active'
  },
  currentOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  }
});

module.exports = mongoose.model('Driver', driverSchema);
