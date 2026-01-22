const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const { products, addresses, inventory } = require('./data/mockData');
const oms = require('./systems/oms');
const promise = require('./systems/promise');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// ============== PRODUCT ROUTES ==============

app.get('/api/products', (req, res) => {
  const { darkStoreId } = req.query;
  if (darkStoreId) {
    const inventoryWithProducts = promise.getInventoryForDarkStore(darkStoreId);
    res.json(inventoryWithProducts);
  } else {
    res.json(products);
  }
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// ============== ADDRESS ROUTES ==============

app.get('/api/addresses', (req, res) => {
  // Add serviceability info to each address
  const addressesWithService = addresses.map(addr => {
    const triangulation = promise.triangulateForAddress(addr);
    return {
      ...addr,
      serviceable: triangulation.serviceable,
      darkStore: triangulation.darkStore,
      estimatedDelivery: triangulation.estimatedDelivery,
      message: triangulation.message
    };
  });
  res.json(addressesWithService);
});

app.post('/api/addresses/check', (req, res) => {
  const { pincode } = req.body;
  const darkStore = promise.findDarkStoreByPincode(pincode);
  if (darkStore) {
    res.json({ serviceable: true, darkStore, estimatedDelivery: '10 minutes' });
  } else {
    res.json({ serviceable: false, message: 'Minutes is not available at this location' });
  }
});

// ============== ORDER ROUTES ==============

app.post('/api/orders', (req, res) => {
  const { items, address, totalAmount, paymentMethod } = req.body;
  
  // Triangulate dark store
  const triangulation = promise.triangulateForAddress(address);
  if (!triangulation.serviceable) {
    return res.status(400).json({ error: triangulation.message });
  }
  
  // Create order with grace hold
  const order = oms.createOrder({
    items,
    address,
    darkStoreId: triangulation.darkStore.id,
    totalAmount,
    paymentMethod
  }, io);
  
  // Soft reserve inventory
  promise.softReserveItems(order.darkStoreId, items, io);
  
  res.json(order);
});

app.get('/api/orders', (req, res) => {
  res.json(oms.getAllOrders());
});

app.get('/api/orders/:id', (req, res) => {
  const order = oms.getOrder(req.params.id);
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// ============== GRACE WINDOW ACTIONS ==============

// Pause grace window (when user clicks any action)
app.post('/api/orders/:id/pause', (req, res) => {
  const order = oms.pauseGraceWindow(req.params.id, io);
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// Confirm order immediately
app.post('/api/orders/:id/confirm', (req, res) => {
  const order = oms.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Commit inventory
  promise.commitReservation(order.darkStoreId, order.items, io);
  
  // Confirm order
  const confirmedOrder = oms.confirmOrder(req.params.id, io);
  res.json(confirmedOrder);
});

// Cancel order
app.post('/api/orders/:id/cancel', (req, res) => {
  const order = oms.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Release inventory
  promise.releaseReservation(order.darkStoreId, order.items, io);
  
  // Cancel order
  const cancelledOrder = oms.cancelOrder(req.params.id, io);
  res.json(cancelledOrder);
});

// Add items to order
app.post('/api/orders/:id/items', (req, res) => {
  const { items } = req.body;
  const order = oms.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Check availability
  const productIds = items.map(i => i.productId);
  const availability = promise.checkInventoryAvailability(order.darkStoreId, productIds);
  
  if (availability.unavailable.length > 0) {
    return res.status(400).json({ 
      error: 'Some items are not available',
      unavailable: availability.unavailable 
    });
  }
  
  // Reserve new items
  promise.softReserveItems(order.darkStoreId, items, io);
  
  // Calculate new total
  const newItems = [...order.items, ...items];
  const newTotal = newItems.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  
  // Update order
  const updatedOrder = oms.updateOrderItems(req.params.id, newItems, newTotal, io);
  res.json({
    order: updatedOrder,
    differential: newTotal - order.originalAmount
  });
});

// Remove items from order
app.delete('/api/orders/:id/items/:productId', (req, res) => {
  const order = oms.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  const itemToRemove = order.items.find(i => i.productId === req.params.productId);
  if (!itemToRemove) {
    return res.status(404).json({ error: 'Item not in order' });
  }
  
  // Release reservation for removed item
  promise.releaseReservation(order.darkStoreId, [itemToRemove], io);
  
  // Update order items
  const newItems = order.items.filter(i => i.productId !== req.params.productId);
  const newTotal = newItems.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  
  const updatedOrder = oms.updateOrderItems(req.params.id, newItems, newTotal, io);
  res.json({
    order: updatedOrder,
    refundAmount: order.currentAmount - newTotal
  });
});

// Change address
app.put('/api/orders/:id/address', (req, res) => {
  const { addressId } = req.body;
  const order = oms.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  const newAddress = addresses.find(a => a.id === addressId);
  if (!newAddress) {
    return res.status(404).json({ error: 'Address not found' });
  }
  
  // Triangulate new dark store
  const triangulation = promise.triangulateForAddress(newAddress);
  if (!triangulation.serviceable) {
    return res.status(400).json({ error: triangulation.message });
  }
  
  // Check inventory at new dark store
  const productIds = order.items.map(i => i.productId);
  const availability = promise.checkInventoryAvailability(triangulation.darkStore.id, productIds);
  
  if (availability.unavailable.length > 0) {
    // Return which items are unavailable
    const unavailableProducts = availability.unavailable.map(pid => 
      products.find(p => p.id === pid)
    );
    return res.json({
      canProceed: false,
      unavailableItems: unavailableProducts,
      newDarkStore: triangulation.darkStore,
      message: 'Some items are not available at the new location'
    });
  }
  
  // Transfer reservation
  promise.transferReservation(order.darkStoreId, triangulation.darkStore.id, order.items, io);
  
  // Update order
  const updatedOrder = oms.updateOrderAddress(req.params.id, newAddress, triangulation.darkStore.id, io);
  
  res.json({
    canProceed: true,
    order: updatedOrder,
    newDarkStore: triangulation.darkStore
  });
});

// Finalize modifications and release to fulfillment
app.post('/api/orders/:id/finalize', (req, res) => {
  const order = oms.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Commit inventory
  promise.commitReservation(order.darkStoreId, order.items, io);
  
  // Finalize order
  const finalizedOrder = oms.finalizeModification(req.params.id, io);
  res.json(finalizedOrder);
});

// ============== INVENTORY ROUTES ==============

app.get('/api/inventory/:darkStoreId', (req, res) => {
  const darkStoreInventory = inventory[req.params.darkStoreId];
  if (darkStoreInventory) {
    res.json(darkStoreInventory);
  } else {
    res.status(404).json({ error: 'Dark store not found' });
  }
});

app.get('/api/darkstores', (req, res) => {
  res.json(promise.getAllDarkStores());
});

// ============== SYSTEM LOGS ==============

app.get('/api/system/logs', (req, res) => {
  res.json(oms.getSystemLogs());
});

// ============== RESET STATE ==============

app.post('/api/reset', (req, res) => {
  // Clear all orders
  const { orders, systemLogs, inventory } = require('./data/mockData');
  orders.clear();
  systemLogs.length = 0;
  
  // Reset inventory to initial state (all products)
  const initialInventory = {
    'DS001': {
      'P001': { quantity: 25, softLocked: 0 },
      'P002': { quantity: 18, softLocked: 0 },
      'P003': { quantity: 12, softLocked: 0 },
      'P004': { quantity: 30, softLocked: 0 },
      'P005': { quantity: 22, softLocked: 0 },
      'P006': { quantity: 15, softLocked: 0 },
      'P007': { quantity: 40, softLocked: 0 },
      'P008': { quantity: 20, softLocked: 0 },
      'P009': { quantity: 35, softLocked: 0 },
      'P010': { quantity: 50, softLocked: 0 },
      'P011': { quantity: 28, softLocked: 0 },
      'P012': { quantity: 32, softLocked: 0 },
      'P013': { quantity: 15, softLocked: 0 },
      'P014': { quantity: 45, softLocked: 0 },
      'P015': { quantity: 60, softLocked: 0 },
      'P016': { quantity: 55, softLocked: 0 },
      'P017': { quantity: 40, softLocked: 0 },
      'P018': { quantity: 25, softLocked: 0 },
      'P019': { quantity: 18, softLocked: 0 },
      'P020': { quantity: 30, softLocked: 0 },
      'P021': { quantity: 22, softLocked: 0 },
      'P022': { quantity: 20, softLocked: 0 },
      'P023': { quantity: 15, softLocked: 0 },
      'P024': { quantity: 35, softLocked: 0 },
      'P025': { quantity: 28, softLocked: 0 },
      'P026': { quantity: 32, softLocked: 0 },
      'P027': { quantity: 30, softLocked: 0 },
      'P028': { quantity: 12, softLocked: 0 },
      'P029': { quantity: 20, softLocked: 0 },
      'P030': { quantity: 45, softLocked: 0 },
      'P031': { quantity: 38, softLocked: 0 },
      'P032': { quantity: 10, softLocked: 0 },
      'P033': { quantity: 25, softLocked: 0 }
    },
    'DS002': {
      'P001': { quantity: 20, softLocked: 0 },
      'P002': { quantity: 0, softLocked: 0 },
      'P003': { quantity: 8, softLocked: 0 },
      'P004': { quantity: 25, softLocked: 0 },
      'P005': { quantity: 15, softLocked: 0 },
      'P006': { quantity: 0, softLocked: 0 },
      'P007': { quantity: 30, softLocked: 0 },
      'P008': { quantity: 18, softLocked: 0 },
      'P009': { quantity: 28, softLocked: 0 },
      'P010': { quantity: 45, softLocked: 0 },
      'P011': { quantity: 22, softLocked: 0 },
      'P012': { quantity: 28, softLocked: 0 },
      'P013': { quantity: 0, softLocked: 0 },
      'P014': { quantity: 35, softLocked: 0 },
      'P015': { quantity: 50, softLocked: 0 },
      'P016': { quantity: 48, softLocked: 0 },
      'P017': { quantity: 32, softLocked: 0 },
      'P018': { quantity: 20, softLocked: 0 },
      'P019': { quantity: 12, softLocked: 0 },
      'P020': { quantity: 25, softLocked: 0 },
      'P021': { quantity: 18, softLocked: 0 },
      'P022': { quantity: 15, softLocked: 0 },
      'P023': { quantity: 10, softLocked: 0 },
      'P024': { quantity: 28, softLocked: 0 },
      'P025': { quantity: 22, softLocked: 0 },
      'P026': { quantity: 26, softLocked: 0 },
      'P027': { quantity: 24, softLocked: 0 },
      'P028': { quantity: 8, softLocked: 0 },
      'P029': { quantity: 15, softLocked: 0 },
      'P030': { quantity: 40, softLocked: 0 },
      'P031': { quantity: 32, softLocked: 0 },
      'P032': { quantity: 5, softLocked: 0 },
      'P033': { quantity: 20, softLocked: 0 }
    },
    'DS003': {
      'P001': { quantity: 22, softLocked: 0 },
      'P002': { quantity: 14, softLocked: 0 },
      'P003': { quantity: 1, softLocked: 0 },
      'P004': { quantity: 28, softLocked: 0 },
      'P005': { quantity: 19, softLocked: 0 },
      'P006': { quantity: 12, softLocked: 0 },
      'P007': { quantity: 35, softLocked: 0 },
      'P008': { quantity: 15, softLocked: 0 },
      'P009': { quantity: 30, softLocked: 0 },
      'P010': { quantity: 40, softLocked: 0 },
      'P011': { quantity: 25, softLocked: 0 },
      'P012': { quantity: 30, softLocked: 0 },
      'P013': { quantity: 12, softLocked: 0 },
      'P014': { quantity: 40, softLocked: 0 },
      'P015': { quantity: 55, softLocked: 0 },
      'P016': { quantity: 50, softLocked: 0 },
      'P017': { quantity: 35, softLocked: 0 },
      'P018': { quantity: 22, softLocked: 0 },
      'P019': { quantity: 15, softLocked: 0 },
      'P020': { quantity: 28, softLocked: 0 },
      'P021': { quantity: 20, softLocked: 0 },
      'P022': { quantity: 18, softLocked: 0 },
      'P023': { quantity: 12, softLocked: 0 },
      'P024': { quantity: 32, softLocked: 0 },
      'P025': { quantity: 25, softLocked: 0 },
      'P026': { quantity: 28, softLocked: 0 },
      'P027': { quantity: 27, softLocked: 0 },
      'P028': { quantity: 10, softLocked: 0 },
      'P029': { quantity: 18, softLocked: 0 },
      'P030': { quantity: 42, softLocked: 0 },
      'P031': { quantity: 35, softLocked: 0 },
      'P032': { quantity: 8, softLocked: 0 },
      'P033': { quantity: 22, softLocked: 0 }
    }
  };
  
  // Reset inventory
  Object.keys(initialInventory).forEach(dsId => {
    Object.assign(inventory[dsId], initialInventory[dsId]);
  });
  
  // Notify all clients
  io.emit('orders_sync', []);
  io.emit('system_log', []);
  io.emit('state_reset', { timestamp: new Date().toISOString() });
  
  console.log('🔄 State reset - All orders and logs cleared');
  res.json({ success: true, message: 'State reset successfully' });
});

// ============== SOCKET.IO ==============

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Send current state
  socket.emit('orders_sync', oms.getAllOrders());
  socket.emit('system_log', oms.getSystemLogs());
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ============== START SERVER ==============

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 Order Grace Window Backend                               ║
║   ─────────────────────────────────────────────────────────   ║
║                                                               ║
║   Server running on http://localhost:${PORT}                    ║
║                                                               ║
║   API Endpoints:                                              ║
║   • GET  /api/products         - List products                ║
║   • GET  /api/addresses        - List addresses               ║
║   • POST /api/orders           - Create order                 ║
║   • GET  /api/orders           - List orders                  ║
║   • POST /api/orders/:id/pause - Pause grace window           ║
║   • POST /api/orders/:id/confirm - Confirm order              ║
║   • POST /api/orders/:id/cancel  - Cancel order               ║
║   • POST /api/orders/:id/items   - Add items                  ║
║   • PUT  /api/orders/:id/address - Change address             ║
║   • GET  /api/system/logs        - System interaction logs    ║
║                                                               ║
║   WebSocket: Real-time updates on port ${PORT}                  ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

