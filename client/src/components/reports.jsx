import React from 'react';
import { useNavigate } from 'react-router-dom';

const REPORT_CARDS = [
    {
        path: '/salesreport',
        title: 'Sales Report',
        subtitle: 'View customer bills, products sold, and totals by date range.',
        icon: '📈',
        iconClass: 'action-icon-blue',
    },
    {
        path: '/inventoryreport',
        title: 'Inventory Report',
        subtitle: 'Check stock levels, buying & selling prices, and expiry dates.',
        icon: '📦',
        iconClass: 'action-icon-green',
    },
    {
        path: '/profitlossreport',
        title: 'Profit & Loss Report',
        subtitle: 'Compare total sales revenue, purchase cost, and profit per product.',
        icon: '💹',
        iconClass: 'action-icon-amber',
    },
    {
        path: '/customersreport',
        title: 'Customers Report',
        subtitle: 'Track registered customers, phone numbers, and bill counts.',
        icon: '👥',
        iconClass: 'action-icon-rose',
    },
];

const Reports = () => {
    const navigate = useNavigate();

    return (
        <div className="reports-page">
            <div className="reports-header">
                <h2>Business Reports</h2>
                <p>Select a report below to inspect store performance and export-ready tables.</p>
            </div>

            <div className="reports-grid">
                {REPORT_CARDS.map((report) => (
                    <button
                        key={report.path}
                        type="button"
                        className="report-card"
                        onClick={() => navigate(report.path)}
                    >
                        <div className={`action-icon ${report.iconClass}`}>{report.icon}</div>
                        <div className="report-card-body">
                            <span className="report-card-title">{report.title}</span>
                            <span className="report-card-subtitle">{report.subtitle}</span>
                        </div>
                        <span className="report-card-cta">View Report →</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default Reports;