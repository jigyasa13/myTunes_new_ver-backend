const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./subscribers.db');

db.run('CREATE TABLE IF NOT EXISTS subscribers (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE)');

app.post('/subscribe', (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: "Email is required" });
    }
    const sql = 'INSERT INTO subscribers (email) VALUES (?)';
    db.run(sql, [email], function (err) {
        if (err) {
            return res.status(400).json({ error: "This email is already subscribed." });
        }
        res.status(201).json({ message: "Subscribed successfully!", id: this.lastID });
    });
});
// Add this block to your server.js

// Root route handler to confirm the server is running
app.get('/', (req, res) => {
    res.json({ 
        message: "✅ Backend server is running!",
        status: "ok",
        documentation: "This is a backend API for the myTunes app. It is not meant to be visited directly in a browser." 
    });
});

// This line should be after the new block
app.listen(PORT, () => {
    console.log(`✅ Backend server is running on http://localhost:${PORT}`);
});
app.listen(PORT, () => {
    console.log(`✅ Backend server is running on http://localhost:${PORT}`);

});
