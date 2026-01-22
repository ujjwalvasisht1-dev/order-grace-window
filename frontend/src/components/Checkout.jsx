import React, { useState } from 'react';
import { useOrder } from '../context/OrderContext';

function Checkout({ cart, products, address, total, mrp, onPaymentComplete, onBack }) {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [useGiftCard, setUseGiftCard] = useState(false);
  const { createOrder } = useOrder();

  const discount = mrp - total;
  const giftCardBalance = 10094;

  const handlePayment = async () => {
    setProcessing(true);
    
    try {
      // Create order with grace hold
      await createOrder({
        items: cart,
        address: address,
        totalAmount: total,
        paymentMethod: useGiftCard ? 'GIFT_CARD' : paymentMethod.toUpperCase()
      });
      
      // Simulate payment processing
      setTimeout(() => {
        setProcessing(false);
        onPaymentComplete();
      }, 1500);
    } catch (err) {
      console.error('Payment failed:', err);
      setProcessing(false);
    }
  };

  return (
    <div className="pb-24">
      {/* Steps Progress */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center justify-center gap-2">
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-flipkart-blue text-white flex items-center justify-center text-xs">
              ✓
            </div>
            <span className="text-xs text-gray-500 ml-1">Address</span>
          </div>
          <div className="w-12 h-0.5 bg-flipkart-blue"></div>
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-flipkart-blue text-white flex items-center justify-center text-xs font-medium">
              2
            </div>
            <span className="text-xs text-gray-900 ml-1 font-medium">Order Summary</span>
          </div>
          <div className="w-12 h-0.5 bg-gray-200"></div>
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-xs">
              3
            </div>
            <span className="text-xs text-gray-400 ml-1">Payment</span>
          </div>
        </div>
      </div>

      {/* Delivery Info */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-600">Deliver to:</span>
          <button className="text-flipkart-blue text-sm border border-gray-300 px-3 py-1 rounded">
            Change
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900">{address?.name}</span>
          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">
            {address?.type}
          </span>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {address?.line1}, {address?.line2}, {address?.city} {address?.pincode}
        </p>
        <p className="text-sm text-gray-600">{address?.phone}</p>
      </div>

      {/* SuperCoins */}
      <div className="p-4 bg-blue-50 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <input type="checkbox" className="w-5 h-5 rounded" />
          <div>
            <span className="text-flipkart-blue font-medium">Pay Using SuperCoins</span>
            <p className="text-sm text-gray-600">Available Balance: ⭐ 273</p>
          </div>
        </div>
        <p className="text-green-600 text-sm mt-2">Save extra ₹8 using 8 SuperCoins</p>
      </div>

      {/* Basket Summary */}
      <div className="p-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-3">Basket ({cart.length} items)</h3>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {cart.slice(0, 5).map((item, idx) => (
            <div key={idx} className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
              <span className="text-2xl">🍟</span>
            </div>
          ))}
          {cart.length > 5 && (
            <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
              <span className="text-sm text-gray-500">+{cart.length - 5}</span>
            </div>
          )}
        </div>
        
        <div className="mt-3 flex items-center gap-2">
          <span className="text-gray-400 line-through">₹{mrp}</span>
          <span className="text-xl font-semibold">₹{total}</span>
          <span className="text-green-600 text-sm font-medium">
            {Math.round((discount / mrp) * 100)}% off
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">Or Pay ₹{total - 8} + ⭐8</p>
      </div>

      {/* Cancellation Policy */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex gap-3">
          <span className="text-2xl">🛒</span>
          <p className="text-sm text-gray-600">
            Easy Doorstep Cancellations. Open Box Delivery items can be cancelled only if the 
            product is physically damaged, wrong, or has missing parts.
          </p>
        </div>
      </div>

      {/* Price Details */}
      <div className="p-4 bg-white">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">MRP</span>
            <span>₹{mrp}</span>
          </div>
          <div className="flex justify-between text-sm border-b border-dashed border-gray-200 pb-2">
            <span className="text-gray-600">Fees</span>
            <span className="text-green-600">FREE Delivery</span>
          </div>
          <div className="flex justify-between text-sm border-b border-dashed border-gray-200 pb-2">
            <span className="text-gray-600">Discounts</span>
            <span className="text-green-600">- ₹{discount}</span>
          </div>
          <div className="flex justify-between font-semibold pt-1">
            <span>Total Amount</span>
            <span>₹{total}</span>
          </div>
        </div>
        
        <div className="mt-3 p-2 bg-green-50 rounded text-center">
          <span className="text-green-700 text-sm">You will save ₹{discount} on this order</span>
        </div>
      </div>

      {/* Gift Card Option */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <input 
              type="checkbox" 
              className="w-5 h-5 rounded"
              checked={useGiftCard}
              onChange={(e) => setUseGiftCard(e.target.checked)}
            />
            <div>
              <span className="font-medium text-gray-900">Use Gift Card</span>
              <p className="text-sm text-gray-500">Available Balance: ₹{giftCardBalance.toLocaleString()}</p>
            </div>
          </div>
          <button className="text-flipkart-blue text-sm">Add Gift Card</button>
        </div>
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 max-w-[430px] mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm line-through">₹{mrp}</span>
              <span className="text-xl font-semibold">₹{total}</span>
            </div>
            <button className="text-flipkart-blue text-sm">View price details</button>
          </div>
          <button
            onClick={handlePayment}
            disabled={processing}
            className={`btn-flipkart-yellow px-8 ${processing ? 'opacity-50' : ''}`}
          >
            {processing ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : (
              `Pay ₹${total}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;

