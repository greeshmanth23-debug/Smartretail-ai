import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Signup from './components/signup';
import Login from './components/login';
import Dashboard from './components/dashboard';
import Inventory from './components/inventory';
import Customers from './components/customers';
import Billing from './components/billing';
import Sidebar from './components/sidebar';
import userContext from './context';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/billing': 'Billing',
  '/inventory': 'Inventory',
  '/customers': 'Customers',
};

const AppShell = ({ userid, name, shopname, handleLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'SmartRetail AI';
  const avatarLetter = (shopname || name || 'U').trim().charAt(0).toUpperCase();

  if (userid === null) {
    return (
      <div className="App">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/inventory" element={<Navigate to="/" replace />} />
          <Route path="/customers" element={<Navigate to="/" replace />} />
          <Route path="/billing" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>
            <h1 className="topbar-title">{pageTitle}</h1>
          </div>
          <div className="topbar-user">
            <span className="topbar-username">{name || 'User'}</span>
            <div className="topbar-avatar" title={shopname || name || 'User'}>
              {avatarLetter}
            </div>
          </div>
        </header>
        <main className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const [name, setName] = useState(() => localStorage.getItem('name'));
  const [userid, setUserid] = useState(() => localStorage.getItem('userid'));
  const [shopname, setShopname] = useState(() => localStorage.getItem('shopname'));
  const [emailid, setEmailid] = useState(() => localStorage.getItem('emailid'));
  const [pass, setPass] = useState(null);

  const handleLogout = () => {
    setUserid(null);
    setName(null);
    setShopname(null);
    setEmailid(null);
    setPass(null);
    localStorage.removeItem('userid');
    localStorage.removeItem('name');
    localStorage.removeItem('shopname');
    localStorage.removeItem('emailid');
  };

  return (
    <userContext.Provider value={{ name, setName, userid, setUserid, shopname, setShopname, emailid, setEmailid, pass, setPass }}>
      <Router>
        <AppShell
          userid={userid}
          name={name}
          shopname={shopname}
          handleLogout={handleLogout}
        />
      </Router>
    </userContext.Provider>
  );
};

export default App;