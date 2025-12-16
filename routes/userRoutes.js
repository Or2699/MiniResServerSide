import express from "express";
import {userModel,orderModel} from "../mongoose/mongoDB.js";

const userRouter= express.Router();

//בדיקה שכל השדות בעלי ערך שהוא לא קיים כבר במערכת ועוד כל מיני 
const middleWareReg = async (req, res, next) => {
    try { //מידע מהבקשה 
        const { _id, name, password, email, phone, birthday } = req.body;

        if (!_id || !name || !password || !email || !phone || !birthday) {
            return res.status(400).json({ 
                message: "Missing required fields details" 
            });
        }
        
        //  בדיקה אם המשתמש כבר קיים במערכת
        const existingUser = await userModel.findOne({ 
            $or: [{ _id: _id }, { email: email }]
        });

        if (existingUser) {
            return res.status(409).json({ 
                message: "User already exists in the system" 
            });
        }

        next(); 

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

//ראוט להרשמה 
userRouter.post('/register',middleWareReg,async(req,res)=>{
    try {
        const { _id, name, password, email, phone, birthday } = req.body;

        const newUser = new userModel({
            _id,
            name,
            password,
            email,
            phone,
            birthday
        });

        // שמירה בדאטה בייס
        await newUser.save();

        const userObj = newUser.toObject();
        const { _id: removedId, ...userWithoutId } = userObj;

        res.status(201).json({
            message: "User created successfully",
            user: userWithoutId 
        });

       

    } catch (error) {
        res.status(500).json({ message: "Error creating user", error: error.message });
    }
 
})

//  התחברות 
userRouter.get('/login', async (req, res) => {
    try {
        const { id, pass } = req.query; 

        if (!id || !pass) {
            return res.status(400).json({ message: "Missing login details" });
        }

        const user = await userModel.findOne({ _id: id });
        if (!user) {
            return res.status(404).json({ message: "User not found, please register" });
        }

        if (user.password != pass) {
            return res.status(401).json({ message: "Wrong password" });
        }

       const userObj = user.toObject();
        const { _id, ...userWithoutId } = userObj;

        res.status(200).json({ 
            message: "Login successful.", 
            user: userWithoutId 
        });

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


//  קבלת פרטי משתמש ספציפי 
userRouter.get('/user/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const user = await userModel.findOne({ _id: id });
        if (!user) {
            return res.status(404).json({ message: "User not found in database" });
        }

        const userObj = user.toObject();
        const { _id, ...userWithoutId } = userObj;

        res.status(200).json(userWithoutId);

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


//מחיקת יוזר
userRouter.delete('/:id',async(req,res)=>{
    try{
        const {id}=req.params;
        await orderModel.deleteMany({ customerId: id });
        const deletedUser= await userModel.findOneAndDelete({_id:id});

        if (!deletedUser) {
                return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ 
                message: "User and related data deleted successfully", 
        });
    }
    catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }

})


//עדכון פרטים של המשתמש 
userRouter.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { _id, name, password, email, phone, birthday } = req.body;

      
        if (_id) {
            return res.status(400).json({ message: " You cannot update the ID !!" });
        }

        if (!name && !password && !email && !phone && !birthday) {
            return res.status(400).json({ message: "Missing fields to update" });
        }

        const updatedUser = await userModel.findOneAndUpdate(
            { _id: id },  //...user
            req.body, 
            { new: true } //שנראה את היוזר אחרי העדכון
        );

        if (!updatedUser) {
            return res.status(400).json({ message: "User ID not found" });
        }

       const userObj = updatedUser.toObject();
        const { _id: removedId, ...userWithoutId } = userObj;

        res.status(200).json({ 
            message: "User updated successfully", 
            user: userWithoutId 
        });

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});



//"693877d20259c21af02053df", 693878041a990c9d99e06eb4",

export default userRouter;
