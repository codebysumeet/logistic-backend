const mongoose = require('mongoose');
const Driver = require('./models/Driver');
const Order = require('./models/Order');

// Simulates real-world driver movement along routes
module.exports = (io) => {
  const seedDatabase = async () => {
    const driverCount = await Driver.countDocuments();
    if (driverCount === 0) {
      console.log('Seeding initial data...');
      
      const driver1 = new Driver({name: "ishan",location: { lat: 20.2961, lng: 85.8245 },status: "active"});
      const driver2 = new Driver({ name: 'pratap', location: { lat: 20.3015, lng: 85.8200 }, status: 'active' });
      const driver3 = new Driver({name: "somu",location: {lat: 20.305, lng: 85.8307},status: "active"});
      
      await driver1.save();
      await driver2.save();
      await driver3.save();

      const order1 = new Order({
        id: "ORD-01",
        customerName: "rahul",
        deliveryLocation: { lat: 20.2961, lng: 85.8245 },
        status: "out_for_delivery",
        assignedDriver: driver1._id,
      });
      const order2 = new Order({
        id: "ORD-02",
        customerName: "Somesh pradhan",
        deliveryLocation: { lat: 20.3015, lng: 85.82 },
        status: "pending",
      });
      const order3 = new Order({
        id: "ORD-03",
        customerName: "amrita hota",
        deliveryLocation: { lat: 20.305, lng: 85.83 },
        status: "pending",
      });

      await order1.save();
      await order2.save();
      await order3.save();

      driver1.currentOrderId = order1._id;
      driver1.status = 'on_delivery';
      await driver1.save();
      
      console.log('Database seeded.');
    }
  };

  seedDatabase();

  // Simulate movement
  setInterval(async () => {
    try {
      const activeDrivers = await Driver.find({ status: { $in: ['active', 'on_delivery'] } });
      
      for (let driver of activeDrivers) {
        // Randomly move drivers slightly to simulate live tracking
        driver.location.lat += (Math.random() - 0.5) * 0.001;
        driver.location.lng += (Math.random() - 0.5) * 0.001;
        await driver.save();
        
        // Emit new location to frontend
        io.emit('driverLocationUpdate', {
          driverId: driver._id,
          location: driver.location
        });
      }
    } catch(err) {
      console.error('Simulator error:', err);
    }
  }, 2000); // Update every 3 seconds
};
