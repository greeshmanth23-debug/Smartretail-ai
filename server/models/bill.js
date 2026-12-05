import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
    userid: { type: String, required: true },
    cart: { type: Array, required: true },
    total: { type: Number, required: true },
    customerid: { type: String, required: true },
    billno: { type: Number, required: true }
}, { timestamps: true });

const Bill = mongoose.model('Bill', billSchema);

export default Bill;