import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';

const OrderContext = createContext(null);

const SOCKET_URL = 'http://localhost:3001';

export function OrderProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [orders, setOrders] = useState([]);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [systemLogs, setSystemLogs] = useState([]);
  const [inventory, setInventory] = useState({});
  const [products, setProducts] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    
    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('orders_sync', (allOrders) => {
      setOrders(allOrders);
    });

    newSocket.on('order_update', (order) => {
      setOrders(prev => {
        const existing = prev.findIndex(o => o.id === order.id);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = order;
          return updated;
        }
        return [...prev, order];
      });
      
      if (currentOrder && currentOrder.id === order.id) {
        setCurrentOrder(order);
      }
    });

    newSocket.on('system_log', (logs) => {
      setSystemLogs(logs);
    });

    newSocket.on('inventory_update', ({ darkStoreId, inventory: inv }) => {
      setInventory(prev => ({
        ...prev,
        [darkStoreId]: inv
      }));
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetchProducts();
    fetchAddresses();
  }, []);

  const fetchProducts = async (darkStoreId) => {
    try {
      const url = darkStoreId 
        ? `/api/products?darkStoreId=${darkStoreId}`
        : '/api/products';
      const res = await fetch(url);
      const data = await res.json();
      setProducts(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch products:', err);
      return [];
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await fetch('/api/addresses');
      const data = await res.json();
      setAddresses(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
      return [];
    }
  };

  const createOrder = async (orderData) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      const order = await res.json();
      setCurrentOrder(order);
      return order;
    } catch (err) {
      console.error('Failed to create order:', err);
      throw err;
    }
  };

  const pauseGraceWindow = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/pause`, { method: 'POST' });
      const order = await res.json();
      setCurrentOrder(order);
      return order;
    } catch (err) {
      console.error('Failed to pause grace window:', err);
      throw err;
    }
  };

  const confirmOrder = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/confirm`, { method: 'POST' });
      const order = await res.json();
      setCurrentOrder(order);
      return order;
    } catch (err) {
      console.error('Failed to confirm order:', err);
      throw err;
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, { method: 'POST' });
      const order = await res.json();
      setCurrentOrder(order);
      return order;
    } catch (err) {
      console.error('Failed to cancel order:', err);
      throw err;
    }
  };

  const addItems = async (orderId, items) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      if (data.order) {
        setCurrentOrder(data.order);
      }
      return data;
    } catch (err) {
      console.error('Failed to add items:', err);
      throw err;
    }
  };

  const removeItem = async (orderId, productId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/items/${productId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.order) {
        setCurrentOrder(data.order);
      }
      return data;
    } catch (err) {
      console.error('Failed to remove item:', err);
      throw err;
    }
  };

  const changeAddress = async (orderId, addressId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/address`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addressId })
      });
      const data = await res.json();
      if (data.order) {
        setCurrentOrder(data.order);
      }
      return data;
    } catch (err) {
      console.error('Failed to change address:', err);
      throw err;
    }
  };

  const finalizeOrder = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/finalize`, { method: 'POST' });
      const order = await res.json();
      setCurrentOrder(order);
      return order;
    } catch (err) {
      console.error('Failed to finalize order:', err);
      throw err;
    }
  };

  const value = {
    socket,
    isConnected,
    orders,
    currentOrder,
    setCurrentOrder,
    systemLogs,
    inventory,
    products,
    addresses,
    fetchProducts,
    fetchAddresses,
    createOrder,
    pauseGraceWindow,
    confirmOrder,
    cancelOrder,
    addItems,
    removeItem,
    changeAddress,
    finalizeOrder
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
}

