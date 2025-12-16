import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import {connect, userModel, productModel} from './mongoose/mongoDB.js';

import userRouter from './routes/userRoutes.js';
import productRouter from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

dotenv.config();

const app=express();

app.use(cors());
app.use(express.json());

app.use('/users',userRouter);
app.use('/products',productRouter);
app.use('/orders', orderRoutes);

app.listen(process.env.PORT,async()=>{
    connect();
    console.log(`Server is running on localhost: ${process.env.PORT}`);
})