import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import userContext from '../context';
import { downloadReportPdf } from '../utils/downloadPdf';

const Profitlossreport = () => {
    const [totalsales, setTotalsales] = useState([]);
    const { userid } = useContext(userContext);
    const [query, setquery] = useState("");
    const navigate = useNavigate();

    const getproductsales = async (userid) => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getproductsales/${userid}`);
            if (response.data) {
                setTotalsales(response.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getproductsales(userid);
    }, [userid]);
    const filteredproductsales = query ? totalsales.filter((sale) => sale.productname.toLowerCase().trim().includes(query.toLowerCase().trim())) : totalsales;

    const handleDownloadPdf = () => {
        downloadReportPdf({
            filename: 'profit-loss-report.pdf',
            title: 'Profit & Loss Report',
            subtitle: query.trim() ? `Search: ${query.trim()}` : 'Filter: All Products',
            headers: ['Product ID', 'Product Name', 'Quantity Sold', 'Total Sales', 'Total Cost', 'Total Profit'],
            rows: filteredproductsales.map((sale, index) => [
                index + 1,
                sale.productname,
                sale.quantitysold,
                `Rs. ${Number(sale.revenue).toFixed(2)}`,
                `Rs. ${Number(sale.purchasecost).toFixed(2)}`,
                `Rs. ${Number(sale.revenue - sale.purchasecost).toFixed(2)}`,
            ]),
            columnWeights: [0.9, 2, 1, 1.2, 1.2, 1.2],
        });
    };

    return (
        <div className="manage-page">
            <div className="report-header-bar">
                <button
                    type="button"
                    className="btn-back-reports"
                    onClick={() => navigate('/reports')}
                >
                    ← Back to Reports
                </button>
                <button
                    type="button"
                    className="btn-primary-blue"
                    disabled={filteredproductsales.length === 0}
                    onClick={handleDownloadPdf}
                >
                    Download PDF
                </button>
            </div>
            <div className="manage-filter-bar manage-filter-bar-single">
                <div className="control-field">
                    <label htmlFor="profitloss-search-products">Search Products</label>
                    <input
                        id="profitloss-search-products"
                        type="text"
                        onChange={(e) => setquery(e.target.value)}
                        placeholder="Search by product name..."
                        value={query}
                    />
                </div>
            </div>
            <div className="manage-table-card">
                {filteredproductsales.length === 0 ? (
                    <p className="page-empty">No products found.</p>
                ) : (
                    <div className="page-table-wrap">
                        <table className="page-table">
                            <thead>
                                <tr>
                                    <th>Product ID</th>
                                    <th>Product Name</th>
                                    <th>Quantity Sold</th>
                                    <th>Total Sales</th>
                                    <th>Total Cost</th>
                                    <th>Total Profit</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredproductsales.map((sale, index) => {
                                    const profit = sale.revenue - sale.purchasecost;
                                    return (
                                        <tr key={index}>
                                            <td>{index + 1}</td>
                                            <td>{sale.productname}</td>
                                            <td>{sale.quantitysold}</td>
                                            <td className="price-cell">₹ {Number(sale.revenue).toFixed(2)}</td>
                                            <td className="price-cell">₹ {Number(sale.purchasecost).toFixed(2)}</td>
                                            <td className={`price-cell ${profit < 0 ? 'stock-low' : 'stock-ok'}`}>
                                                ₹ {Number(profit).toFixed(2)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profitlossreport;