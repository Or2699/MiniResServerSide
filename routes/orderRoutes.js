import express from "express";
import { productModel,orderModel } from "../mongoose/mongoDB.js";

const orderRouter = express.Router();

// לקבל את כל ההזמנות
orderRouter.get('/', async (req, res) => {
    try {
        const orders = await orderModel.find(); 
        res.status(200).json(orders);
    }
   catch (error) {
        res.status(500).json({ error: error.message });
  }
});

//פונקציה להוספת מנה או מוצר לצלחת של הלקוח 
const addToPlate=async (req, res)=>{
    try {
        const { customerId, productId } = req.body;

        const product = await productModel.findOne({ _id: productId });
        if (!product) return res.status(404).send("Product not found");

        let order = await orderModel.findOne({ customerId: customerId });

        if (order) {
            order.orderItems.push({
                productId: product._id, 
                name: product.name,
                price: product.price,
                date: new Date().toISOString()
            });
            order.totalPrice += product.price; 
            await order.save();
        } else {
            order = await orderModel.create({
                customerId: customerId,
                orderItems: [{
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    date: new Date().toISOString()
                }],
                totalPrice: product.price
            });
        }

        res.status(200).json(order); 

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

orderRouter.post('/add-to-plate', addToPlate);

// קבלת הצלחת של היוזר לפי איידי
orderRouter.get('/:customerId', async (req, res) => {
    try {
        const { customerId } = req.params;

        const order = await orderModel.findOne({ customerId: customerId });
        console.log(customerId,order);
        if (!order) {
            return res.status(200).json({ 
                message: "Plate is empty", 
                orderItems: [], 
                totalPrice: 0 
            });
        }

        res.status(200).json(order);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


export default orderRouter;