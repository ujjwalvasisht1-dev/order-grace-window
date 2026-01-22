import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function SplitView() {
  const { orders, systemLogs, isConnected } = useOrder();
  const [showInstructions, setShowInstructions] = useState(true);
  const [resetting, setResetting] = useState(false);

  // Reset state on page load
  useEffect(() => {
    resetState();
  }, []);

  const resetState = async () => {
    setResetting(true);
    try {
      await fetch('/api/reset', { method: 'POST' });
      console.log('State reset on demo load');
    } catch (err) {
      console.error('Failed to reset state:', err);
    }
    setResetting(false);
  };

  const getSystemColor = (system) => {
    const colors = {
      'APP': 'bg-gray-500',
      'CHECKOUT': 'bg-blue-500',
      'OMS': 'bg-orange-500',
      'PROMISE': 'bg-green-500',
      'FF': 'bg-purple-500',
      'WMS': 'bg-pink-500',
      'INVENTORY': 'bg-cyan-500'
    };
    return colors[system] || 'bg-gray-500';
  };

  const latestOrder = orders[orders.length - 1];

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">
      {/* Left Side - Mobile App Frame */}
      <div className="w-1/2 p-8 flex items-center justify-center border-r border-gray-800">
        <div className="relative">
          {/* Phone Frame */}
          <div className="relative w-[375px] h-[812px] bg-black rounded-[50px] p-3 shadow-2xl">
            {/* Phone Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-black rounded-b-2xl z-10"></div>
            
            {/* Screen */}
            <div className="w-full h-full bg-white rounded-[40px] overflow-hidden">
              <iframe
                src="/"
                className="w-full h-full border-0"
                title="Customer App"
              />
            </div>
            
            {/* Home Indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-gray-600 rounded-full"></div>
          </div>
          
          {/* Phone Label */}
          <div className="text-center mt-4">
            <span className="text-gray-400 text-sm">📱 Customer App</span>
          </div>
        </div>
      </div>

      {/* Right Side - System Dashboard */}
      <div className="w-1/2 flex flex-col">
        {/* Header */}
        <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <span>🔄</span> System Interactions
              </h1>
              <p className="text-sm text-gray-400">Real-time API call visualization</p>
            </div>
            <button
              onClick={resetState}
              disabled={resetting}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors mr-2"
            >
              <span className={resetting ? 'animate-spin' : ''}>🔄</span>
              {resetting ? 'Resetting...' : 'Reset'}
            </button>
            <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              isConnected ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></span>
              {isConnected ? 'Live' : 'Disconnected'}
            </span>
          </div>
        </header>

        {/* System Legend */}
        <div className="bg-gray-900 border-b border-gray-800 px-6 py-3">
          <div className="flex flex-wrap gap-3">
            {['APP', 'CHECKOUT', 'OMS', 'PROMISE', 'FF', 'WMS'].map(system => (
              <div key={system} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getSystemColor(system)}`}></div>
                <span className="text-xs text-gray-400">{system}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Architecture Diagram */}
        <div className="bg-gray-900/50 p-6 border-b border-gray-800">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            {/* APP */}
            <div className="text-center">
              <div className={`w-12 h-12 rounded-lg ${getSystemColor('APP')} flex items-center justify-center mb-1`}>
                <span>📱</span>
              </div>
              <span className="text-xs text-gray-400">APP</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-2 relative">
              <motion.div
                className="absolute inset-y-0 left-0 bg-blue-500"
                animate={{ width: ['0%', '100%', '0%'] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            
            {/* CHECKOUT */}
            <div className="text-center">
              <div className={`w-12 h-12 rounded-lg ${getSystemColor('CHECKOUT')} flex items-center justify-center mb-1`}>
                <span>💳</span>
              </div>
              <span className="text-xs text-gray-400">CHECKOUT</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-2"></div>
            
            {/* OMS */}
            <div className="text-center">
              <div className={`w-12 h-12 rounded-lg ${getSystemColor('OMS')} flex items-center justify-center mb-1`}>
                <span>📋</span>
              </div>
              <span className="text-xs text-gray-400">OMS</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-2"></div>
            
            {/* PROMISE */}
            <div className="text-center">
              <div className={`w-12 h-12 rounded-lg ${getSystemColor('PROMISE')} flex items-center justify-center mb-1`}>
                <span>🎯</span>
              </div>
              <span className="text-xs text-gray-400">PROMISE</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-2"></div>
            
            {/* FF */}
            <div className="text-center">
              <div className={`w-12 h-12 rounded-lg ${getSystemColor('FF')} flex items-center justify-center mb-1`}>
                <span>🚀</span>
              </div>
              <span className="text-xs text-gray-400">FF</span>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-2"></div>
            
            {/* WMS */}
            <div className="text-center">
              <div className={`w-12 h-12 rounded-lg ${getSystemColor('WMS')} flex items-center justify-center mb-1`}>
                <span>📦</span>
              </div>
              <span className="text-xs text-gray-400">WMS</span>
            </div>
          </div>
        </div>

        {/* Current Order State */}
        {latestOrder && (
          <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {latestOrder.state === 'GRACE_HOLD' ? '⏳' :
                   latestOrder.state === 'RELEASED' ? '✅' :
                   latestOrder.state === 'CANCELLED' ? '❌' : '📋'}
                </span>
                <div>
                  <h3 className="font-medium">Order #{latestOrder.id}</h3>
                  <p className="text-sm text-gray-400">State: {latestOrder.state}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">₹{latestOrder.currentAmount}</p>
                <p className="text-sm text-gray-400">{latestOrder.items.length} items</p>
              </div>
            </div>
          </div>
        )}

        {/* System Logs */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence>
            {systemLogs.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <span className="text-5xl block mb-4">🎬</span>
                <h3 className="text-lg font-medium text-gray-300 mb-2">Ready for Demo</h3>
                <p className="text-gray-500 max-w-sm mx-auto">
                  Interact with the customer app on the left to see real-time system interactions here
                </p>
                
                {showInstructions && (
                  <div className="mt-6 bg-gray-800 rounded-xl p-4 max-w-sm mx-auto text-left">
                    <h4 className="font-medium text-gray-300 mb-3">Demo Steps:</h4>
                    <ol className="text-sm text-gray-400 space-y-2">
                      <li>1. Click "Place order" in the cart</li>
                      <li>2. Complete payment to see Grace Window</li>
                      <li>3. Try: Add Items, Change Address, Cancel, or Confirm</li>
                      <li>4. Watch system interactions appear here!</li>
                    </ol>
                    <button
                      onClick={() => setShowInstructions(false)}
                      className="mt-4 text-flipkart-blue text-sm"
                    >
                      Got it
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="space-y-3">
                {systemLogs.slice().reverse().map((log, index) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-gray-800 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg ${getSystemColor(log.from)} flex items-center justify-center`}>
                        <span className="text-white text-xs font-bold">{log.from.slice(0, 3)}</span>
                      </div>
                      
                      <div className="flex-1">
                        <motion.div
                          className="h-1 bg-gray-700 rounded-full overflow-hidden"
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 0.5 }}
                        >
                          <motion.div
                            className={`h-full ${getSystemColor(log.from)}`}
                            initial={{ x: '-100%' }}
                            animate={{ x: '100%' }}
                            transition={{ duration: 0.5 }}
                          />
                        </motion.div>
                      </div>
                      
                      <div className={`w-10 h-10 rounded-lg ${getSystemColor(log.to)} flex items-center justify-center`}>
                        <span className="text-white text-xs font-bold">{log.to.slice(0, 3)}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-300">{log.action}</span>
                      {log.data && (
                        <span className="text-xs text-gray-500">
                          {log.data.orderId ? `Order: ${log.data.orderId}` : ''}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default SplitView;

