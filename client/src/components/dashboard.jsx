import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import userContext from '../context';

const Dashboard = () => {
  const { name, shopname } = useContext(userContext);
  const navigate = useNavigate();

  return (
    <div className="dashboard-page">
      <div className="dashboard-banner">
        <h2>Welcome Back, {name || 'Captain'}!</h2>
        <p>
          {shopname ? `${shopname} — ` : ''}Here&apos;s a summary of your business activities.
        </p>
      </div>

      <section className="dashboard-section">
        <h3 className="dashboard-section-title">Immediate Actions</h3>
        <div className="dashboard-actions-grid">
          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => navigate('/billing')}
          >
            <div className="action-icon action-icon-blue">🧾</div>
            <span className="action-title">New Bill</span>
            <span className="action-subtitle">Create &amp; manage bills</span>
          </button>

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => navigate('/inventory')}
          >
            <div className="action-icon action-icon-green">📦</div>
            <span className="action-title">Inventory</span>
            <span className="action-subtitle">Manage store products</span>
          </button>

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => navigate('/customers')}
          >
            <div className="action-icon action-icon-rose">👥</div>
            <span className="action-title">Customers</span>
            <span className="action-subtitle">View &amp; add customers</span>
          </button>

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() => navigate('/reports')}
          >
            <div className="action-icon action-icon-amber">📊</div>
            <span className="action-title">Reports</span>
            <span className="action-subtitle">View sales, stock &amp; profit</span>
          </button>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
