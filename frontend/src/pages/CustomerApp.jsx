import React, { useState, useEffect } from 'react';
import { useOrder } from '../context/OrderContext';
import Header from '../components/Header';
import Cart from '../components/Cart';
import Checkout from '../components/Checkout';
import GraceWindow from '../components/GraceWindow';
import OrderSuccess from '../components/OrderSuccess';
import AddItems from '../components/AddItems';
import ChangeAddress from '../components/ChangeAddress';
import OrderTracking from '../components/OrderTracking';

// App screens/states
const SCREENS = {
  CART: 'cart',
  CHECKOUT: 'checkout',
  GRACE_WINDOW: 'grace_window',
  ADD_ITEMS: 'add_items',
  CHANGE_ADDRESS: 'change_address',
  ORDER_SUCCESS: 'order_success',
  ORDER_TRACKING: 'order_tracking',
  CANCELLED: 'cancelled'
};

function CustomerApp() {
  const [screen, setScreen] = useState(SCREENS.CART);
  const [cart, setCart] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const { currentOrder, addresses, products, fetchProducts } = useOrder();

  // Initialize with sample cart items
  useEffect(() => {
    fetchProducts('DS001').then(prods => {
      if (prods.length > 0) {
        // Pre-populate cart with some items (like in the screenshots)
        const sampleCart = [
          { productId: 'P001', quantity: 1 },
          { productId: 'P002', quantity: 1 },
          { productId: 'P003', quantity: 1 },
          { productId: 'P004', quantity: 1 },
          { productId: 'P005', quantity: 1 },
          { productId: 'P006', quantity: 1 },
          { productId: 'P007', quantity: 1 }
        ];
        setCart(sampleCart);
      }
    });
  }, []);

  // Set default address
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const homeAddress = addresses.find(a => a.type === 'HOME');
      setSelectedAddress(homeAddress || addresses[0]);
    }
  }, [addresses]);

  // Watch for order state changes
  useEffect(() => {
    if (currentOrder) {
      if (currentOrder.state === 'RELEASED') {
        setScreen(SCREENS.ORDER_SUCCESS);
        // After 2 seconds, show tracking
        setTimeout(() => setScreen(SCREENS.ORDER_TRACKING), 2000);
      } else if (currentOrder.state === 'CANCELLED') {
        setScreen(SCREENS.CANCELLED);
      }
    }
  }, [currentOrder?.state]);

  const handleProceedToCheckout = () => {
    setScreen(SCREENS.CHECKOUT);
  };

  const handlePaymentComplete = () => {
    setScreen(SCREENS.GRACE_WINDOW);
  };

  const handleAddItems = () => {
    setScreen(SCREENS.ADD_ITEMS);
  };

  const handleChangeAddress = () => {
    setScreen(SCREENS.CHANGE_ADDRESS);
  };

  const handleBackToGraceWindow = () => {
    setScreen(SCREENS.GRACE_WINDOW);
  };

  const handleOrderConfirmed = () => {
    setScreen(SCREENS.ORDER_SUCCESS);
  };

  const handleOrderCancelled = () => {
    setScreen(SCREENS.CANCELLED);
  };

  const handleStartNewOrder = () => {
    setCart([]);
    setScreen(SCREENS.CART);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  const getCartMRP = () => {
    return cart.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product ? product.mrp * item.quantity : 0);
    }, 0);
  };

  const updateCartQuantity = (productId, delta) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing) {
        const newQty = existing.quantity + delta;
        if (newQty <= 0) {
          return prev.filter(item => item.productId !== productId);
        }
        return prev.map(item => 
          item.productId === productId 
            ? { ...item, quantity: newQty }
            : item
        );
      } else if (delta > 0) {
        return [...prev, { productId, quantity: delta }];
      }
      return prev;
    });
  };

  const renderScreen = () => {
    switch (screen) {
      case SCREENS.CART:
        return (
          <Cart 
            cart={cart}
            products={products}
            selectedAddress={selectedAddress}
            onQuantityChange={updateCartQuantity}
            onProceed={handleProceedToCheckout}
            total={getCartTotal()}
            mrp={getCartMRP()}
          />
        );

      case SCREENS.CHECKOUT:
        return (
          <Checkout
            cart={cart}
            products={products}
            address={selectedAddress}
            total={getCartTotal()}
            mrp={getCartMRP()}
            onPaymentComplete={handlePaymentComplete}
            onBack={() => setScreen(SCREENS.CART)}
          />
        );

      case SCREENS.GRACE_WINDOW:
        return (
          <GraceWindow
            onAddItems={handleAddItems}
            onChangeAddress={handleChangeAddress}
            onConfirm={handleOrderConfirmed}
            onCancel={handleOrderCancelled}
          />
        );

      case SCREENS.ADD_ITEMS:
        return (
          <AddItems
            products={products}
            onBack={handleBackToGraceWindow}
            onComplete={handleBackToGraceWindow}
          />
        );

      case SCREENS.CHANGE_ADDRESS:
        return (
          <ChangeAddress
            addresses={addresses}
            currentAddress={selectedAddress}
            onBack={handleBackToGraceWindow}
            onComplete={(newAddr) => {
              setSelectedAddress(newAddr);
              handleBackToGraceWindow();
            }}
          />
        );

      case SCREENS.ORDER_SUCCESS:
        return <OrderSuccess />;

      case SCREENS.ORDER_TRACKING:
        return (
          <OrderTracking 
            order={currentOrder}
            onShopMore={handleStartNewOrder}
          />
        );

      case SCREENS.CANCELLED:
        return (
          <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Order Cancelled</h2>
            <p className="text-gray-500 text-center mb-6">
              Your refund of ₹{currentOrder?.currentAmount || getCartTotal()} will be processed within 3-5 business days.
            </p>
            <button
              onClick={handleStartNewOrder}
              className="btn-flipkart-yellow w-full max-w-xs"
            >
              Start New Order
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mobile-container bg-white min-h-screen">
      {/* Show header only on cart and checkout screens */}
      {(screen === SCREENS.CART || screen === SCREENS.CHECKOUT) && (
        <Header 
          title={screen === SCREENS.CART ? `Basket (${cart.length} items)` : 'Order Summary'}
          showBack={screen === SCREENS.CHECKOUT}
          onBack={() => setScreen(SCREENS.CART)}
        />
      )}
      
      {renderScreen()}
    </div>
  );
}

export default CustomerApp;

