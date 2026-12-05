import express from 'express';
import mongoose from 'mongoose';
import Bill from '../models/bill.js';
import Product from '../models/product.js';
const billingRoutes = express.Router();

billingRoutes.post('/generatebill/:userid', async (req, res) => {
    try {
        const userid = req.params.userid;
        const cart = req.body.cart;
        const total = req.body.total;
        const customerid = req.body.customerid;
        const billno = await Bill.countDocuments({ userid: userid }) + 1;
        const bill = new Bill({
            userid,
            cart,
            total,
            customerid,
            billno
        });


        for (const item of cart) {
            await Product.updateOne({ productid: item.productid, userid: userid }, { $inc: { quantity: -item.count } });
        }

        await bill.save();
        res.status(200).json({ message: 'bill generated successfully' });

    } catch (err) {
        console.error(err);
    }
});
billingRoutes.get('/getbillno/:userid', async (req, res) => {
    try {
        const userid = req.params.userid;
        const billno = await Bill.countDocuments({ userid: userid }) + 1;
        res.status(200).json({ billno: billno });
    } catch (err) {
        console.error(err);
    }
});
billingRoutes.get('/getnoofbills/:customerid', async (req, res) => {
    try {
        const { customerid } = req.params;
        const bills = await Bill.countDocuments({ customerid: customerid });
        res.status(200).json({ bills: bills });
    } catch (error) {
        console.error('Error fetching number of bills:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

billingRoutes.get('/getallbills/:userid', async (req, res) => {
    try {
        const { userid } = req.params;
        const bills = await Bill.find({ userid: userid });
        res.status(200).json(bills);
    } catch (error) {
        console.error('Error fetching all bills:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

export default billingRoutes;