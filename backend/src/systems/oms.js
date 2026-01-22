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
      note: 'Order created, OMS grace window started (30s)'
    }]
  };
  
  orders.set(orderId, order);
  
  // Log system interactions - Correct flow: CHECKOUT → OMS
  logSystemInteraction('CHECKOUT', 'OMS', 'ORDER_RECEIVED', { orderId, amount: order.currentAmount });
  logSystemInteraction('OMS', 'OMS', 'GRACE_WINDOW_STARTED', { orderId, duration: '30 seconds' });
  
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

function pauseGraceWindow(orderId, action, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  order.graceWindowPaused = true;
  order.state = OrderState.MODIFYING;
  order.updatedAt = new Date().toISOString();
  
  logSystemInteraction('APP', 'OMS', `USER_ACTION: ${action}`, { orderId });
  logSystemInteraction('OMS', 'OMS', 'GRACE_WINDOW_PAUSED', { orderId, action });
  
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
    note: 'Customer confirmed, OMS released to fulfillment'
  });
  
  // Correct flow: OMS → FF → WMS + CL
  logSystemInteraction('APP', 'OMS', 'CONFIRM_ORDER', { orderId });
  logSystemInteraction('OMS', 'OMS', 'GRACE_WINDOW_ENDED', { orderId, reason: 'User confirmed' });
  logSystemInteraction('OMS', 'FF', 'RELEASE_ORDER', { orderId, items: order.items.length });
  logSystemInteraction('FF', 'WMS', 'CREATE_PICK_LIST', { orderId, items: order.items });
  logSystemInteraction('FF', 'CL', 'CREATE_DELIVERY_EXPECTATION', { orderId, address: order.address?.type });
  logSystemInteraction('WMS', 'WMS', 'RESERVE_INVENTORY', { orderId, status: 'COMMITTED' });
  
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
    note: 'Customer cancelled during grace window - NO FF/WMS/CL'
  });
  
  // Correct flow: OMS → CHECKOUT (refund) → STOP (no FF, WMS, CL)
  logSystemInteraction('APP', 'OMS', 'CANCEL_ORDER', { orderId });
  logSystemInteraction('OMS', 'OMS', 'GRACE_WINDOW_ENDED', { orderId, reason: 'Cancelled' });
  logSystemInteraction('OMS', 'CHECKOUT', 'INITIATE_REFUND', { orderId, amount: order.currentAmount });
  logSystemInteraction('CHECKOUT', 'CHECKOUT', 'REFUND_PROCESSED', { orderId, amount: order.currentAmount, status: 'SUCCESS' });
  logSystemInteraction('OMS', 'OMS', 'ORDER_TERMINATED', { orderId, note: 'Flow stopped at OMS - No FF/WMS/CL' });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function initiateAddressChange(orderId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  // OMS → Promise to find darkstore in new cluster
  logSystemInteraction('OMS', 'PROMISE', 'QUERY_DARKSTORE_FOR_ADDRESS', { orderId });
  
  if (io) {
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function completeAddressChange(orderId, newAddress, newDarkStoreId, unavailableItems, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  const previousDarkStore = order.darkStoreId;
  order.address = newAddress;
  order.darkStoreId = newDarkStoreId;
  order.updatedAt = new Date().toISOString();
  
  // Promise returns darkstore and availability info
  logSystemInteraction('PROMISE', 'OMS', 'DARKSTORE_FOUND', { 
    orderId, 
    darkStoreId: newDarkStoreId,
    unavailableItems: unavailableItems?.length || 0
  });
  
  if (unavailableItems && unavailableItems.length > 0) {
    logSystemInteraction('PROMISE', 'APP', 'SHOW_UNAVAILABLE_ITEMS', { 
      orderId, 
      items: unavailableItems.map(i => i.name)
    });
  }
  
  order.history.push({
    state: order.state,
    timestamp: new Date().toISOString(),
    note: `Address changed. Dark store: ${previousDarkStore} → ${newDarkStoreId}`
  });
  
  if (io) {
    io.emit('order_update', order);
    io.emit('system_log', systemLogs.slice(-10));
  }
  
  return order;
}

function initiateAddItems(orderId, io) {
  const order = orders.get(orderId);
  if (!order) return null;
  
  // OMS → Promise to show product catalog
  logSystemInteraction('OMS', 'PROMISE', 'REQUEST_PRODUCT_CATALOG', { orderId, darkStoreId: order.darkStoreId });
  logSystemInteraction('PROMISE', 'APP', 'SHOW_PRODUCT_CATALOG', { orderId, darkStoreId: order.darkStoreId });
  
  if (io) {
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
  
  // User modified items, now checkout handles payment
  logSystemInteraction('APP', 'OMS', 'ITEMS_MODIFIED', { orderId, itemCount: newItems.length, amountChange: diff });
  
  if (diff > 0) {
    logSystemInteraction('OMS', 'CHECKOUT', 'COLLECT_ADDITIONAL_PAYMENT', { orderId, amount: diff });
  } else if (diff < 0) {
    logSystemInteraction('OMS', 'CHECKOUT', 'PROCESS_PARTIAL_REFUND', { orderId, amount: Math.abs(diff) });
  }
  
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
    note: 'Modification completed, OMS released to fulfillment'
  });
  
  // Checkout confirms to OMS, then OMS → FF → WMS + CL
  logSystemInteraction('CHECKOUT', 'OMS', 'PAYMENT_CONFIRMED', { orderId, amount: order.currentAmount });
  logSystemInteraction('OMS', 'OMS', 'MODIFICATION_COMPLETE', { orderId });
  logSystemInteraction('OMS', 'FF', 'RELEASE_ORDER', { orderId, items: order.items.length });
  logSystemInteraction('FF', 'WMS', 'CREATE_PICK_LIST', { orderId, items: order.items });
  logSystemInteraction('FF', 'CL', 'CREATE_DELIVERY_EXPECTATION', { orderId, address: order.address?.type });
  logSystemInteraction('WMS', 'WMS', 'RESERVE_INVENTORY', { orderId, status: 'COMMITTED' });
  logSystemInteraction('WMS', 'WMS', 'ASSIGN_PICKER', { orderId, status: 'PICKING_STARTED' });
  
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
  initiateAddressChange,
  completeAddressChange,
  initiateAddItems,
  updateOrderItems,
  updateOrderAddress,
  finalizeModification,
  getSystemLogs,
  logSystemInteraction
};
