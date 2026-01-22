import React from 'react';

function Cart({ cart, products, selectedAddress, onQuantityChange, onProceed, total, mrp }) {
  const discount = mrp - total;

  const getProductById = (productId) => {
    return products.find(p => p.id === productId) || {};
  };

  return (
    <div className="pb-24">
      {/* Delivery Address */}
      {selectedAddress && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Deliver to:</span>
                <span className="font-medium text-gray-900">{selectedAddress.name}, {selectedAddress.pincode}</span>
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">
                  {selectedAddress.type}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                {selectedAddress.line1}, {selectedAddress.line2}...
              </p>
            </div>
            <button className="text-flipkart-blue text-sm font-medium border border-gray-300 px-3 py-1 rounded">
              Change
            </button>
          </div>
        </div>
      )}

      {/* XtraSaver Banner */}
      <div className="mx-4 mt-3 p-3 bg-gradient-to-r from-red-500 to-green-500 rounded-lg">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔒</span>
            <div>
              <p className="font-medium text-sm">Save ₹10 or more with XtraSaver</p>
              <p className="text-xs opacity-90">Add items worth ₹516 <span className="underline">View items</span></p>
            </div>
          </div>
          <span className="text-sm">2 / 3</span>
        </div>
      </div>

      {/* Cart Header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">Your Cart</h2>
        <span className="text-gray-500 text-sm">{cart.length} Items</span>
      </div>

      {/* Cart Items */}
      <div className="px-4 space-y-4">
        {cart.map((item) => {
          const product = getProductById(item.productId);
          return (
            <div key={item.productId} className="flex gap-3 pb-4 border-b border-gray-100">
              {/* Product Image */}
              <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-3xl">🍟</span>
              </div>

              {/* Product Details */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">{product.weight}</p>
                
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-semibold text-gray-900">₹{product.price}</span>
                  {product.mrp > product.price && (
                    <span className="text-gray-400 text-sm line-through">₹{product.mrp}</span>
                  )}
                </div>

                <p className="text-xs text-gray-500 mt-1">
                  Or Pay ₹{product.price - 1} + ⭐1
                </p>

                {product.xtraSaverPrice && (
                  <p className="text-xs text-gray-700 mt-1">
                    🔒 <span className="font-medium">₹{product.xtraSaverPrice}</span> XtraSaver
                  </p>
                )}
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-0">
                <button
                  onClick={() => onQuantityChange(item.productId, -1)}
                  className="w-8 h-8 bg-flipkart-blue text-white rounded-l flex items-center justify-center"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="w-8 h-8 bg-white border-t border-b border-gray-200 flex items-center justify-center text-sm font-medium">
                  {item.quantity}
                </span>
                <button
                  onClick={() => onQuantityChange(item.productId, 1)}
                  className="w-8 h-8 bg-flipkart-blue text-white rounded-r flex items-center justify-center"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-[430px] mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm line-through">₹{mrp}</span>
              <span className="text-xl font-semibold text-gray-900">₹{total}</span>
            </div>
            <button className="text-flipkart-blue text-sm">View price details</button>
          </div>
          <button
            onClick={onProceed}
            className="btn-flipkart-yellow px-8"
            disabled={cart.length === 0}
          >
            Place order
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;

