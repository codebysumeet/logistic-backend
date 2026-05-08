const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const {
  CallToolRequestSchema,
  ListToolsRequestSchema
} = require('@modelcontextprotocol/sdk/types.js');
const mongoose = require('mongoose');
require('dotenv').config();

const Driver = require('./models/Driver');
const Order = require('./models/Order');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/logistics_dashboard';

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.error('MCP Server Connected to MongoDB')) // Use stderr so it doesn't break stdio MCP protocol
  .catch(err => console.error('MongoDB connection error:', err));

const server = new Server(
  {
    name: 'logistics-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_closest_driver',
        description: 'Finds the driver closest to a specific order ID (e.g. ORD-42)',
        inputSchema: {
          type: 'object',
          properties: {
            orderId: {
              type: 'string',
              description: 'The ID of the order (e.g. ORD-42)',
            },
          },
          required: ['orderId'],
        },
      },
      {
        name: 'get_delayed_orders',
        description: 'Returns all orders that are currently pending',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'get_driver_status',
        description: 'Get the current status and location of a specific driver',
        inputSchema: {
          type: 'object',
          properties: {
            driverName: {
              type: 'string',
              description: 'The name of the driver (e.g. Driver A)',
            },
          },
          required: ['driverName'],
        },
      }
    ],
  };
});

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}


server.setRequestHandler(CallToolRequestSchema, async (request) => {
  switch (request.params.name) {
    case 'get_closest_driver': {
      const orderId = String(request.params.arguments.orderId);
      const order = await Order.findOne({ id: orderId });
      if (!order) {
        return { content: [{ type: 'text', text: `Order ${orderId} not found.` }] };
      }
      
      const drivers = await Driver.find({ status: { $ne: 'inactive' } });
      let closestDriver = null;
      let minDistance = Infinity;

      for (const driver of drivers) {
        const distance = getDistance(
          order.deliveryLocation.lat, order.deliveryLocation.lng,
          driver.location.lat, driver.location.lng
        );
        if (distance < minDistance) {
          minDistance = distance;
          closestDriver = driver;
        }
      }

      if (!closestDriver) {
        return { content: [{ type: 'text', text: 'No active drivers found.' }] };
      }

      return {
        content: [{
          type: 'text',
          text: `The closest driver to order ${orderId} is ${closestDriver.name}. They are approximately ${minDistance.toFixed(2)} km away. Their current status is ${closestDriver.status}.`
        }]
      };
    }

    case 'get_delayed_orders': {
      const delayedOrders = await Order.find({ status: 'pending' }).populate('assignedDriver');
      if (delayedOrders.length === 0) {
        return { content: [{ type: 'text', text: 'There are no pending or delayed orders.' }] };
      }
      
      const orderList = delayedOrders.map(o => `- ${o.id}: for ${o.customerName}`).join('\n');
      return {
        content: [{ type: 'text', text: `The following orders are pending:\n${orderList}` }]
      };
    }

    case 'get_driver_status': {
      const driverName = String(request.params.arguments.driverName);
      const driver = await Driver.findOne({ name: driverName }).populate('currentOrderId');
      if (!driver) {
        return { content: [{ type: 'text', text: `Driver ${driverName} not found.` }] };
      }

      const assignedOrder = driver.currentOrderId ? ` assigned to order ${driver.currentOrderId.id}` : ' not assigned to any order';
      return {
        content: [{ type: 'text', text: `Driver ${driver.name} is currently ${driver.status} and is${assignedOrder}. Location: Lat ${driver.location.lat.toFixed(4)}, Lng ${driver.location.lng.toFixed(4)}.` }]
      };
    }

    default:
      throw new Error('Unknown tool');
  }
});

async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Logistics MCP server running on stdio');
}

run().catch((error) => {
  console.error('Fatal error in MCP server:', error);
  process.exit(1);
});
