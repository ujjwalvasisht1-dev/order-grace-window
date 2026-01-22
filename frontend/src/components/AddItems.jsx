import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function AddItems({ products, onBack, onComplete }) {
  const [selectedItems, setSelectedItems] = useState([]);
  const [processing, setProcessing] = useState(false);
  const { currentOrder, addItems, finalizeOrder } = useOrder();

  const toggleItem = (productId) => {
    setSelectedItems(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        return prev.filter(i => i.productId !== productId);
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const getSelectedTotal = () => {
    return selectedItems.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  const handleAddItems = async () => {
    if (selectedItems.length === 0) {
      onComplete();
      return;
    }

    setProcessing(true);
    try {
      await addItems(currentOrder.id, selectedItems);
      await finalizeOrder(currentOrder.id);
      onComplete();
    } catch (err) {
      console.error('Failed to add items:', err);
      setProcessing(false);
    }
  };

  // Filter out items already in the order
  const orderProductIds = currentOrder?.items?.map(i => i.productId) || [];
  const availableProducts = products.filter(p => !orderProductIds.includes(p.id));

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
          <h1 className="text-lg font-medium text-gray-900">Add More Items</h1>
        </div>
        
        {/* Info Banner */}
        <div className="px-4 pb-3">
          <div className="bg-blue-50 rounded-lg p-3 flex items-center gap-2">
            <span className="text-xl">💡</span>
            <p className="text-sm text-blue-800">
              Add items to your existing order. Pay only the difference!
            </p>
          </div>
        </div>
      </header>

      {/* Products Grid */}
      <div className="p-4 pb-32">
        <h2 className="font-semibold text-gray-900 mb-4">Quick Add</h2>
        
        <div className="grid grid-cols-2 gap-3">
          {availableProducts.map((product) => {
            const isSelected = selectedItems.some(i => i.productId === product.id);
            
            return (
              <motion.div
                key={product.id}
                whileTap={{ scale: 0.98 }}
                className={`relative bg-white rounded-xl border-2 transition-all ${
                  isSelected ? 'border-flipkart-blue shadow-lg' : 'border-gray-100'
                }`}
              >
                {/* Low Stock Warning */}
                {product.inventory?.available === 1 && (
                  <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                    Only 1 left!
                  </div>
                )}
                
                {/* Product Image */}
                <div className="h-24 bg-gray-50 rounded-t-lg flex items-center justify-center">
                  <span className="text-4xl">🍟</span>
                </div>
                
                {/* Add Button */}
                <button
                  onClick={() => toggleItem(product.id)}
                  className={`absolute top-2 right-2 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                    isSelected 
                      ? 'bg-flipkart-blue text-white' 
                      : 'bg-white border border-flipkart-blue text-flipkart-blue'
                  }`}
                >
                  {isSelected ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  )}
                </button>

                {/* Product Details */}
                <div className="p-3">
                  <p className="text-xs text-gray-500 mb-1">{product.weight}</p>
                  <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[40px]">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-semibold text-gray-900">₹{product.price}</span>
                    {product.mrp > product.price && (
                      <span className="text-xs text-gray-400 line-through">₹{product.mrp}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Fixed Bottom Bar */}
      {selectedItems.length > 0 && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-[430px] mx-auto shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-gray-500">{selectedItems.length} items added</p>
              <p className="text-lg font-semibold">+₹{getSelectedTotal()}</p>
            </div>
          </div>
          <button
            onClick={handleAddItems}
            disabled={processing}
            className={`w-full btn-flipkart-yellow ${processing ? 'opacity-50' : ''}`}
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : (
              `Pay ₹${getSelectedTotal()} & Add to Order`
            )}
          </button>
        </motion.div>
      )}

      {/* No items selected - show skip button */}
      {selectedItems.length === 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-[430px] mx-auto">
          <button
            onClick={onComplete}
            className="w-full py-3 text-flipkart-blue font-medium"
          >
            Skip - Continue with current order
          </button>
        </div>
      )}
    </div>
  );
}

export default AddItems;

