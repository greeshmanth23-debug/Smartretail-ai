import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import userContext from '../context';
import { downloadReportPdf, formatDateFilterSubtitle } from '../utils/downloadPdf';

const Inventoryreport = () => {
    const [inventory, setInventory] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const { userid } = useContext(userContext);
    const navigate = useNavigate();

    const getinventory = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallproducts/${userid}`);
            if (response.data) {
                setInventory(response.data);
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        getinventory();
    }, [userid]);

    const getItemTime = (item) => {
        if (item.createdAt) return new Date(item.createdAt).getTime();
        if (item._id) return parseInt(item._id.substring(0, 8), 16) * 1000;
        return 0;
    };

    const isWithinDateRange = (item) => {
        const time = getItemTime(item);
        if (startDate) {
            const [y, m, d] = startDate.split('-').map(Number);
            const start = new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
            if (time < start) return false;
        }
        if (endDate) {
            const [y, m, d] = endDate.split('-').map(Number);
            const end = new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
            if (time > end) return false;
        }
        return true;
    };

    const filteredInventory = inventory.filter(isWithinDateRange);

    const handleDownloadPdf = () => {
        downloadReportPdf({
            filename: 'inventory-report.pdf',
            title: 'Inventory Report',
            subtitle: formatDateFilterSubtitle(startDate, endDate),
            headers: ['Product Name', 'Category', 'Quantity', 'Selling Price', 'Buying Price', 'Expiry Date', 'Restocked Date'],
            rows: filteredInventory.map((item) => [
                item.productname,
                item.category,
                item.quantity,
                `Rs. ${Number(item.price).toFixed(2)}`,
                `Rs. ${Number(item.purchase_cost).toFixed(2)}`,
                item.expirydate ? new Date(item.expirydate).toLocaleDateString() : '-',
                item.restocked ? new Date(item.restocked).toLocaleDateString() : '-',
            ]),
            columnWeights: [1.8, 1.2, 0.9, 1.1, 1.1, 1.1, 1.1],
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
                    disabled={filteredInventory.length === 0}
                    onClick={handleDownloadPdf}
                >
                    Download PDF
                </button>
            </div>
            <div className="manage-filter-bar">
                <div className="control-field">
                    <label htmlFor="inventory-report-start-date">Beginning Date</label>
                    <input
                        id="inventory-report-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="inventory-report-end-date">Ending Date</label>
                    <input
                        id="inventory-report-end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="manage-table-card">
                {filteredInventory.length === 0 ? (
                    <p className="page-empty">No products found.</p>
                ) : (
                    <div className="page-table-wrap">
                        <table className="page-table">
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Selling Price</th>
                                    <th>Buying Price</th>
                                    <th>Expiry Date</th>
                                    <th>Restocked Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInventory.map((item) => (
                                    <tr key={item.productid || item._id}>
                                        <td>{item.productname}</td>
                                        <td className="capitalize-cell">{item.category}</td>
                                        <td>{item.quantity}</td>
                                        <td>₹ {Number(item.price).toFixed(2)}</td>
                                        <td>₹ {Number(item.purchase_cost).toFixed(2)}</td>
                                        <td>{item.expirydate ? new Date(item.expirydate).toLocaleDateString() : '-'}</td>
                                        <td>{item.restocked ? new Date(item.restocked).toLocaleDateString() : '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Inventoryreport;