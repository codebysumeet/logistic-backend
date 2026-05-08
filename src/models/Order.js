const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  id: String,
  customerName: String,
  deliveryLocation: {
    lat: Number,
    lng: Number
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'picked_up', 'out_for_delivery', 'delivered'],
    default: 'pending'
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver'
  }
});

module.exports = mongoose.model('Order', orderSchema);
