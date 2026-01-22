import React from 'react';
import { motion } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function OrderSuccess() {
  const { currentOrder } = useOrder();
  const savings = (currentOrder?.originalAmount || 317) - (currentOrder?.currentAmount || 183);

  return (
    <div className="min-h-screen bg-gradient-to-b from-minutes-magenta to-minutes-pink flex flex-col items-center justify-center relative overflow-hidden">
      {/* Floating coins animation */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ 
              x: Math.random() * 350, 
              y: Math.random() * 600,
              scale: 0.4 + Math.random() * 0.6,
              opacity: 0
            }}
            animate={{ 
              y: [null, Math.random() * 100 - 50],
              rotate: [0, 360],
              opacity: [0, 1, 1, 0]
            }}
            transition={{ 
              duration: 2 + Math.random() * 2, 
              repeat: Infinity,
              delay: Math.random() * 2
            }}
          >
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-yellow-600">⚡</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Success Animation */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="relative mb-8"
      >
        {/* Glow rings */}
        <motion.div 
          className="absolute inset-0 -m-12"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-full h-full rounded-full bg-yellow-200"></div>
        </motion.div>
        <motion.div 
          className="absolute inset-0 -m-6"
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.2, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
        >
          <div className="w-full h-full rounded-full bg-yellow-200"></div>
        </motion.div>
        
        {/* Main circle */}
        <div className="w-36 h-36 rounded-full bg-gradient-to-b from-yellow-200 via-yellow-300 to-yellow-500 flex items-center justify-center shadow-2xl relative">
          {/* Inner gradient circle */}
          <div className="w-24 h-24 rounded-full bg-gradient-to-b from-yellow-400 to-yellow-500 flex items-center justify-center">
            <motion.svg 
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="w-12 h-12 text-white"
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <motion.path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M5 13l4 4L19 7"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              />
            </motion.svg>
          </div>
          
          {/* Stars decoration */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                top: ['10%', '20%', '70%', '80%'][i],
                left: ['20%', '80%', '15%', '85%'][i],
              }}
              animate={{ 
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity,
                delay: i * 0.3
              }}
            >
              <span className="text-yellow-300 text-lg">✦</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Success Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center"
      >
        <h1 className="text-3xl font-semibold text-white mb-3">Order Placed</h1>
        <p className="text-white/80 text-lg mb-2">You saved ₹{savings}</p>
      </motion.div>

      {/* Minutes Branding */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-8 flex items-center gap-3"
      >
        <span className="text-white text-lg">Everything in</span>
        <div className="flex items-center">
          <span className="text-white font-bold text-2xl tracking-wider">MINUT≡S</span>
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
            className="ml-2"
          >
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center">
              <span className="text-yellow-700">⚡</span>
            </div>
          </motion.span>
        </div>
      </motion.div>

      {/* Loading indicator for transition */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-12"
      >
        <div className="flex items-center gap-2 text-white/60">
          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm">Preparing your order...</span>
        </div>
      </motion.div>
    </div>
  );
}

export default OrderSuccess;

