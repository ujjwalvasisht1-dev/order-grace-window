import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

const GRACE_WINDOW_SECONDS = 30;

function GraceWindow({ onAddItems, onChangeAddress, onConfirm, onCancel }) {
  const [timeLeft, setTimeLeft] = useState(GRACE_WINDOW_SECONDS);
  const [isPaused, setIsPaused] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const { currentOrder, pauseGraceWindow, confirmOrder, cancelOrder } = useOrder();

  // Timer countdown
  useEffect(() => {
    if (isPaused || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Auto-confirm when timer expires
          handleConfirm();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, timeLeft]);

  const pauseAndNavigate = useCallback(async (action) => {
    setIsPaused(true);
    if (currentOrder) {
      await pauseGraceWindow(currentOrder.id);
    }
    action();
  }, [currentOrder, pauseGraceWindow]);

  const handleAddItems = () => {
    pauseAndNavigate(onAddItems);
  };

  const handleChangeAddress = () => {
    pauseAndNavigate(onChangeAddress);
  };

  const handleConfirm = async () => {
    setIsPaused(true);
    if (currentOrder) {
      await confirmOrder(currentOrder.id);
    }
    onConfirm();
  };

  const handleCancelClick = () => {
    setIsPaused(true);
    setShowCancelConfirm(true);
  };

  const handleCancelConfirm = async () => {
    if (currentOrder) {
      await cancelOrder(currentOrder.id);
    }
    onCancel();
  };

  const handleCancelDismiss = () => {
    setShowCancelConfirm(false);
    setIsPaused(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const timerProgress = (timeLeft / GRACE_WINDOW_SECONDS) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-minutes-magenta to-minutes-pink relative overflow-hidden">
      {/* Floating coins animation */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ 
              x: Math.random() * 300 + 50, 
              y: Math.random() * 400 + 100,
              scale: 0.5 + Math.random() * 0.5
            }}
            animate={{ 
              y: [null, Math.random() * 50 - 25],
              rotate: [0, 360]
            }}
            transition={{ 
              duration: 3 + Math.random() * 2, 
              repeat: Infinity, 
              repeatType: 'reverse' 
            }}
          >
            <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-yellow-600 text-xs">⚡</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-8">
        
        {/* Success Animation with Timer */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="relative mb-8"
        >
          {/* Outer glow rings */}
          <div className="absolute inset-0 -m-8">
            <div className="w-full h-full rounded-full bg-yellow-200/30 animate-ping-slow"></div>
          </div>
          <div className="absolute inset-0 -m-4">
            <div className="w-full h-full rounded-full bg-yellow-200/50"></div>
          </div>
          
          {/* Main circle with checkmark */}
          <div className="w-32 h-32 rounded-full bg-gradient-to-b from-yellow-200 to-yellow-400 flex items-center justify-center shadow-2xl">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring" }}
            >
              <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
          </div>

          {/* Timer ring */}
          <svg className="absolute inset-0 -m-2 w-36 h-36 -rotate-90">
            <circle
              cx="72"
              cy="72"
              r="68"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="4"
            />
            <circle
              cx="72"
              cy="72"
              r="68"
              fill="none"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 68}
              strokeDashoffset={2 * Math.PI * 68 * (1 - timerProgress / 100)}
              className="transition-all duration-1000"
            />
          </svg>
        </motion.div>

        {/* Order Placed Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-semibold text-white mb-2">Order Placed</h1>
          <p className="text-white/80">You saved ₹{currentOrder?.originalAmount - currentOrder?.currentAmount || 134}</p>
        </motion.div>

        {/* Timer Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className={`mb-8 text-center ${isPaused ? 'opacity-50' : ''}`}
        >
          <div className={`text-5xl font-bold text-white mb-2 ${!isPaused && timeLeft <= 10 ? 'timer-pulse text-yellow-300' : ''}`}>
            {formatTime(timeLeft)}
          </div>
          <p className="text-white/70 text-sm">
            {isPaused ? 'Timer paused - Make your changes' : 'Make changes to your order'}
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-sm space-y-3"
        >
          {/* Top Row - Add Items & Change Address */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleAddItems}
              className="flex flex-col items-center justify-center p-4 bg-white/20 backdrop-blur rounded-xl border border-white/30 transition-all hover:bg-white/30 active:scale-95"
            >
              <span className="text-2xl mb-1">🛒</span>
              <span className="text-white font-medium text-sm">Add Items</span>
            </button>
            
            <button
              onClick={handleChangeAddress}
              className="flex flex-col items-center justify-center p-4 bg-white/20 backdrop-blur rounded-xl border border-white/30 transition-all hover:bg-white/30 active:scale-95"
            >
              <span className="text-2xl mb-1">📍</span>
              <span className="text-white font-medium text-sm">Change Address</span>
            </button>
          </div>

          {/* Bottom Row - Cancel & Confirm */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCancelClick}
              className="flex flex-col items-center justify-center p-4 bg-red-500/20 backdrop-blur rounded-xl border border-red-300/30 transition-all hover:bg-red-500/30 active:scale-95"
            >
              <span className="text-2xl mb-1">❌</span>
              <span className="text-white font-medium text-sm">Cancel Order</span>
            </button>
            
            <button
              onClick={handleConfirm}
              className="flex flex-col items-center justify-center p-4 bg-green-500/30 backdrop-blur rounded-xl border border-green-300/50 transition-all hover:bg-green-500/40 active:scale-95"
            >
              <span className="text-2xl mb-1">✅</span>
              <span className="text-white font-medium text-sm">Confirm Now</span>
            </button>
          </div>
        </motion.div>

        {/* Order Summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center"
        >
          <p className="text-white/60 text-sm">
            🛍️ Your Order: {currentOrder?.items?.length || 7} items • ₹{currentOrder?.currentAmount || 183}
          </p>
        </motion.div>

        {/* Minutes Branding */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-6"
        >
          <div className="flex items-center justify-center gap-2 text-white">
            <span className="text-sm">Everything in</span>
            <span className="font-bold text-lg tracking-wider">MINUT≡S</span>
            <span className="text-yellow-400">⚡</span>
          </div>
        </motion.div>
      </div>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {showCancelConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-sm"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                  <span className="text-3xl">😢</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Cancel Order?</h3>
                <p className="text-gray-500">
                  Are you sure you want to cancel this order? Your refund will be processed within 3-5 business days.
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={handleCancelConfirm}
                  className="w-full py-3 bg-red-500 text-white font-medium rounded-lg hover:bg-red-600 transition-colors"
                >
                  Yes, Cancel Order
                </button>
                <button
                  onClick={handleCancelDismiss}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                >
                  No, Keep Order
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GraceWindow;

