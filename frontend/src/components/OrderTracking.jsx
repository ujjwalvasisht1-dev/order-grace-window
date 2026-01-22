import React from 'react';
import { motion } from 'framer-motion';

function OrderTracking({ order, onShopMore }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="flex items-center px-4 py-3">
          <button className="p-1 -ml-1 mr-3">
            <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-medium text-gray-900">Order Details</h1>
        </div>
      </header>

      {/* Hero Image */}
      <div className="relative h-56 bg-gradient-to-b from-purple-600 to-pink-500 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <div className="w-32 h-32 mx-auto mb-2 bg-contain bg-center bg-no-repeat flex items-center justify-center">
              <span className="text-7xl">🛍️</span>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-lg px-4 py-1 inline-block">
              <span className="text-white font-bold text-lg">MINUT≡S</span>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative elements */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: `${10 + i * 20}%`,
              top: `${20 + (i % 2) * 40}%`
            }}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
          >
            <span className="text-3xl opacity-80">
              {['🥤', '🥖', '🍳', '🥬', '🧃'][i]}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Status Card */}
      <div className="px-4 -mt-6 relative z-10">
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-medium">Arriving on time</span>
            </div>
            <div className="flex items-center gap-1 border border-gray-200 rounded px-2 py-1">
              <span className="font-bold text-sm">10</span>
              <span className="text-xs text-gray-500">MINUT≡S</span>
            </div>
          </div>

          <button
            onClick={onShopMore}
            className="w-full py-3 border-2 border-pink-500 text-pink-500 font-medium rounded-lg"
          >
            Shop more from Minutes
          </button>
        </div>
      </div>

      {/* Order Status */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-xl">📦</span>
              <span className="font-medium text-gray-900">Items being packed</span>
            </div>
            <button className="text-flipkart-blue text-sm font-medium">See all items</button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-green-600">Confirmed</span>
            </div>
            <div className="flex-1 h-0.5 bg-green-500"></div>
            <div className="flex items-center gap-1">
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center animate-pulse">
                <span className="text-white text-xs">📦</span>
              </div>
              <span className="text-green-600">Packing</span>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200"></div>
            <div className="flex items-center gap-1">
              <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400 text-xs">🚴</span>
              </div>
              <span className="text-gray-400">Delivery</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Support */}
      <div className="px-4 mt-4">
        <button className="w-full bg-white rounded-xl p-4 flex items-center justify-center gap-2 text-pink-500 font-medium">
          <span>💬</span>
          Chat with us
        </button>
      </div>

      {/* Rate Experience */}
      <div className="px-4 mt-4">
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Rate your experience</h3>
          <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <span>👍</span>
              <span className="text-gray-600">Did you find this page helpful?</span>
            </div>
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Delivery Details */}
      <div className="px-4 mt-4 pb-8">
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Delivery details</h3>
          <div className="flex items-start gap-3">
            <span className="text-lg">🏠</span>
            <div>
              <span className="font-medium text-gray-900">Home</span>
              <p className="text-sm text-gray-500 mt-1">
                {order?.address?.line1 || 'C151, C Block, SJR Palazza City'}, {order?.address?.line2 || 'Sarjapur road, doddaka...'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderTracking;

