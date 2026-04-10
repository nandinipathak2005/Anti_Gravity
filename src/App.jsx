import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home             from './pages/Home';
import CustomerView     from './pages/CustomerView';
import MerchantDashboard from './pages/MerchantDashboard';
import { Bell, Search, ShoppingBag, BarChart2 } from 'lucide-react';
import './index.css';

function TopNav() {
  const location = useLocation();
  const isMerchant = location.pathname.startsWith('/merchant');
  const isCustomer = location.pathname.startsWith('/product');

  return (
    <nav className="topnav">
      <Link to="/" className="topnav-logo">
        W·S·I <span style={{ fontSize: '0.6rem', letterSpacing: '2px', color: 'var(--ws-mocha)', marginLeft: '8px', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
          RETURNS INTELLIGENCE
        </span>
      </Link>

      <div className="topnav-links">
        <Link to="/" className={`topnav-link ${!isMerchant && !isCustomer ? 'active' : ''}`}>Platform</Link>
        <Link to="/product/SKU-042" className={`topnav-link ${isCustomer ? 'active' : ''}`}>
          <ShoppingBag size={13} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
          Customer View
        </Link>
        <Link to="/merchant" className={`topnav-link ${isMerchant ? 'active' : ''}`}>
          <BarChart2 size={13} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
          Merchant Dashboard
        </Link>
      </div>

      <div className="topnav-actions">
        <button className="icon-btn" title="Notifications">
          <Bell size={17} />
        </button>
        <div className="avatar" title="Admin">WS</div>
      </div>
    </nav>
  );
}

function AppShell() {
  return (
    <div className="app-shell">
      <TopNav />
      <main>
        <Routes>
          <Route path="/"                element={<Home />} />
          <Route path="/product/:sku_id" element={<CustomerView />} />
          <Route path="/merchant/*"      element={<MerchantDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
