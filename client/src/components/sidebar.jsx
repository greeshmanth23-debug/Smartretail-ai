import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import userContext from '../context';

const Sidebar = () => {
  const { name, shopname, setUserid, setName, setShopname, setEmailid, setPass } = useContext(userContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState(false);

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
    navigate('/');
  };

  const goTo = (path) => {
    navigate(path);
    setOpenMenu(false);
  };

  const isReportsRoute = ['/reports', '/salesreport', '/inventoryreport', '/customersreport', '/profitlossreport'].includes(location.pathname);

  let pageTitle = 'SmartRetail AI';
  if (location.pathname === '/dashboard') pageTitle = 'Dashboard';
  if (location.pathname === '/billing') pageTitle = 'Billing';
  if (location.pathname === '/inventory') pageTitle = 'Inventory';
  if (location.pathname === '/customers') pageTitle = 'Customers';
  if (location.pathname === '/reports') pageTitle = 'Reports';
  if (location.pathname === '/salesreport') pageTitle = 'Sales Report';
  if (location.pathname === '/inventoryreport') pageTitle = 'Inventory Report';
  if (location.pathname === '/customersreport') pageTitle = 'Customers Report';
  if (location.pathname === '/profitlossreport') pageTitle = 'Profit & Loss Report';

  return (
    <>
      {openMenu && <div className="sidebar-backdrop" onClick={() => setOpenMenu(false)} />}

      <aside className={openMenu ? 'app-sidebar open' : 'app-sidebar'}>
        <div className="sidebar-brand">
          <span>SmartRetail AI</span>
          <button type="button" className="sidebar-close-btn" onClick={() => setOpenMenu(false)}>
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={location.pathname === '/dashboard' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => goTo('/dashboard')}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={location.pathname === '/billing' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => goTo('/billing')}
          >
            Billing
          </button>
          <button
            type="button"
            className={location.pathname === '/inventory' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => goTo('/inventory')}
          >
            Inventory
          </button>
          <button
            type="button"
            className={location.pathname === '/customers' ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => goTo('/customers')}
          >
            Customers
          </button>
          <button
            type="button"
            className={isReportsRoute ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => goTo('/reports')}
          >
            Reports
          </button>
        </nav>

        <div className="sidebar-footer">
          <button type="button" onClick={handleLogout} className="sidebar-logout">
            Logout
          </button>
        </div>
      </aside>

      <header className="app-topbar">
        <div className="topbar-left">
          <button type="button" className="topbar-menu-btn" onClick={() => setOpenMenu(true)}>
            ☰
          </button>
          <h1 className="topbar-title">{pageTitle}</h1>
        </div>
        <div className="topbar-user">
          <span className="topbar-username">{name || 'User'}</span>
          <div className="topbar-avatar">
            {(shopname || name || 'U')[0].toUpperCase()}
          </div>
        </div>
      </header>
    </>
  );
};

export default Sidebar;
