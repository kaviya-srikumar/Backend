const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken")
const JWT_SECRET = "your_jwt_secret_key";



const app = express();
app.use(express.json());
app.use(express.static("public"));
// MongoDB connection
mongoose.connect("mongodb://localhost:27017/testdb")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// Schema
const personSchema = new mongoose.Schema({
  Roll_no: { type: Number, required: true, unique: true },
  name: String,
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  role: {
    type: String,
    enum: ["student", "admin"],
    default: "student"
  },

  Tamil: Number,
  English: Number,
  Maths: Number,
  Science: Number,
  Socialscience: Number
});


const Person = mongoose.model("Person", personSchema);



const bcrypt = require("bcryptjs");
app.post("/register", async (req, res) => {
    try {
        const {
            Roll_no,
            name,
            email,
            password,
            Tamil,
            English,
            Maths,
            Science,
            Socialscience
        } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new Person({
        Roll_no,
        name,
        email,
        password: hashedPassword,
        role: "admin",   
        Tamil,
        English,
        Maths,
        Science,
        Socialscience
});


        await user.save();
        res.status(201).json({ message: "User registered successfully" });

    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});



app.post("/login", async (req, res) => {
    try {
        const { Roll_no, password } = req.body;
        const user = await Person.findOne({ Roll_no });

        if (!user) {
            return res.status(401).json({ message: "Invalid Roll_no or password" });
        }           
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid Roll_no or password" });
        }
        const token = jwt.sign(
            { Roll_no: user.Roll_no },
            JWT_SECRET,
            { expiresIn: "1h" }
        );
        res.json({ token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Token missing" });
    }

    const token = authHeader.split(" ")[1]; // remove "Bearer"

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
    }
};

app.get("/profile", verifyToken, async (req, res) => {
    const user = await Person.findOne({ Roll_no: req.user.Roll_no },  { password: 0 } );
    res.json(user);
});

// Server
app.listen(4000, () => {
    console.log("Server running on port 4000");
});
