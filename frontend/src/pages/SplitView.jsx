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
      'APP': 'bg-slate-500',
      'PROMISE': 'bg-emerald-500',
      'CHECKOUT': 'bg-blue-500',
      'OMS': 'bg-amber-500',
      'FF': 'bg-purple-500',
      'WMS': 'bg-pink-500',
      'CL': 'bg-cyan-500',
      'INVENTORY': 'bg-gray-500'
    };
    return colors[system] || 'bg-gray-500';
  };

  const getSystemEmoji = (system) => {
    const emojis = {
      'APP': '📱',
      'PROMISE': '🎯',
      'CHECKOUT': '💳',
      'OMS': '📋',
      'FF': '🚀',
      'WMS': '📦',
      'CL': '🚴'
    };
    return emojis[system] || '⚙️';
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
            <div className="flex items-center">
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
          </div>
        </header>

        {/* System Legend */}
        <div className="bg-gray-900 border-b border-gray-800 px-6 py-3">
          <div className="flex flex-wrap gap-3">
            {['PROMISE', 'CHECKOUT', 'OMS', 'FF', 'WMS', 'CL'].map(system => (
              <div key={system} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getSystemColor(system)}`}></div>
                <span className="text-xs text-gray-400">{system}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Architecture Diagram - Correct Flow */}
        <div className="bg-gray-900/50 p-4 border-b border-gray-800">
          <h3 className="text-xs text-gray-500 mb-3 uppercase tracking-wide">System Architecture</h3>
          
          {/* Main Flow */}
          <div className="flex items-center justify-between max-w-2xl mx-auto text-xs">
            {/* PROMISE */}
            <div className="text-center">
              <div className={`w-10 h-10 rounded-lg ${getSystemColor('PROMISE')} flex items-center justify-center mb-1`}>
                <span>{getSystemEmoji('PROMISE')}</span>
              </div>
              <span className="text-gray-400">PROMISE</span>
              <p className="text-[10px] text-gray-600 mt-0.5">Inventory</p>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-1 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-500">query</div>
            </div>
            
            {/* CHECKOUT */}
            <div className="text-center">
              <div className={`w-10 h-10 rounded-lg ${getSystemColor('CHECKOUT')} flex items-center justify-center mb-1`}>
                <span>{getSystemEmoji('CHECKOUT')}</span>
              </div>
              <span className="text-gray-400">CHECKOUT</span>
              <p className="text-[10px] text-gray-600 mt-0.5">Payment</p>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-1 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-500">order</div>
            </div>
            
            {/* OMS */}
            <div className="text-center relative">
              <div className={`w-10 h-10 rounded-lg ${getSystemColor('OMS')} flex items-center justify-center mb-1 ring-2 ring-amber-400/50`}>
                <span>{getSystemEmoji('OMS')}</span>
              </div>
              <span className="text-gray-400">OMS</span>
              <p className="text-[10px] text-amber-400 mt-0.5">30s Grace</p>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-1 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-500">fulfill</div>
            </div>
            
            {/* FF */}
            <div className="text-center">
              <div className={`w-10 h-10 rounded-lg ${getSystemColor('FF')} flex items-center justify-center mb-1`}>
                <span>{getSystemEmoji('FF')}</span>
              </div>
              <span className="text-gray-400">FF</span>
              <p className="text-[10px] text-gray-600 mt-0.5">Fulfillment</p>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-1 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-500">process</div>
            </div>
            
            {/* WMS */}
            <div className="text-center">
              <div className={`w-10 h-10 rounded-lg ${getSystemColor('WMS')} flex items-center justify-center mb-1`}>
                <span>{getSystemEmoji('WMS')}</span>
              </div>
              <span className="text-gray-400">WMS</span>
              <p className="text-[10px] text-gray-600 mt-0.5">Warehouse</p>
            </div>
            
            <div className="flex-1 h-0.5 bg-gray-700 mx-1 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-500">deliver</div>
            </div>
            
            {/* CL */}
            <div className="text-center">
              <div className={`w-10 h-10 rounded-lg ${getSystemColor('CL')} flex items-center justify-center mb-1`}>
                <span>{getSystemEmoji('CL')}</span>
              </div>
              <span className="text-gray-400">CL</span>
              <p className="text-[10px] text-gray-600 mt-0.5">Logistics</p>
            </div>
          </div>

          {/* Grace Window Actions Legend */}
          <div className="mt-4 grid grid-cols-2 gap-2 text-[10px]">
            <div className="bg-gray-800 rounded p-2">
              <span className="text-amber-400 font-medium">📍 Change Address:</span>
              <span className="text-gray-400 ml-1">OMS→Promise→Checkout→OMS→FF→WMS→CL</span>
            </div>
            <div className="bg-gray-800 rounded p-2">
              <span className="text-amber-400 font-medium">🛒 Add Items:</span>
              <span className="text-gray-400 ml-1">OMS→Promise→Checkout→OMS→FF→WMS→CL</span>
            </div>
            <div className="bg-gray-800 rounded p-2">
              <span className="text-red-400 font-medium">❌ Cancel:</span>
              <span className="text-gray-400 ml-1">OMS→Checkout (refund) → STOP</span>
            </div>
            <div className="bg-gray-800 rounded p-2">
              <span className="text-green-400 font-medium">✅ Confirm:</span>
              <span className="text-gray-400 ml-1">OMS→FF→WMS→CL (immediate)</span>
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
                   latestOrder.state === 'MODIFYING' ? '✏️' :
                   latestOrder.state === 'RELEASED' ? '✅' :
                   latestOrder.state === 'CANCELLED' ? '❌' : '📋'}
                </span>
                <div>
                  <h3 className="font-medium">Order #{latestOrder.id}</h3>
                  <p className="text-sm text-gray-400">
                    State: <span className={
                      latestOrder.state === 'GRACE_HOLD' ? 'text-amber-400' :
                      latestOrder.state === 'RELEASED' ? 'text-green-400' :
                      latestOrder.state === 'CANCELLED' ? 'text-red-400' : 'text-blue-400'
                    }>{latestOrder.state}</span>
                    {latestOrder.state === 'GRACE_HOLD' && ' (OMS holding)'}
                  </p>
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
                      <li>2. Complete payment to trigger OMS Grace Window</li>
                      <li>3. Try the 4 actions during 30s window:</li>
                      <li className="pl-4">• 📍 Change Address → OMS queries Promise</li>
                      <li className="pl-4">• 🛒 Add Items → Browse full catalog</li>
                      <li className="pl-4">• ❌ Cancel → Refund, no FF/WMS/CL</li>
                      <li className="pl-4">• ✅ Confirm → Immediate FF→WMS→CL</li>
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
                        <span>{getSystemEmoji(log.from)}</span>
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
                        <span>{getSystemEmoji(log.to)}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-gray-500">{log.from} → {log.to}</span>
                        <p className="text-sm font-medium text-gray-300">{log.action}</p>
                      </div>
                      {log.data && log.data.orderId && (
                        <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
                          {log.data.orderId}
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
