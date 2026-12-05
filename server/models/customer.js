import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
    userid: {
        type: String,
        required: true
    },
    customerid: {
        type: String,
        required: true,
        unique: true
    },
    customername: {
        type: String,
        required: true
    },
    customerphone: {
        type: String,
        required: true
    }
}, { timestamps: true });

export default mongoose.model("customer", customerSchema);