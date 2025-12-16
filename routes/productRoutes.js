import express from "express";
import { productModel } from "../mongoose/mongoDB.js";

const productRouter = express.Router();

// ראוט להוספת מוצר חדש
productRouter.post('/', async (req, res) => {
    try {
        const{name,price,image,description, category } = req.body;
        //ולידציה שלא יכניסו מוצר ריק 
        if (!name || !price || !image || !category) {
            return res.status(400).json({ message: "Missing required product fields" });
        }

        const cleanImage = image ? 
                           image.trim().replace(/[<>'"\s]/g, '') : 
                           '';

        const newProduct = new productModel({
            name,
            price,
            image: cleanImage,
            description,
            category
        });

        await newProduct.save();

        res.status(201).json({ 
            message: "Product added successfully", 
            product: newProduct 
        });

    }
    catch (error) {
        res.status(500).json({ message: "Error adding product", error: error.message });
    }
})


//קבלת כל המוצרים 
productRouter.get('/', async (req, res) => {
    try {
        const allProducts = await productModel.find({});
        
        res.status(200).json(allProducts);

    } catch (error) {
        res.status(500).json({ message: "Error fetching products", error: error.message });
    }
});


// מחיקת מוצר לפי איידי
productRouter.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const deletedProduct = await productModel.findOneAndDelete({ _id: id });

        if (!deletedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({ 
            message: "Product deleted successfully", 
            id: deletedProduct._id 
        });

    } catch (error) {
        res.status(500).json({ message: "Error deleting product", error: error.message });
    }
});


export default productRouter;