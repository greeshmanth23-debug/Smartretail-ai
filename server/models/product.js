import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    productid: {
        type: String,
        required: true,
        unique: true,
    },
    productname: String,
    price: Number,
    quantity: Number,
    userid: String,
    restocked: Date,
    category: String,
    purchase_cost: Number
});

export default mongoose.model('Product', productSchema);