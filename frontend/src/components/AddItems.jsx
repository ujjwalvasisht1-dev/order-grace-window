import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function AddItems({ onBack, onComplete }) {
  const [selectedItems, setSelectedItems] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [allProducts, setAllProducts] = useState([]);
  const { currentOrder, addItems, finalizeOrder, fetchProducts } = useOrder();

  // Fetch all products for the darkstore
  useEffect(() => {
    if (currentOrder?.darkStoreId) {
      fetchProducts(currentOrder.darkStoreId).then(products => {
        setAllProducts(products);
      });
    }
  }, [currentOrder?.darkStoreId]);

  const categories = ['All', 'Snacks', 'Dairy', 'Beverages', 'Bakery', 'Fresh Vegetables', 'Instant Food'];

  // Filter out items already in the order
  const orderProductIds = currentOrder?.items?.map(i => i.productId) || [];
  
  // Filter products by search and category
  const filteredProducts = allProducts.filter(product => {
    const notInOrder = !orderProductIds.includes(product.id);
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return notInOrder && matchesSearch && matchesCategory;
  });

  const toggleItem = (productId) => {
    setSelectedItems(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        return prev.filter(i => i.productId !== productId);
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setSelectedItems(prev => {
      return prev.map(item => {
        if (item.productId === productId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const getSelectedTotal = () => {
    return selectedItems.reduce((sum, item) => {
      const product = allProducts.find(p => p.id === item.productId);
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

  const getItemQuantity = (productId) => {
    const item = selectedItems.find(i => i.productId === productId);
    return item ? item.quantity : 0;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="flex items-center px-4 py-3">
          <button onClick={onBack} className="p-1 -ml-1 mr-3">
            <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-medium text-gray-900">Add More Items</h1>
        </div>
        
        {/* Search Bar */}
        <div className="px-4 pb-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-flipkart-blue"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Category Pills */}
        <div className="px-4 pb-3 overflow-x-auto">
          <div className="flex gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-flipkart-blue text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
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
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </h2>
          <span className="text-sm text-gray-500">{filteredProducts.length} items</span>
        </div>
        
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl block mb-3">🔍</span>
            <p className="text-gray-500">No products found</p>
            <p className="text-sm text-gray-400 mt-1">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => {
              const isSelected = selectedItems.some(i => i.productId === product.id);
              const quantity = getItemQuantity(product.id);
              const isLowStock = product.inventory?.available === 1;
              
              return (
                <motion.div
                  key={product.id}
                  whileTap={{ scale: 0.98 }}
                  className={`relative bg-white rounded-xl border-2 transition-all overflow-hidden ${
                    isSelected ? 'border-flipkart-blue shadow-lg' : 'border-gray-100'
                  }`}
                >
                  {/* Discount Badge */}
                  {product.mrp > product.price && (
                    <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-0.5 rounded z-10">
                      {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% off
                    </div>
                  )}

                  {/* Low Stock Warning */}
                  {isLowStock && (
                    <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded z-10">
                      Only 1 left!
                    </div>
                  )}
                  
                  {/* Product Image */}
                  <div className="h-28 bg-gray-50 flex items-center justify-center relative">
                    <span className="text-5xl">
                      {product.category === 'Snacks' ? '🍟' :
                       product.category === 'Dairy' ? '🥛' :
                       product.category === 'Beverages' ? '🥤' :
                       product.category === 'Bakery' ? '🍞' :
                       product.category === 'Fresh Vegetables' ? '🥬' :
                       product.category === 'Instant Food' ? '🍜' : '📦'}
                    </span>
                  </div>

                  {/* Product Details */}
                  <div className="p-3">
                    <p className="text-xs text-gray-500 mb-1">{product.weight}</p>
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 min-h-[40px]">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="font-bold text-gray-900">₹{product.price}</span>
                      {product.mrp > product.price && (
                        <span className="text-xs text-gray-400 line-through">₹{product.mrp}</span>
                      )}
                    </div>

                    {/* Add/Quantity Controls */}
                    <div className="mt-3">
                      {!isSelected ? (
                        <button
                          onClick={() => toggleItem(product.id)}
                          className="w-full py-2 border-2 border-flipkart-blue text-flipkart-blue font-medium rounded-lg text-sm hover:bg-blue-50 transition-colors"
                        >
                          + ADD
                        </button>
                      ) : (
                        <div className="flex items-center justify-center gap-0">
                          <button
                            onClick={() => {
                              if (quantity === 1) {
                                toggleItem(product.id);
                              } else {
                                updateQuantity(product.id, -1);
                              }
                            }}
                            className="w-9 h-9 bg-flipkart-blue text-white rounded-l-lg flex items-center justify-center"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                          <span className="w-10 h-9 bg-white border-t-2 border-b-2 border-flipkart-blue flex items-center justify-center text-sm font-medium">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(product.id, 1)}
                            className="w-9 h-9 bg-flipkart-blue text-white rounded-r-lg flex items-center justify-center"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-[430px] mx-auto shadow-lg">
        {selectedItems.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-gray-500">{selectedItems.reduce((sum, i) => sum + i.quantity, 0)} items added</p>
                <p className="text-lg font-semibold text-green-600">+₹{getSelectedTotal()}</p>
              </div>
              <button
                onClick={() => setSelectedItems([])}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear all
              </button>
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
          </>
        ) : (
          <button
            onClick={onComplete}
            className="w-full py-3 text-flipkart-blue font-medium border-2 border-gray-200 rounded-lg"
          >
            Continue without adding items
          </button>
        )}
      </div>
    </div>
  );
}

export default AddItems;
