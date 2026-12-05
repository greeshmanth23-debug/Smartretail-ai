import { useState, useContext, useEffect } from "react";
import axios from "axios";
import userContext from "../context";

const CATEGORIES = [
    { value: "food", label: "Food" },
    { value: "beverages", label: "Beverages" },
    { value: "dairy", label: "Dairy" },
    { value: "snacks", label: "Snacks" },
    { value: "household", label: "Household" },
    { value: "personal care", label: "Personal Care" },
    { value: "other", label: "Other" },
];

const Billing = () => {
    const { userid } = useContext(userContext);
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [selectedcustomer, setSelectedCustomer] = useState("none");
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [cart, setCart] = useState([]);
    const [total, setTotal] = useState(0);
    const [billno, setBillno] = useState(0);

    const getallproducts = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallproducts/${userid}`);
            setProducts(response.data);
        } catch (err) {
            console.error(err);
        }
    };
    const getallcustomers = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallcustomers/${userid}`);
            setCustomers(response.data);
            console.log(customers);
        } catch (err) {
            console.error(err);
        }
    }
    const addtocart = (item) => {
        const existing = cart.find((product) => product.productid === item.productid);
        if (existing) {
            if (existing.count >= item.quantity) {
                alert("out of stock");
                return;
            }
            setCart(cart.map((product) => {
                if (product.productid === item.productid) {
                    return { productid: product.productid, count: product.count + 1, productname: product.productname, productprice: product.productprice }
                }
                return { productid: product.productid, count: product.count, productname: product.productname, productprice: product.productprice }
            }))
        } else {
            if (item.quantity <= 0) {
                alert("out of stock");
                return;
            }
            setCart([...cart, { productid: item.productid, count: 1, productname: item.productname, productprice: item.price }]);
        }
        setTotal(total + item.price);
        console.log(cart);
        console.log(total);
    };
    const removefromcart = (productid) => {
        const item = cart.find((product) => product.productid === productid);
        if (!item) return;
        setCart(cart.filter((product) => product.productid !== productid));
        setTotal(total - item.productprice * item.count);
    };
    const generatebill = async () => {
        try {
            if (cart.length === 0) {
                alert("Cart is empty");
                return;
            }
            const response = await axios.post(`http://localhost:5001/generatebill/${userid}`, { cart, total, customerid: selectedcustomer });
            alert("bill generated successfully");
            setCart([]);
            setTotal(0);
            setSelectedCustomer("none");
            getbillno();
            getallproducts();
        } catch (err) {
            console.error(err);
        }
    }
    const getbillno = async () => {
        try {
            const response = await axios.get(`http://localhost:5001/getbillno/${userid}`);
            setBillno(response.data.billno);
        } catch (err) {
            console.error(err);
        }
    }


    useEffect(() => {
        getallproducts();
        getallcustomers();
        getbillno();
    }, [userid]);

    const filteredProducts = products.filter((product) => {
        const matchesCategory = filterCategory === '' || product.category === filterCategory;
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
            (product.productname || '').toLowerCase().includes(query) ||
            (product.productid || '').toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="billing-layout">
            <div className="billing-bill-card">
                <div className="billing-bill-header">
                    <h2 className="billing-card-title">Current Bill</h2>
                    <span className="billing-bill-no">Bill #{billno}</span>
                </div>

                <div className="billing-customer-field">
                    <label htmlFor="billing-customer-select">Select Customer (Optional)</label>
                    <select
                        id="billing-customer-select"
                        className="billing-select"
                        value={selectedcustomer}
                        onChange={(e) => setSelectedCustomer(e.target.value)}
                    >
                        <option value="none">Walk in</option>
                        {customers.map((customer) => {
                            return <option key={customer.customerid} value={customer.customerid}>{customer.customername}</option>
                        })}
                    </select>
                </div>

                <div className="billing-cart-body">
                    {cart.length === 0 ? (
                        <p className="billing-cart-empty">Click any product on the right to add it to this bill.</p>
                    ) : (
                        <table className="billing-cart-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Price</th>
                                    <th>Qty</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cart.map((product) => (
                                    <tr key={product.productid}>
                                        <td>{product.productname}</td>
                                        <td>₹ {product.productprice}</td>
                                        <td>{product.count}</td>
                                        <td onClick={() => removefromcart(product.productid)}>❌</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="billing-summary">
                    <div className="billing-total-row">
                        <span>Total</span>
                        <span className="billing-total-amount">₹ {Number(total).toFixed(2)}</span>
                    </div>
                    <button
                        type="button"
                        className="billing-submit-btn"
                        onClick={() => { generatebill(); }}
                    >
                        Generate Bill
                    </button>
                </div>
            </div>

            <div className="billing-products-col">
                <div className="billing-search-row">
                    <div className="control-field">
                        <label htmlFor="billing-search-products">Search Products</label>
                        <input
                            id="billing-search-products"
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="control-field">
                        <label htmlFor="billing-filter-category">Category</label>
                        <select
                            id="billing-filter-category"
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="billing-catalog-card">
                    <h2 className="billing-catalog-title">All Products ({filteredProducts.length})</h2>
                    {filteredProducts.length === 0 ? (
                        <p className="page-empty">No products found.</p>
                    ) : (
                        <div className="page-table-wrap">
                            <table className="page-table billing-catalog-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Stock</th>
                                        <th>Expiry Date</th>
                                        <th>Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map((product, index) => (
                                        <tr
                                            key={product.productid || product._id}
                                            className="billing-product-row"
                                            onClick={() => { addtocart(product); }}
                                        >
                                            <td>{index + 1}</td>
                                            <td>{product.productname}</td>
                                            <td>
                                                <span className={`stock-badge ${product.quantity <= 0 ? 'stock-low' : 'stock-ok'}`}>
                                                    {product.quantity} Units
                                                </span>
                                            </td>
                                            <td>{product.expirydate ? new Date(product.expirydate).toLocaleDateString() : '-'}</td>
                                            <td className="price-cell">₹ {Number(product.price).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Billing;