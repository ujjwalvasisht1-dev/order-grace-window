import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CustomerApp from './pages/CustomerApp';
import Dashboard from './pages/Dashboard';
import SplitView from './pages/SplitView';

function App() {
  return (
    <Routes>
      {/* Customer Mobile App */}
      <Route path="/" element={<CustomerApp />} />
      <Route path="/customer/*" element={<CustomerApp />} />
      
      {/* WMS Dashboard */}
      <Route path="/dashboard" element={<Dashboard />} />
      
      {/* Split Screen Demo View */}
      <Route path="/demo" element={<SplitView />} />
      
      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

