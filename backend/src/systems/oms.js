// Order Management System (OMS) Simulation
const { v4: uuidv4 } = require('uuid');
const { orders, systemLogs } = require('../data/mockData');

// Order states
const OrderState = {
  CREATED: 'CREATED',
  GRACE_HOLD: 'GRACE_HOLD',
  MODIFYING: 'MODIFYING',
  RELEASED: 'RELEASED',
  CANCELLED: 'CANCELLED',
  PICKING: 'PICKING',
  PACKED: 'PACKED',
  DISPATCHED: 'DISPATCHED',
  DELIVERED: 'DELIVERED'
};

const GRACE_WINDOW_SECONDS = 30;

function logSystemInteraction(from, to, action, data) {
  const log = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    from,
    to,
    action,
    data
  };
  systemLogs.push(log);
  // Keep only last 100 logs
  if (systemLogs.length > 100) {
    systemLogs.shift();
  }
  return log;
}

function createOrder(orderData, io) {
  const orderId = `FK${Date.now().toString().slice(-8)}`;
  const now = new Date();
  
  const order = {
    id: orderId,
    customerId: orderData.customerId || 'CUST001',
    items: orderData.items,
    address: orderData.address,
    darkStoreId: orderData.darkStoreId,
    originalAmount: orderData.totalAmount,
    currentAmount: orderData.totalAmount,
    paymentMethod: orderData.paymentMethod || 'CARD',
    state: OrderState.GRACE_HOLD,
    graceWindowStart: now.toISOString(),
    graceWindowEnd: new Date(now.getTime() + GRACE_WINDOW_SECONDS * 1000).toISOString(),
    graceWindowPaused: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    history: [{
      state: OrderState.GRACE_HOLD,
      timestamp: now.toISOString(),
      note: 'Order created, grace window started'
    }]
  };
  
  orders.set(orderId, order);
  
  // Log system interactions
  logSystemInteraction('CHECKOUT', 'OMS', 'ORDER_CREATED', { orderId, amount: order.currentAmount });
  logSystemInteraction('OMS', 'PROMISE', 'INITIATE_SOFT_RESERVE', { orderId, items: order.items });
  
  // Emit to connected clients
  if (io) {
    io.emit('system_log', systemLogs.slice(-10));
    io.emit('order_update', order);
  }
  
  return order;
}

function getOrder(orderId) {
  return orders.get(orderId);
}

function getAllOrders() {
  return Array.from(orders.values());
}

function updateOrderState(orderId, newState, note, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  order.state = newState;
  order.updatedAt = new Date().toISOString();
  order.history.push({
    state: newState,
    timestamp: new Date().toISOString(),
    note
  });
  
  orders.set(orderId, order);
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function pauseGraceWindow(orderId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  order.graceWindowPaused = true;
  order.state = OrderState.MODIFYING;
  order.updatedAt = new Date().toISOString();
  
  logSystemInteraction('APP', 'OMS', 'GRACE_WINDOW_PAUSED', { orderId });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function confirmOrder(orderId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  order.state = OrderState.RELEASED;
  order.graceWindowPaused = true;
  order.updatedAt = new Date().toISOString();
  order.history.push({
    state: OrderState.RELEASED,
    timestamp: new Date().toISOString(),
    note: 'Customer confirmed order, released to fulfillment'
  });
  
  logSystemInteraction('APP', 'OMS', 'ORDER_CONFIRMED', { orderId });
  logSystemInteraction('OMS', 'FF', 'RELEASE_ORDER', { orderId });
  logSystemInteraction('FF', 'WMS', 'COMMIT_INVENTORY', { orderId, items: order.items });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function cancelOrder(orderId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  order.state = OrderState.CANCELLED;
  order.graceWindowPaused = true;
  order.updatedAt = new Date().toISOString();
  order.history.push({
    state: OrderState.CANCELLED,
    timestamp: new Date().toISOString(),
    note: 'Customer cancelled order during grace window'
  });
  
  logSystemInteraction('APP', 'OMS', 'CANCEL_REQUEST', { orderId });
  logSystemInteraction('OMS', 'PROMISE', 'RELEASE_RESERVATION', { orderId });
  logSystemInteraction('PROMISE', 'WMS', 'UNLOCK_INVENTORY', { orderId, items: order.items });
  logSystemInteraction('OMS', 'CHECKOUT', 'INITIATE_REFUND', { orderId, amount: order.currentAmount });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function updateOrderItems(orderId, newItems, newAmount, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const previousAmount = order.currentAmount;
  order.items = newItems;
  order.currentAmount = newAmount;
  order.updatedAt = new Date().toISOString();
  
  const diff = newAmount - previousAmount;
  
  order.history.push({
    state: order.state,
    timestamp: new Date().toISOString(),
    note: `Items updated. Amount change: ${diff >= 0 ? '+' : ''}₹${diff}`
  });
  
  logSystemInteraction('APP', 'OMS', 'UPDATE_ITEMS', { orderId, itemCount: newItems.length });
  logSystemInteraction('OMS', 'PROMISE', 'UPDATE_RESERVATION', { orderId, items: newItems });
  logSystemInteraction('OMS', 'CHECKOUT', diff > 0 ? 'COLLECT_DIFFERENTIAL' : 'PROCESS_PARTIAL_REFUND', { 
    orderId, 
    amount: Math.abs(diff) 
  });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function updateOrderAddress(orderId, newAddress, newDarkStoreId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const previousDarkStore = order.darkStoreId;
  order.address = newAddress;
  order.darkStoreId = newDarkStoreId;
  order.updatedAt = new Date().toISOString();
  
  order.history.push({
    state: order.state,
    timestamp: new Date().toISOString(),
    note: `Address changed. Dark store: ${previousDarkStore} → ${newDarkStoreId}`
  });
  
  logSystemInteraction('APP', 'CHECKOUT', 'ADDRESS_CHANGE_REQUEST', { orderId, newAddress: newAddress.id });
  logSystemInteraction('CHECKOUT', 'PROMISE', 'TRIANGULATE_DARKSTORE', { orderId, pincode: newAddress.pincode });
  logSystemInteraction('PROMISE', 'OMS', 'NEW_DARKSTORE_ASSIGNED', { orderId, darkStoreId: newDarkStoreId });
  logSystemInteraction('OMS', 'WMS', 'TRANSFER_RESERVATION', { 
    orderId, 
    from: previousDarkStore, 
    to: newDarkStoreId 
  });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function finalizeModification(orderId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  order.state = OrderState.RELEASED;
  order.updatedAt = new Date().toISOString();
  order.history.push({
    state: OrderState.RELEASED,
    timestamp: new Date().toISOString(),
    note: 'Modification completed, order released to fulfillment'
  });
  
  logSystemInteraction('APP', 'OMS', 'MODIFICATION_COMPLETE', { orderId });
  logSystemInteraction('OMS', 'FF', 'RELEASE_ORDER', { orderId });
  logSystemInteraction('FF', 'WMS', 'COMMIT_INVENTORY', { orderId, items: order.items });
  logSystemInteraction('FF', 'WMS', 'START_PICKING', { orderId });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function getSystemLogs() {
  return systemLogs.slice(-50);
}

module.exports = {
  OrderState,
  GRACE_WINDOW_SECONDS,
  createOrder,
  getOrder,
  getAllOrders,
  updateOrderState,
  pauseGraceWindow,
  confirmOrder,
  cancelOrder,
  updateOrderItems,
  updateOrderAddress,
  finalizeModification,
  getSystemLogs,
  logSystemInteraction
};

