
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import userContext from '../context';
import { downloadReportPdf, formatDateFilterSubtitle } from '../utils/downloadPdf';

const Customersreport = () => {
    const [customers, setCustomers] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const { userid } = useContext(userContext);
    const navigate = useNavigate();

    const getcustomers = async () => {
        if (!userid) return;

        try {
            const response = await axios.get(
                `http://localhost:5001/getallcustomers/${userid}`
            );

            const updatedCustomers = await Promise.all(
                response.data.map(async (element) => {
                    const noofbills = await getnoofbills(element.customerid);

                    return {
                        _id: element._id,
                        createdAt: element.createdAt,
                        customerid: element.customerid,
                        customername: element.customername,
                        customerphone: element.customerphone,
                        noofbills: noofbills
                    };
                })
            );

            setCustomers(updatedCustomers);

        } catch (error) {
            console.log(error);
        }
    };

    const getnoofbills = async (customerid) => {
        try {
            const response = await axios.get(
                `http://localhost:5001/getnoofbills/${customerid}`
            );

            return response.data.bills;

        } catch (error) {
            console.log(error);
            return 0;
        }
    };

    useEffect(() => {
        getcustomers();
    }, [userid]);

    const getCustomerTime = (item) => {
        if (item.createdAt) return new Date(item.createdAt).getTime();
        if (item._id) return parseInt(item._id.substring(0, 8), 16) * 1000;
        return 0;
    };

    const isWithinDateRange = (item) => {
        const time = getCustomerTime(item);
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

    const filteredCustomers = customers.filter(isWithinDateRange);

    const handleDownloadPdf = () => {
        downloadReportPdf({
            filename: 'customers-report.pdf',
            title: 'Customers Report',
            subtitle: formatDateFilterSubtitle(startDate, endDate),
            headers: ['#', 'Customer Name', 'Phone', 'No of Bills'],
            rows: filteredCustomers.map((item, index) => [
                index + 1,
                item.customername,
                item.customerphone,
                item.noofbills,
            ]),
            columnWeights: [0.6, 2.2, 1.6, 1],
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
                    disabled={filteredCustomers.length === 0}
                    onClick={handleDownloadPdf}
                >
                    Download PDF
                </button>
            </div>
            <div className="manage-filter-bar">
                <div className="control-field">
                    <label htmlFor="customers-report-start-date">Beginning Date</label>
                    <input
                        id="customers-report-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="customers-report-end-date">Ending Date</label>
                    <input
                        id="customers-report-end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="manage-table-card">
                {filteredCustomers.length === 0 ? (
                    <p className="page-empty">No customers found.</p>
                ) : (
                    <div className="page-table-wrap">
                        <table className="page-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Customer Name</th>
                                    <th>Phone</th>
                                    <th>No of bills</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((item, index) => (
                                    <tr key={item.customerid || item._id}>
                                        <td>{index + 1}</td>
                                        <td>{item.customername}</td>
                                        <td>{item.customerphone}</td>
                                        <td>{item.noofbills}</td>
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

export default Customersreport;
