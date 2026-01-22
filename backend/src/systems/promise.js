// Promise System Simulation
// Handles dark store triangulation, inventory availability, soft reservations

const { darkStores, inventory, products } = require('../data/mockData');
const { logSystemInteraction } = require('./oms');

function findDarkStoreByPincode(pincode) {
  return darkStores.find(ds => ds.cluster.includes(pincode)) || null;
}

function getDarkStoreById(darkStoreId) {
  return darkStores.find(ds => ds.id === darkStoreId) || null;
}

function getAllDarkStores() {
  return darkStores;
}

function checkInventoryAvailability(darkStoreId, productIds) {
  const storeInventory = inventory[darkStoreId];
  if (!storeInventory) {
    return { available: [], unavailable: productIds };
  }
  
  const available = [];
  const unavailable = [];
  const lowStock = [];
  
  productIds.forEach(productId => {
    const item = storeInventory[productId];
    if (!item || item.quantity - item.softLocked <= 0) {
      unavailable.push(productId);
    } else {
      available.push(productId);
      if (item.quantity - item.softLocked === 1) {
        lowStock.push(productId);
      }
    }
  });
  
  return { available, unavailable, lowStock };
}

function getInventoryForDarkStore(darkStoreId) {
  const storeInventory = inventory[darkStoreId];
  if (!storeInventory) return [];
  
  return Object.entries(storeInventory).map(([productId, inv]) => {
    const product = products.find(p => p.id === productId);
    return {
      ...product,
      inventory: {
        available: inv.quantity - inv.softLocked,
        total: inv.quantity,
        softLocked: inv.softLocked
      }
    };
  });
}

function softReserveItems(darkStoreId, items, io) {
  const storeInventory = inventory[darkStoreId];
  if (!storeInventory) return false;
  
  // First, check if all items can be reserved
  for (const item of items) {
    const inv = storeInventory[item.productId];
    if (!inv || inv.quantity - inv.softLocked < item.quantity) {
      return false;
    }
  }
  
  // Reserve all items
  items.forEach(item => {
    storeInventory[item.productId].softLocked += item.quantity;
  });
  
  logSystemInteraction('PROMISE', 'WMS', 'SOFT_LOCK_INVENTORY', { 
    darkStoreId, 
    items: items.map(i => ({ productId: i.productId, qty: i.quantity }))
  });
  
  if (io) {
    io.emit('inventory_update', { darkStoreId, inventory: storeInventory });
  }
  
  return true;
}

function releaseReservation(darkStoreId, items, io) {
  const storeInventory = inventory[darkStoreId];
  if (!storeInventory) return false;
  
  items.forEach(item => {
    if (storeInventory[item.productId]) {
      storeInventory[item.productId].softLocked = Math.max(
        0, 
        storeInventory[item.productId].softLocked - item.quantity
      );
    }
  });
  
  logSystemInteraction('PROMISE', 'WMS', 'RELEASE_SOFT_LOCK', { 
    darkStoreId, 
    items: items.map(i => ({ productId: i.productId, qty: i.quantity }))
  });
  
  if (io) {
    io.emit('inventory_update', { darkStoreId, inventory: storeInventory });
  }
  
  return true;
}

function commitReservation(darkStoreId, items, io) {
  const storeInventory = inventory[darkStoreId];
  if (!storeInventory) return false;
  
  items.forEach(item => {
    if (storeInventory[item.productId]) {
      const inv = storeInventory[item.productId];
      inv.quantity -= item.quantity;
      inv.softLocked = Math.max(0, inv.softLocked - item.quantity);
    }
  });
  
  logSystemInteraction('WMS', 'INVENTORY', 'COMMIT_DEDUCTION', { 
    darkStoreId, 
    items: items.map(i => ({ productId: i.productId, qty: i.quantity }))
  });
  
  if (io) {
    io.emit('inventory_update', { darkStoreId, inventory: storeInventory });
  }
  
  return true;
}

function transferReservation(fromDarkStoreId, toDarkStoreId, items, io) {
  // Release from old store
  releaseReservation(fromDarkStoreId, items, io);
  
  // Reserve in new store
  const success = softReserveItems(toDarkStoreId, items, io);
  
  logSystemInteraction('PROMISE', 'WMS', 'TRANSFER_RESERVATION', { 
    from: fromDarkStoreId, 
    to: toDarkStoreId,
    items: items.map(i => ({ productId: i.productId, qty: i.quantity }))
  });
  
  return success;
}

function triangulateForAddress(address) {
  const darkStore = findDarkStoreByPincode(address.pincode);
  
  if (!darkStore) {
    return {
      serviceable: false,
      darkStore: null,
      message: 'Minutes is not available at this location'
    };
  }
  
  return {
    serviceable: true,
    darkStore,
    estimatedDelivery: '10 minutes'
  };
}

module.exports = {
  findDarkStoreByPincode,
  getDarkStoreById,
  getAllDarkStores,
  checkInventoryAvailability,
  getInventoryForDarkStore,
  softReserveItems,
  releaseReservation,
  commitReservation,
  transferReservation,
  triangulateForAddress
};

