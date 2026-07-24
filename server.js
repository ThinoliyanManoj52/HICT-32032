const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;

app.use(express.json());

// Import users array
const users = require("./data/users");

// Import middleware
const { verifyToken, SECRET_KEY } = require("./middleware/auth");

// Books Array
let books = [
    { id: 1, title: "Harry Potter", author: "Author 1" },
    { id: 2, title: "Lord of the Rings", author: "Author 2" }
];

// =======================
// LOGIN ROUTE
// =======================
app.post("/login", (req, res) => {

    // Check request body
    if (!req.body || !req.body.username || !req.body.password) {
        return res.status(400).json({
            message: "Username and password are required."
        });
    }

    const { username, password } = req.body;

    // Find User
    const foundUser = users.find(
        (user) =>
            user.username === username &&
            user.password === password
    );

    // Invalid Login
    if (!foundUser) {
        return res.status(401).json({
            message: "Invalid username or password."
        });
    }

    // Create JWT Token
    const token = jwt.sign(
        {
            id: foundUser.id,
            username: foundUser.username,
            role: foundUser.role
        },
        SECRET_KEY,
        {
            expiresIn: "1h"
        }
    );

    res.json({
        message: "Login successful!",
        token: token
    });

});

// =======================
// GET BOOKS
// =======================
app.get("/api/books", (req, res) => {
    res.json(books);
});

// =======================
// ADD BOOK
// =======================
app.post("/api/books", (req, res) => {

    const newBook = req.body;

    newBook.id = books.length + 1;

    books.push(newBook);

    res.send("Book added successfully!");

});

// =======================
// PROTECTED DASHBOARD
// =======================
app.get("/dashboard", verifyToken, (req, res) => {

    res.json({
        message: "Welcome to Dashboard",
        loggedInUser: req.user,
        books: books
    });

});

// =======================
// START SERVER
// =======================
app.listen(PORT, () => {

    console.log(`Server is running on http://localhost:${PORT}`);

});