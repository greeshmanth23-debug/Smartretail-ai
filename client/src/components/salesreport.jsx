import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import userContext from '../context';
import { downloadReportPdf, formatDateFilterSubtitle } from '../utils/downloadPdf';

const Salesreport = () => {
    const { userid } = useContext(userContext);
    const navigate = useNavigate();
    const [bills, setBills] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const getallbills = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallbills/${userid}`);
            if (response.data) {
                setBills(response.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const getallcustomers = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallcustomers/${userid}`);
            if (response.data) {
                setCustomers(response.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getallbills();
        getallcustomers();
    }, [userid]);

    const getCustomerName = (customerid) => {
        if (!customerid || customerid === 'none') return 'Walk in';
        const customer = customers.find((c) => c.customerid === customerid);
        return customer ? customer.customername : 'Walk in';
    };

    const getBillTime = (bill) => {
        if (bill.createdAt) return new Date(bill.createdAt).getTime();
        if (bill._id) return parseInt(bill._id.substring(0, 8), 16) * 1000;
        return 0;
    };

    const getBillDate = (bill) => {
        const time = getBillTime(bill);
        return time ? new Date(time).toLocaleDateString('en-GB') : '-';
    };

    const isWithinDateRange = (bill) => {
        const time = getBillTime(bill);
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

    const filteredBills = bills.filter(isWithinDateRange);

    const handleDownloadPdf = () => {
        downloadReportPdf({
            filename: 'sales-report.pdf',
            title: 'Sales Report',
            subtitle: formatDateFilterSubtitle(startDate, endDate),
            headers: ['Date', 'Customer', 'Products', 'Total'],
            rows: filteredBills.map((bill) => [
                getBillDate(bill),
                getCustomerName(bill.customerid),
                (bill.cart || []).map((item) => `${item.productname} (x${item.count})`).join(', '),
                `Rs. ${Number(bill.total).toFixed(2)}`,
            ]),
            columnWeights: [1, 1.5, 3.2, 1.1],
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
                    disabled={filteredBills.length === 0}
                    onClick={handleDownloadPdf}
                >
                    Download PDF
                </button>
            </div>
            <div className="manage-filter-bar">
                <div className="control-field">
                    <label htmlFor="sales-start-date">Beginning Date</label>
                    <input
                        id="sales-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="sales-end-date">Ending Date</label>
                    <input
                        id="sales-end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>
            <div className="manage-table-card">
                {filteredBills.length === 0 ? (
                    <p className="page-empty">No sales bills found.</p>
                ) : (
                    <div className="page-table-wrap">
                        <table className="page-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Customer</th>
                                    <th>Products</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBills.map((bill) => (
                                    <tr key={bill._id || bill.billno}>
                                        <td>{getBillDate(bill)}</td>
                                        <td>{getCustomerName(bill.customerid)}</td>
                                        <td>
                                            {(bill.cart || [])
                                                .map((item) => `${item.productname} (x${item.count})`)
                                                .join(', ')}
                                        </td>
                                        <td className="price-cell">₹ {Number(bill.total).toFixed(2)}</td>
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

export default Salesreport;