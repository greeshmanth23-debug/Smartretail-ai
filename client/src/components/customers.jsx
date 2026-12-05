import { useState, useContext, useEffect } from "react";
import axios from "axios";
import userContext from "../context";

const Customers = () => {
    const { userid } = useContext(userContext);
    const [customername, setCustomername] = useState('');
    const [customerphone, setCustomerphone] = useState('');

    const [customers, setCustomers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const getallcustomers = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallcustomers/${userid}`);
            setCustomers(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getallcustomers();
    }, [userid]);

    const submit = async (e) => {
        e.preventDefault();

        if (customername.trim() !== '' && customerphone.trim() !== '') {
            try {
                await axios.post('http://localhost:5001/addcustomer', {
                    customername: customername.trim(),
                    customerphone: customerphone.trim(),
                    userid,
                });
                setCustomername('');
                setCustomerphone('');
                await getallcustomers();
                alert('Customer added successfully');
            } catch (err) {
                console.error(err);
                alert(err.response?.data?.message || 'Failed to add customer');
            }
        } else {
            alert('Please fill all the fields');
        }
    };

    const deleteCustomerFromDb = async (customer) => {
        const id = customer.customerid || customer._id;
        await axios.delete(`http://localhost:5001/deletecustomer/${id}`);
        await getallcustomers();
    };

    const handleDelete = async (customer) => {
        try {
            await deleteCustomerFromDb(customer);
            alert('Customer deleted successfully');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to delete customer');
        }
    };

    const handleUpdate = async (customer) => {
        try {
            await deleteCustomerFromDb(customer);
            setCustomername(customer.customername || '');
            setCustomerphone(customer.customerphone || '');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to load customer for update');
        }
    };

    const getCustomerTime = (customer) => {
        if (customer.createdAt) return new Date(customer.createdAt).getTime();
        if (customer._id) return parseInt(customer._id.substring(0, 8), 16) * 1000;
        return 0;
    };

    const isWithinDateRange = (customer) => {
        const time = getCustomerTime(customer);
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

    const filteredCustomers = customers.filter((customer) => {
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
            (customer.customername || '').toLowerCase().includes(query) ||
            (customer.customerphone || '').toLowerCase().includes(query);
        return matchesSearch && isWithinDateRange(customer);
    });

    return (
        <div className="manage-page">
            <div className="manage-toolbar-card">
                <form className="manage-inline-form manage-inline-form-customers" onSubmit={submit}>
                    <div className="control-field">
                        <label htmlFor="customername">Customer Name</label>
                        <input
                            id="customername"
                            type="text"
                            placeholder="Customer Name"
                            value={customername}
                            onChange={(e) => setCustomername(e.target.value)}
                            required
                        />
                    </div>
                    <div className="control-field">
                        <label htmlFor="customerphone">Customer Phone</label>
                        <input
                            id="customerphone"
                            type="tel"
                            placeholder="Customer Phone"
                            value={customerphone}
                            onChange={(e) => setCustomerphone(e.target.value)}
                            required
                        />
                    </div>
                    <div className="manage-form-submit">
                        <button type="submit" className="btn-primary-blue">+ Add Customer</button>
                    </div>
                </form>
            </div>

            <div className="manage-filter-bar">
                <div className="control-field">
                    <label htmlFor="search-customers">Search Customers</label>
                    <input
                        id="search-customers"
                        type="text"
                        placeholder="Search by name or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="customers-start-date">Beginning Date</label>
                    <input
                        id="customers-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="customers-end-date">Ending Date</label>
                    <input
                        id="customers-end-date"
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
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((customer, index) => (
                                    <tr key={customer.customerid || customer._id}>
                                        <td>{index + 1}</td>
                                        <td>{customer.customername}</td>
                                        <td>{customer.customerphone}</td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    type="button"
                                                    className="btn-outline-edit"
                                                    onClick={() => handleUpdate(customer)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-outline-delete"
                                                    onClick={() => handleDelete(customer)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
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

export default Customers;