import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function Dashboard() {
  const { orders, systemLogs, isConnected } = useOrder();
  const [selectedDarkStore, setSelectedDarkStore] = useState('DS001');
  const [resetting, setResetting] = useState(false);

  // Reset state on page load
  useEffect(() => {
    resetState();
  }, []);

  const resetState = async () => {
    setResetting(true);
    try {
      await fetch('/api/reset', { method: 'POST' });
      console.log('State reset on dashboard load');
    } catch (err) {
      console.error('Failed to reset state:', err);
    }
    setResetting(false);
  };

  const darkStores = [
    { id: 'DS001', name: 'Doddakannalli Hub' },
    { id: 'DS002', name: 'Whitefield Hub' },
    { id: 'DS003', name: 'Koramangala Hub' }
  ];

  const getStateColor = (state) => {
    switch (state) {
      case 'GRACE_HOLD': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'MODIFYING': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'RELEASED': return 'bg-green-100 text-green-800 border-green-300';
      case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-300';
      case 'PICKING': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStateIcon = (state) => {
    switch (state) {
      case 'GRACE_HOLD': return '⏳';
      case 'MODIFYING': return '✏️';
      case 'RELEASED': return '✅';
      case 'CANCELLED': return '❌';
      case 'PICKING': return '📦';
      default: return '📋';
    }
  };

  const filteredOrders = orders.filter(o => o.darkStoreId === selectedDarkStore);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">📦 WMS Dashboard</h1>
            <span className="text-sm text-gray-400">Order Grace Window Demo</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={resetState}
              disabled={resetting}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
            >
              <span className={resetting ? 'animate-spin' : ''}>🔄</span>
              {resetting ? 'Resetting...' : 'Reset Demo'}
            </button>
            <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              isConnected ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></span>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Dark Store Selection */}
        <aside className="w-64 bg-gray-800 border-r border-gray-700 min-h-[calc(100vh-73px)]">
          <div className="p-4">
            <h2 className="text-sm font-medium text-gray-400 mb-3">DARK STORES</h2>
            <div className="space-y-2">
              {darkStores.map(ds => (
                <button
                  key={ds.id}
                  onClick={() => setSelectedDarkStore(ds.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                    selectedDarkStore === ds.id
                      ? 'bg-flipkart-blue text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{ds.name}</span>
                    <span className="text-sm opacity-70">
                      {orders.filter(o => o.darkStoreId === ds.id).length}
                    </span>
                  </div>
                  <span className="text-xs opacity-60">{ds.id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="p-4 border-t border-gray-700">
            <h2 className="text-sm font-medium text-gray-400 mb-3">STATISTICS</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Grace Hold</span>
                <span className="text-yellow-400 font-medium">
                  {orders.filter(o => o.state === 'GRACE_HOLD').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Modifying</span>
                <span className="text-blue-400 font-medium">
                  {orders.filter(o => o.state === 'MODIFYING').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Released</span>
                <span className="text-green-400 font-medium">
                  {orders.filter(o => o.state === 'RELEASED').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Cancelled</span>
                <span className="text-red-400 font-medium">
                  {orders.filter(o => o.state === 'CANCELLED').length}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Orders Grid */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>📋</span>
              Orders at {darkStores.find(d => d.id === selectedDarkStore)?.name}
              <span className="text-sm text-gray-400 font-normal">
                ({filteredOrders.length} orders)
              </span>
            </h2>

            <div className="grid gap-4">
              <AnimatePresence>
                {filteredOrders.length === 0 ? (
                  <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-400">
                    <span className="text-4xl mb-4 block">📭</span>
                    <p>No orders at this dark store</p>
                    <p className="text-sm mt-2">Create an order from the customer app to see it here</p>
                  </div>
                ) : (
                  filteredOrders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-800 rounded-xl p-4 border border-gray-700"
                    >
                      {/* Order Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getStateIcon(order.state)}</span>
                          <div>
                            <h3 className="font-semibold">Order #{order.id}</h3>
                            <p className="text-sm text-gray-400">
                              {new Date(order.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full border ${getStateColor(order.state)}`}>
                          {order.state}
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="bg-gray-900 rounded-lg p-3 mb-4">
                        <h4 className="text-sm text-gray-400 mb-2">Items ({order.items.length})</h4>
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-sm">
                              <span className="text-gray-300">
                                {item.productId} x {item.quantity}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded ${
                                order.state === 'GRACE_HOLD' || order.state === 'MODIFYING'
                                  ? 'bg-yellow-900/50 text-yellow-400'
                                  : order.state === 'CANCELLED'
                                    ? 'bg-gray-700 text-gray-400'
                                    : 'bg-green-900/50 text-green-400'
                              }`}>
                                {order.state === 'CANCELLED' ? 'RELEASED' : 
                                 order.state === 'RELEASED' ? 'COMMITTED' : 'SOFT LOCKED'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Order Details */}
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Amount</span>
                          <p className="font-medium">₹{order.currentAmount}</p>
                        </div>
                        <div>
                          <span className="text-gray-400">Payment</span>
                          <p className="font-medium">{order.paymentMethod}</p>
                        </div>
                        <div>
                          <span className="text-gray-400">Address</span>
                          <p className="font-medium truncate">{order.address?.type || 'HOME'}</p>
                        </div>
                      </div>

                      {/* Grace Window Timer */}
                      {order.state === 'GRACE_HOLD' && !order.graceWindowPaused && (
                        <div className="mt-4 pt-4 border-t border-gray-700">
                          <div className="flex items-center gap-2 text-yellow-400">
                            <span className="animate-pulse">⏱️</span>
                            <span className="text-sm">Grace window active - Customer can modify</span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>

        {/* System Logs Sidebar */}
        <aside className="w-80 bg-gray-800 border-l border-gray-700 p-4 min-h-[calc(100vh-73px)]">
          <h2 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
            <span>📡</span> SYSTEM INTERACTIONS
          </h2>
          
          <div className="space-y-2 max-h-[calc(100vh-150px)] overflow-y-auto">
            <AnimatePresence>
              {systemLogs.slice().reverse().map((log, index) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-gray-900 rounded-lg p-3 text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-gray-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium log-${log.from.toLowerCase()}`}>
                      {log.from}
                    </span>
                    <span className="text-gray-500">→</span>
                    <span className={`font-medium log-${log.to.toLowerCase()}`}>
                      {log.to}
                    </span>
                  </div>
                  <p className="text-gray-400 mt-1">{log.action}</p>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {systemLogs.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <span className="text-2xl block mb-2">📭</span>
                <p className="text-sm">No system interactions yet</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Dashboard;

