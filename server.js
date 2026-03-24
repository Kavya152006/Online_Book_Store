const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* ==============================
   MongoDB Connection
============================== */

mongoose.connect("mongodb://127.0.0.1:27017/bookstore")
.then(()=>console.log("✅ MongoDB Connected"))
.catch(err=>console.log("❌ MongoDB Error:",err));


/* ==============================
   USER SCHEMA
============================== */

const userSchema = new mongoose.Schema({
    name:String,
    email:String,
    password:String
});

const User = mongoose.model("User",userSchema);


/* ==============================
   BOOK SCHEMA
============================== */

const bookSchema = new mongoose.Schema({
    name:String,
    author:String,
    price:Number,
    category:String,
    quantity:Number,
    image:String
});

const Book = mongoose.model("Book",bookSchema);


/* ==============================
   USER REGISTER API
============================== */

app.post("/api/register",async(req,res)=>{

    const {name,email,password} = req.body;

    if(!email.endsWith("@gmail.com")){
        return res.json({status:"error",message:"Email must end with @gmail.com"});
    }

    try{

        const existingUser = await User.findOne({email});

        if(existingUser){
            return res.json({status:"error",message:"User already exists"});
        }

        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        res.json({status:"success",message:"User Registered"});

    }catch(err){
        res.json({status:"error",message:"Registration Failed"});
    }

});


/* ==============================
   USER LOGIN API
============================== */

app.post("/api/login",async(req,res)=>{

    const {email,password} = req.body;

    try{

        const user = await User.findOne({email,password});

        if(user){
            res.json({status:"success"});
        }else{
            res.json({status:"error"});
        }

    }catch(err){
        res.json({status:"error"});
    }

});


/* ==============================
   GET ALL BOOKS
============================== */

app.get("/api/books",async(req,res)=>{

    try{
        const books = await Book.find();
        res.json(books);
    }catch(err){
        res.status(500).json({error:"Failed to fetch books"});
    }

});


/* ==============================
   ADD BOOK (ADMIN)
============================== */

app.post("/api/books",async(req,res)=>{

    try{

        const book = new Book(req.body);
        await book.save();

        res.json({message:"✅ Book Added"});

    }catch(err){
        res.status(500).json({error:"Something went wrong"});
    }

});


/* ==============================
   DELETE BOOK
============================== */

app.delete("/api/books/:id",async(req,res)=>{

    try{

        await Book.findByIdAndDelete(req.params.id);

        res.json({message:"✅ Book Deleted"});

    }catch(err){
        res.status(500).json({error:"Delete Failed"});
    }

});


/*update stock*/

app.put("/api/buy/:id", async (req, res) => {
const { qty } = req.body;
try {
const book = await Book.findById(req.params.id);
if(!book){
return res.json({message:"Book not found"});
}
if(book.quantity < qty){
return res.json({message:"Not enough stock"});
}
book.quantity = book.quantity - qty;
await book.save();
res.json({message:"Stock updated", stock:book.quantity});
} catch(err){
res.status(500).json({error:"Server error"});
}
});


/* ==============================
   SAMPLE DATA
============================== */

app.get("/insert",async(req,res)=>{

    try{
        await Book.insertMany([
        {name:"Java Programming",author:"James Gosling",price:450,category:"Programming",quantity:5},
        {name:"Python Basics",author:"Guido Rossum",price:400,category:"Programming",quantity:3},
        {name:"The Great Gatsby",author:"F. Scott Fitzgerald",price:299,category:"Fiction",quantity:8}
        ]);

        res.send("✅ Sample Books Inserted");

    }catch(err){
        res.send("⚠️ Books Already Exist");
    }

});


/* ==============================
   SERVER START
============================== */

app.listen(3000,()=>{
    console.log("🚀 Server running on http://localhost:3000");
});