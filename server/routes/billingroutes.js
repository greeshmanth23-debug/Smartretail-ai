import express from 'express';
import mongoose from 'mongoose';
import Bill from '../models/bill.js';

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

export default billingRoutes;