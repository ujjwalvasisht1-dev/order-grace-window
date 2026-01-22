import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function ChangeAddress({ addresses, currentAddress, onBack, onComplete }) {
  const [selectedAddress, setSelectedAddress] = useState(currentAddress?.id);
  const [processing, setProcessing] = useState(false);
  const [unavailableItems, setUnavailableItems] = useState(null);
  const { currentOrder, changeAddress, finalizeOrder, removeItem } = useOrder();

  const handleSelectAddress = async (address) => {
    if (!address.serviceable) return;
    
    if (address.id === currentAddress?.id) {
      onComplete(currentAddress);
      return;
    }

    setSelectedAddress(address.id);
    setProcessing(true);

    try {
      const result = await changeAddress(currentOrder.id, address.id);
      
      if (!result.canProceed && result.unavailableItems) {
        setUnavailableItems(result.unavailableItems);
        setProcessing(false);
      } else {
        await finalizeOrder(currentOrder.id);
        onComplete(address);
      }
    } catch (err) {
      console.error('Failed to change address:', err);
      setProcessing(false);
    }
  };

  const handleRemoveUnavailableItems = async () => {
    setProcessing(true);
    try {
      // Remove each unavailable item
      for (const item of unavailableItems) {
        await removeItem(currentOrder.id, item.id);
      }
      await finalizeOrder(currentOrder.id);
      onComplete(addresses.find(a => a.id === selectedAddress));
    } catch (err) {
      console.error('Failed to remove items:', err);
      setProcessing(false);
    }
  };

  const getAddressIcon = (type) => {
    switch (type) {
      case 'HOME': return '🏠';
      case 'OFFICE': return '🏢';
      default: return '📍';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="flex items-center px-4 py-3">
          <button onClick={onBack} className="p-1 -ml-1 mr-3">
            <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-medium text-gray-900">Change Delivery Address</h1>
        </div>
      </header>

      {/* Address List */}
      <div className="p-4 space-y-3">
        <h2 className="font-semibold text-gray-900 mb-4">Select Delivery Address</h2>
        
        {addresses.map((address) => {
          const isSelected = address.id === currentAddress?.id;
          const isServiceable = address.serviceable;
          
          return (
            <motion.button
              key={address.id}
              onClick={() => handleSelectAddress(address)}
              disabled={!isServiceable || processing}
              whileTap={isServiceable ? { scale: 0.98 } : {}}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                isSelected 
                  ? 'border-flipkart-blue bg-blue-50' 
                  : isServiceable
                    ? 'border-gray-100 hover:border-gray-200'
                    : 'border-gray-100 bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Radio indicator */}
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center ${
                  isSelected ? 'border-flipkart-blue' : 'border-gray-300'
                }`}>
                  {isSelected && (
                    <div className="w-2.5 h-2.5 rounded-full bg-flipkart-blue"></div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{getAddressIcon(address.type)}</span>
                    <span className="font-medium text-gray-900">{address.type}</span>
                    {isSelected && (
                      <span className="text-xs bg-flipkart-blue text-white px-2 py-0.5 rounded">
                        Current
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-700 font-medium">{address.name}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {address.line1}, {address.line2}
                  </p>
                  <p className="text-sm text-gray-500">
                    {address.city} - {address.pincode}
                  </p>
                  <p className="text-sm text-gray-500">{address.phone}</p>
                  
                  {/* Serviceability Status */}
                  <div className="mt-2">
                    {isServiceable ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        All items available
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-red-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Minutes not available
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}

        {/* Add New Address */}
        <button className="w-full p-4 rounded-xl border-2 border-dashed border-gray-200 text-flipkart-blue font-medium flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Address
        </button>
      </div>

      {/* Processing Overlay */}
      {processing && !unavailableItems && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 flex flex-col items-center">
            <svg className="animate-spin w-10 h-10 text-flipkart-blue mb-3" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-gray-600">Checking availability...</p>
          </div>
        </div>
      )}

      {/* Unavailable Items Modal */}
      <AnimatePresence>
        {unavailableItems && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-end z-50"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white rounded-t-2xl w-full max-w-[430px] mx-auto p-6"
            >
              <div className="text-center mb-4">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-orange-100 flex items-center justify-center">
                  <span className="text-2xl">⚠️</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Some Items Unavailable</h3>
                <p className="text-sm text-gray-500 mt-1">
                  The following items are not available at the new location:
                </p>
              </div>

              <div className="space-y-2 mb-6 max-h-40 overflow-y-auto">
                {unavailableItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                      <span>🍟</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">₹{item.price}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleRemoveUnavailableItems}
                  disabled={processing}
                  className="w-full btn-flipkart-yellow"
                >
                  {processing ? 'Processing...' : 'Remove Items & Continue'}
                </button>
                <button
                  onClick={() => {
                    setUnavailableItems(null);
                    setSelectedAddress(currentAddress?.id);
                  }}
                  className="w-full py-3 text-gray-600 font-medium"
                >
                  Keep Current Address
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ChangeAddress;

