import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import userRoutes from './routes/userroutes.js';
import productRoutes from './routes/productroutes.js';
import customerRoutes from './routes/customerroutes.js';
import billingRoutes from './routes/billingroutes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(userRoutes);
app.use(productRoutes);
app.use(customerRoutes);
app.use(billingRoutes);

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in .env');
} else {
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log('Connected to MongoDB');
    })
    .catch((err) => {
      console.error('Error connecting to MongoDB:', err.message);
    });
}

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
