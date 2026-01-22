import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrder } from '../context/OrderContext';

function ChangeAddress({ addresses, currentAddress, onBack, onComplete }) {
  const [selectedAddress, setSelectedAddress] = useState(currentAddress?.id);
  const [processing, setProcessing] = useState(false);
  const [unavailableItems, setUnavailableItems] = useState(null);
  const [showAddNew, setShowAddNew] = useState(false);
  const [newAddressStep, setNewAddressStep] = useState('pincode'); // 'pincode', 'items', 'details'
  const [newPincode, setNewPincode] = useState('');
  const [pincodeCheckResult, setPincodeCheckResult] = useState(null);
  const [newAddressForm, setNewAddressForm] = useState({
    type: 'OTHER',
    name: '',
    line1: '',
    line2: '',
    city: 'Bengaluru',
    phone: ''
  });
  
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

  const handlePincodeCheck = async () => {
    if (newPincode.length !== 6) return;
    
    setProcessing(true);
    try {
      const res = await fetch('/api/addresses/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pincode: newPincode })
      });
      const result = await res.json();
      setPincodeCheckResult(result);
      
      if (result.serviceable) {
        // Check item availability at new darkstore
        const productIds = currentOrder?.items?.map(i => i.productId) || [];
        const availRes = await fetch(`/api/products?darkStoreId=${result.darkStore.id}`);
        const products = await availRes.json();
        
        const unavailable = currentOrder?.items?.filter(item => {
          const prod = products.find(p => p.id === item.productId);
          return !prod || (prod.inventory && prod.inventory.available <= 0);
        }).map(item => {
          const prod = products.find(p => p.id === item.productId);
          return prod || { id: item.productId, name: 'Unknown Item', price: 0 };
        });
        
        if (unavailable && unavailable.length > 0) {
          setUnavailableItems(unavailable);
        }
        setNewAddressStep('items');
      }
    } catch (err) {
      console.error('Failed to check pincode:', err);
    }
    setProcessing(false);
  };

  const handleProceedToDetails = () => {
    setNewAddressStep('details');
  };

  const handleSaveNewAddress = async () => {
    setProcessing(true);
    try {
      // Create a temporary address object
      const newAddr = {
        id: `ADDR_NEW_${Date.now()}`,
        ...newAddressForm,
        pincode: newPincode,
        darkStoreId: pincodeCheckResult.darkStore.id,
        serviceable: true,
        darkStore: pincodeCheckResult.darkStore
      };
      
      // Change to new address
      await changeAddress(currentOrder.id, newAddr.id);
      await finalizeOrder(currentOrder.id);
      onComplete(newAddr);
    } catch (err) {
      console.error('Failed to save new address:', err);
      setProcessing(false);
    }
  };

  const handleRemoveUnavailableItems = async () => {
    setProcessing(true);
    try {
      for (const item of unavailableItems) {
        await removeItem(currentOrder.id, item.id);
      }
      setUnavailableItems(null);
      
      if (showAddNew) {
        handleProceedToDetails();
      } else {
        await finalizeOrder(currentOrder.id);
        onComplete(addresses.find(a => a.id === selectedAddress));
      }
    } catch (err) {
      console.error('Failed to remove items:', err);
    }
    setProcessing(false);
  };

  const getAddressIcon = (type) => {
    switch (type) {
      case 'HOME': return '🏠';
      case 'OFFICE': return '🏢';
      default: return '📍';
    }
  };

  // Add New Address - Pincode Step
  if (showAddNew && newAddressStep === 'pincode') {
    return (
      <div className="min-h-screen bg-white">
        <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
          <div className="flex items-center px-4 py-3">
            <button onClick={() => setShowAddNew(false)} className="p-1 -ml-1 mr-3">
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-medium text-gray-900">Add New Address</h1>
          </div>
        </header>

        <div className="p-6">
          <div className="text-center mb-8">
            <span className="text-5xl block mb-4">📍</span>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Check Delivery Availability</h2>
            <p className="text-gray-500">Enter your pincode to check if Minutes delivers to your location</p>
          </div>

          <div className="max-w-xs mx-auto">
            <input
              type="text"
              placeholder="Enter 6-digit Pincode"
              value={newPincode}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                setNewPincode(val);
                setPincodeCheckResult(null);
              }}
              className="w-full text-center text-2xl font-semibold py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-flipkart-blue tracking-widest"
              maxLength={6}
            />
            
            {pincodeCheckResult && !pincodeCheckResult.serviceable && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-50 rounded-xl text-center"
              >
                <span className="text-2xl block mb-2">😕</span>
                <p className="text-red-600 font-medium">Minutes is not available at this location</p>
                <p className="text-sm text-red-500 mt-1">Try a different pincode</p>
              </motion.div>
            )}

            {pincodeCheckResult && pincodeCheckResult.serviceable && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-green-50 rounded-xl text-center"
              >
                <span className="text-2xl block mb-2">✅</span>
                <p className="text-green-600 font-medium">Minutes delivers here!</p>
                <p className="text-sm text-green-500 mt-1">
                  Served by {pincodeCheckResult.darkStore.name}
                </p>
              </motion.div>
            )}

            <button
              onClick={handlePincodeCheck}
              disabled={newPincode.length !== 6 || processing}
              className={`w-full mt-6 btn-flipkart-yellow ${
                newPincode.length !== 6 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {processing ? 'Checking...' : 'Check Availability'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Add New Address - Items Availability Step
  if (showAddNew && newAddressStep === 'items') {
    return (
      <div className="min-h-screen bg-white">
        <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
          <div className="flex items-center px-4 py-3">
            <button onClick={() => setNewAddressStep('pincode')} className="p-1 -ml-1 mr-3">
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-medium text-gray-900">Item Availability</h1>
          </div>
        </header>

        <div className="p-6">
          {unavailableItems && unavailableItems.length > 0 ? (
            <>
              <div className="text-center mb-6">
                <span className="text-4xl block mb-3">⚠️</span>
                <h2 className="text-lg font-semibold text-gray-900">Some Items Not Available</h2>
                <p className="text-gray-500 text-sm mt-1">
                  These items are not available at the new location
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {unavailableItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-xl">
                    <span className="text-2xl">🍟</span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">₹{item.price}</p>
                    </div>
                    <span className="text-red-500 text-sm">Not available</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleRemoveUnavailableItems}
                disabled={processing}
                className="w-full btn-flipkart-yellow mb-3"
              >
                {processing ? 'Processing...' : 'Remove & Continue'}
              </button>
              <button
                onClick={() => {
                  setShowAddNew(false);
                  setNewAddressStep('pincode');
                  setUnavailableItems(null);
                }}
                className="w-full py-3 text-gray-600 font-medium"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <div className="text-center mb-6">
                <span className="text-4xl block mb-3">✅</span>
                <h2 className="text-lg font-semibold text-gray-900">All Items Available!</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Your order can be fulfilled from {pincodeCheckResult?.darkStore?.name}
                </p>
              </div>

              <button
                onClick={handleProceedToDetails}
                className="w-full btn-flipkart-yellow"
              >
                Continue to Address Details
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Add New Address - Full Address Details Step
  if (showAddNew && newAddressStep === 'details') {
    return (
      <div className="min-h-screen bg-white pb-24">
        <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
          <div className="flex items-center px-4 py-3">
            <button onClick={() => setNewAddressStep('items')} className="p-1 -ml-1 mr-3">
              <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-medium text-gray-900">Enter Address Details</h1>
          </div>
        </header>

        <div className="p-4 space-y-4">
          {/* Address Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address Type</label>
            <div className="flex gap-3">
              {['HOME', 'OFFICE', 'OTHER'].map(type => (
                <button
                  key={type}
                  onClick={() => setNewAddressForm(prev => ({ ...prev, type }))}
                  className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                    newAddressForm.type === type
                      ? 'border-flipkart-blue bg-blue-50 text-flipkart-blue'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {getAddressIcon(type)} {type}
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={newAddressForm.name}
              onChange={(e) => setNewAddressForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-flipkart-blue"
            />
          </div>

          {/* Line 1 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 1</label>
            <input
              type="text"
              value={newAddressForm.line1}
              onChange={(e) => setNewAddressForm(prev => ({ ...prev, line1: e.target.value }))}
              placeholder="House/Flat No., Building Name"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-flipkart-blue"
            />
          </div>

          {/* Line 2 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 2</label>
            <input
              type="text"
              value={newAddressForm.line2}
              onChange={(e) => setNewAddressForm(prev => ({ ...prev, line2: e.target.value }))}
              placeholder="Street, Area, Landmark"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-flipkart-blue"
            />
          </div>

          {/* City & Pincode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                value={newAddressForm.city}
                onChange={(e) => setNewAddressForm(prev => ({ ...prev, city: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-flipkart-blue"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
              <input
                type="text"
                value={newPincode}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={newAddressForm.phone}
              onChange={(e) => setNewAddressForm(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
              placeholder="10-digit mobile number"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-flipkart-blue"
              maxLength={10}
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 max-w-[430px] mx-auto">
          <button
            onClick={handleSaveNewAddress}
            disabled={processing || !newAddressForm.name || !newAddressForm.line1 || !newAddressForm.phone}
            className={`w-full btn-flipkart-yellow ${
              (!newAddressForm.name || !newAddressForm.line1 || !newAddressForm.phone) ? 'opacity-50' : ''
            }`}
          >
            {processing ? 'Saving...' : 'Save & Deliver Here'}
          </button>
        </div>
      </div>
    );
  }

  // Main Address Selection View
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
                  
                  <div className="mt-2">
                    {isServiceable ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Minutes available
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

        {/* Add New Address Button */}
        <button 
          onClick={() => setShowAddNew(true)}
          className="w-full p-4 rounded-xl border-2 border-dashed border-gray-200 text-flipkart-blue font-medium flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
        >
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
        {unavailableItems && !showAddNew && (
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
                  These items are not available at the new location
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
