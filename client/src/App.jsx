import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './components/signup';
import Login from './components/login';
import Dashboard from './components/dashboard';
import Inventory from './components/inventory';
import Customers from './components/customers';
import Billing from './components/billing';
import Reports from './components/reports';
import Inventoryreport from './components/inventoryreport';
import Customersreport from './components/customersreport';
import Salesreport from './components/salesreport';
import Profitlossreport from './components/profitlossreport';
import Sidebar from './components/sidebar';
import userContext from './context';

const App = () => {
  const [name, setName] = useState(() => localStorage.getItem('name'));
  const [userid, setUserid] = useState(() => localStorage.getItem('userid'));
  const [shopname, setShopname] = useState(() => localStorage.getItem('shopname'));
  const [emailid, setEmailid] = useState(() => localStorage.getItem('emailid'));
  const [pass, setPass] = useState(null);

  return (
    <userContext.Provider value={{ name, setName, userid, setUserid, shopname, setShopname, emailid, setEmailid, pass, setPass }}>
      <Router>
        <div className={userid !== null ? 'app-shell' : 'App'}>
          {userid !== null && <Sidebar />}
          <main className={userid !== null ? 'app-content' : ''}>
            <Routes>
              <Route path="/" element={userid !== null ? <Navigate to="/dashboard" replace /> : <Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={userid !== null ? <Dashboard /> : <Navigate to="/" replace />} />
              <Route path="/inventory" element={userid !== null ? <Inventory /> : <Navigate to="/" replace />} />
              <Route path="/customers" element={userid !== null ? <Customers /> : <Navigate to="/" replace />} />
              <Route path="/billing" element={userid !== null ? <Billing /> : <Navigate to="/" replace />} />
              <Route path="/reports" element={userid !== null ? <Reports /> : <Navigate to="/" replace />} />
              <Route path="/inventoryreport" element={userid !== null ? <Inventoryreport /> : <Navigate to="/" replace />} />
              <Route path="/customersreport" element={userid !== null ? <Customersreport /> : <Navigate to="/" replace />} />
              <Route path="/salesreport" element={userid !== null ? <Salesreport /> : <Navigate to="/" replace />} />
              <Route path="/profitlossreport" element={userid !== null ? <Profitlossreport /> : <Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </userContext.Provider>
  );
};

export default App;
