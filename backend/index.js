const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const auth = require("./middleware/auth");
const Task = require("./models/Task");
const cors = require("cors");

const app = express();

app.use(express.json()); // To parse JSON bodies from requests
app.use(cors());

// Connect to MongoDB Atlas
mongoose
  .connect(
    "mongodb+srv://abdulkalamazad2006_db_user:jl0gxD2HmqpyMx4q@cluster0.ey6xwys.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Basic route to check server status
app.get("/", (req, res) => {
  res.send("Hello Taskify!");
});

// User registration route
app.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    console.log("Register data received:", req.body);

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are all required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({ name, email, passwordHash });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// User login route
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const payload = { userId: user._id };

    // Use the strong secret key here
    const token = jwt.sign(
      payload,
      "AbdulKalamAzad_9f2d7a4c6b1e3d58f0a7c9e4b2d68f7a1c5e3d9b4f6a2c7d8e0f1a3b5c7d9",
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// Get tasks by category
app.get("/tasks", auth, async (req, res) => {
  try {
    const categoryFilter = req.query.category;
    const filter = { userId: req.user.userId };
    if (categoryFilter) filter.category = categoryFilter;

    const tasks = await Task.find(filter);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Create a new task
app.post("/tasks", auth, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const newTask = new Task({
      userId: req.user.userId,
      title,
      description,
      category,
    });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Update a task 
app.patch("/tasks/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      req.body,
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a task
app.delete("/tasks/:id", auth, async (req, res) => {
  try {
    const result = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!result) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Start the server on port 3000
app.listen(3000, () => {
  console.log("Server started on http://localhost:3000");
});
