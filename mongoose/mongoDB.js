import mongoose from "mongoose";


const connect = async()=>{
    await mongoose.connect(process.env.MONGO_URL);
    console.log("connected to DB");
}

//טבלת המשתמשים
const userSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    name:String,
    password:String,
    email:String,
    phone:String,
    birthday:String,

});

const userModel= mongoose.model("User", userSchema);

//טבלת המוצרים 
const productSchema= new mongoose.Schema({
    name:String,
    price:Number,
    image:String,
    description: String, // תיאור המנה
    category: String  // קטגוריית המנה
});


const productModel= mongoose.model("Product", productSchema);

const orderSchema = mongoose.Schema({
    customerId: String,
    //  רשימה של כל מה שהוזמן
    orderItems: [
        {
            productId: String,
            name:String,
            price: Number,
            date:String
        }
    ],
    totalPrice: Number,
});

const orderModel = mongoose.model('Order', orderSchema);

export {connect,userModel, productModel, orderModel};