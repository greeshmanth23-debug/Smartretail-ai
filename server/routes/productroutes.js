import express from 'express';
import mongoose from 'mongoose';
import productModel from '../models/product.js';
import Bill from '../models/bill.js';


const productRoutes = express.Router();

productRoutes.post('/addproduct', async (req, res) => {
    try {
        const { productname, productprice, productquantity, productpurchasecost, restockdate, expirydate, category, userid } = req.body;
        const existingProduct = await productModel.findOne({ productname, userid });
        if (existingProduct) {
            return res.status(400).json({ message: 'Product already exists' });
        }
        const productid = `${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
        const newproduct = new productModel({
            productid,
            productname,
            price: Number(productprice),
            quantity: Number(productquantity),
            purchase_cost: Number(productpurchasecost),
            restocked: restockdate ? new Date(restockdate) : new Date(),
            expirydate: expirydate ? new Date(expirydate) : null,
            category,
            userid,
        });
        await newproduct.save();
        res.status(201).json({ message: 'Product added successfully', productid });
    } catch (error) {
        console.error('Error adding product:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});
productRoutes.get('/getallproducts/:userid', async (req, res) => {
    try {
        const { userid } = req.params;
        const products = await productModel.find({ userid });
        res.status(200).json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

productRoutes.delete('/deleteproduct/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let deletedProduct = await productModel.findOneAndDelete({ productid: id });

        if (!deletedProduct && mongoose.Types.ObjectId.isValid(id)) {
            deletedProduct = await productModel.findByIdAndDelete(id);
        }

        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({ message: 'Product deleted successfully', product: deletedProduct });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});
productRoutes.get('/getproductsales/:userid', async (req, res) => {
    try {
        const { userid } = req.params;
        const products = await productModel.find({ userid });
        const totalsales = [];

        for (const product of products) {
            const purchases = await Bill.find({
                userid,
                "cart": {
                    $elemMatch: {
                        productid: product.productid
                    }
                }
            });
            let totalquantity = 0;
            for (const purchase of purchases) {
                totalquantity += purchase.cart.find((item) => item.productid === product.productid).count;
            }
            totalsales.push({
                productname: product.productname,
                revenue: totalquantity * product.price,
                purchasecost: totalquantity * product.purchase_cost,
                quantitysold: totalquantity,
            });
        }
        res.status(200).json(totalsales);
    } catch (error) {
        console.error('Error fetching product sales:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});


export default productRoutes;