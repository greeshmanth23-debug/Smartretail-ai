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

const Inventory = () => {
    const { userid } = useContext(userContext);
    const [productname, setProductname] = useState('');
    const [productprice, setProductprice] = useState(0);
    const [productquantity, setProductquantity] = useState(0);
    const [productpurchasecost, setProductpurchasecost] = useState(0);
    const [restockdate, setRestockdate] = useState('');
    const [expirydate, setExpirydate] = useState('');
    const [category, setCategory] = useState('');

    const [products, setProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const getallproducts = async () => {
        if (!userid) return;
        try {
            const response = await axios.get(`http://localhost:5001/getallproducts/${userid}`);
            setProducts(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getallproducts();
    }, [userid]);
    const submit = async (e) => {
        e.preventDefault();
        const today = new Date().toLocaleString('sv-SE');

        setRestockdate(today);

        if (
            productname.trim() !== '' &&
            Number(productprice) > 0 &&
            Number(productquantity) >= 0 &&
            Number(productpurchasecost) > 0 &&
            expirydate !== '' &&
            category !== ''
        ) {
            try {
                await axios.post('http://localhost:5001/addproduct', {
                    productname,
                    productprice: Number(productprice),
                    productquantity: Number(productquantity),
                    productpurchasecost: Number(productpurchasecost),
                    restockdate: today,
                    expirydate,
                    category,
                    userid,
                });
                setProductname('');
                setProductprice(0);
                setProductquantity(0);
                setProductpurchasecost(0);
                setRestockdate('');
                setExpirydate('');
                setCategory('');
                await getallproducts();
                alert('Product added successfully');
            } catch (err) {
                console.error(err);
                alert(err.response?.data?.message || 'Failed to add product');
            }
        } else {
            alert('Please fill all the fields');
        }
    };

    const deleteProductFromDb = async (product) => {
        const id = product.productid || product._id;
        await axios.delete(`http://localhost:5001/deleteproduct/${id}`);
        await getallproducts();
    };

    const handleDelete = async (product) => {
        try {
            await deleteProductFromDb(product);
            alert('Product deleted successfully');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to delete product');
        }
    };

    const handleUpdate = async (product) => {
        try {
            await deleteProductFromDb(product);
            setProductname(product.productname || '');
            setProductprice(product.price ?? 0);
            setProductquantity(product.quantity ?? 0);
            setProductpurchasecost(product.purchase_cost ?? 0);
            setExpirydate(product.expirydate ? new Date(product.expirydate).toISOString().split('T')[0] : '');
            setCategory(product.category || '');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to load product for update');
        }
    };

    const getProductTime = (product) => {
        if (product.createdAt) return new Date(product.createdAt).getTime();
        if (product._id) return parseInt(product._id.substring(0, 8), 16) * 1000;
        return 0;
    };

    const isWithinDateRange = (product) => {
        const time = getProductTime(product);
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

    const filteredProducts = products.filter((product) => {
        const matchesCategory = filterCategory === '' || product.category === filterCategory;
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
            (product.productname || '').toLowerCase().includes(query) ||
            (product.productid || '').toLowerCase().includes(query);
        return matchesCategory && matchesSearch && isWithinDateRange(product);
    });

    return (
        <div className="manage-page">
            <div className="manage-toolbar-card">
                <form className="manage-inline-form" onSubmit={submit}>
                    <div className="control-field">
                        <label htmlFor="productname">Product Name</label>
                        <input id="productname" type="text" placeholder="Product Name" value={productname} onChange={(e) => setProductname(e.target.value)} required />
                    </div>
                    <div className="control-field">
                        <label htmlFor="productprice">Selling Price</label>
                        <input id="productprice" type="number" placeholder="Product Price" value={productprice} onChange={(e) => setProductprice(e.target.value)} required />
                    </div>
                    <div className="control-field">
                        <label htmlFor="productquantity">Stock Quantity</label>
                        <input id="productquantity" type="number" placeholder="Product Quantity" value={productquantity} onChange={(e) => setProductquantity(e.target.value)} required />
                    </div>
                    <div className="control-field">
                        <label htmlFor="productpurchasecost">Purchase Price</label>
                        <input id="productpurchasecost" type="number" placeholder="Product Purchase Cost" value={productpurchasecost} onChange={(e) => setProductpurchasecost(e.target.value)} required />
                    </div>
                    <div className="control-field">
                        <label htmlFor="expirydate">Expiry Date</label>
                        <input id="expirydate" type="date" value={expirydate} onChange={(e) => setExpirydate(e.target.value)} required />
                    </div>
                    <div className="control-field">
                        <label htmlFor="category">Category</label>
                        <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} required>
                            <option value="">Select Category</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="manage-form-submit">
                        <button type="submit" className="btn-primary-blue">+ Add New Item</button>
                    </div>
                </form>
            </div>

            <div className="manage-filter-bar">
                <div className="control-field">
                    <label htmlFor="search-products">Search Products</label>
                    <input
                        id="search-products"
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="filter-category">Filter by Category</label>
                    <select
                        id="filter-category"
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                    </select>
                </div>
                <div className="control-field">
                    <label htmlFor="inventory-start-date">Beginning Date</label>
                    <input
                        id="inventory-start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="control-field">
                    <label htmlFor="inventory-end-date">Ending Date</label>
                    <input
                        id="inventory-end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="manage-table-card">
                {filteredProducts.length === 0 ? (
                    <p className="page-empty">No products found.</p>
                ) : (
                    <div className="page-table-wrap">
                        <table className="page-table">
                            <thead>
                                <tr>
                                    <th>Item Name</th>
                                    <th>Category</th>
                                    <th>Stock Quantity</th>
                                    <th>Purchase Price</th>
                                    <th>Selling Price</th>
                                    <th>Restocked</th>
                                    <th>Expiry Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr key={product.productid || product._id}>
                                        <td>{product.productname}</td>
                                        <td className="capitalize-cell">{product.category}</td>
                                        <td>
                                            <span className={`stock-badge ${product.quantity <= 0 ? 'stock-low' : 'stock-ok'}`}>
                                                {product.quantity} Units
                                            </span>
                                        </td>
                                        <td>₹ {Number(product.purchase_cost).toFixed(2)}</td>
                                        <td>₹ {Number(product.price).toFixed(2)}</td>
                                        <td>{product.restocked ? new Date(product.restocked).toLocaleDateString() : '-'}</td>
                                        <td>{product.expirydate ? new Date(product.expirydate).toLocaleDateString() : '-'}</td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    type="button"
                                                    className="btn-outline-edit"
                                                    onClick={() => handleUpdate(product)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-outline-delete"
                                                    onClick={() => handleDelete(product)}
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
    )
}

export default Inventory