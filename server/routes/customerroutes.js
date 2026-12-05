import express from 'express';
import mongoose from 'mongoose';
import customerModel from '../models/customer.js';

const customerRoutes = express.Router();

customerRoutes.post('/addcustomer', async (req, res) => {
    try {
        const { customername, customerphone, userid } = req.body;
        const existingCustomer = await customerModel.findOne({ customerphone, userid });
        if (existingCustomer) {
            return res.status(400).json({ message: 'Customer already exists' });
        }

        const customerid = `${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
        const newCustomer = new customerModel({
            userid,
            customerid,
            customername,
            customerphone,
        });
        await newCustomer.save();
        res.status(201).json({ message: 'Customer added successfully', customerid });
    } catch (error) {
        console.error('Error adding customer:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

customerRoutes.get('/getallcustomers/:userid', async (req, res) => {
    try {
        const { userid } = req.params;
        const customers = await customerModel.find({ userid });
        res.status(200).json(customers);
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

customerRoutes.delete('/deletecustomer/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let deletedCustomer = await customerModel.findOneAndDelete({ customerid: id });

        if (!deletedCustomer && mongoose.Types.ObjectId.isValid(id)) {
            deletedCustomer = await customerModel.findByIdAndDelete(id);
        }

        if (!deletedCustomer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.status(200).json({ message: 'Customer deleted successfully', customer: deletedCustomer });
    } catch (error) {
        console.error('Error deleting customer:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});


export default customerRoutes;
