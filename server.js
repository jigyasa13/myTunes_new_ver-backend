// 1. SETUP - Import necessary packages
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

// 2. INITIALIZE APP - Create the Express app and set the port
const app = express();
const PORT = 3001;

// 3. MIDDLEWARE - Enable CORS and allow the app to read JSON
app.use(cors());
app.use(express.json());

// 4. DATABASE - Connect to the SQLite database and create the table if it doesn't exist
const db = new sqlite3.Database('./subscribers.db');
db.run('CREATE TABLE IF NOT EXISTS subscribers (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE)');


// 5. API ENDPOINTS - Define all the routes for our server

// --- ROOT ROUTE ---
// Shows a confirmation message when visiting the base URL
app.get('/', (req, res) => {
    res.json({
        message: "✅ Backend server is running!",
        status: "ok",
        documentation: "This is a backend API for the myTunes app. Visit the /subscribers endpoint to see the admin list."
    });
});

// --- POST ROUTE ---
// Adds a new subscriber to the database
app.post('/subscribe', (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: "Email is required" });
    }
    const sql = 'INSERT INTO subscribers (email) VALUES (?)';
    db.run(sql, [email], function(err) {
        if (err) {
            return res.status(400).json({ error: "This email is already subscribed." });
        }
        res.status(201).json({ message: "Subscribed successfully!", id: this.lastID });
    });
});

// --- GET ROUTE ---
// Fetches all subscribers and displays them on an interactive HTML page with delete buttons
app.get('/subscribers', (req, res) => {
    const sql = "SELECT * FROM subscribers ORDER BY id DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }

        let subscribersList = '';
        rows.forEach(row => {
            subscribersList += `
                <li id="subscriber-${row.id}">
                    ${row.email}
                    <button onclick="deleteSubscriber(${row.id})">Delete</button>
                </li>
            `;
        });

        const html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>Subscribers List</title>
                <style>
                    body { font-family: sans-serif; container; margin: 2rem; }
                    h1 { color: #333; }
                    ul { list-style: none; padding: 0; }
                    li { background: #f4f4f4; padding: 10px; margin-bottom: 5px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; }
                    button { background: #ff4d4d; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
                    button:hover { background: #cc0000; }
                </style>
            </head>
            <body>
                <h1>Subscribers List (${rows.length})</h1>
                <ul id="subscriber-list">${subscribersList}</ul>

                <script>
                    async function deleteSubscriber(id) {
                        if (!confirm('Are you sure you want to delete this subscriber?')) {
                            return;
                        }
                        try {
                            const response = await fetch('/subscribers/' + id, {
                                method: 'DELETE'
                            });
                            const result = await response.json();
                            if (response.ok) {
                                const itemToDelete = document.getElementById('subscriber-' + id);
                                if (itemToDelete) {
                                    itemToDelete.remove();
                                }
                                alert('Subscriber deleted successfully!');
                                // Optional: You might want to refresh the h1 count here
                            } else {
                                alert('Error: ' + result.message);
                            }
                        } catch (error) {
                            alert('A network error occurred.');
                        }
                    }
                </script>
            </body>
            </html>
        `;
        res.send(html);
    });
});

// --- DELETE ROUTE ---
// Removes a subscriber from the database by their ID
app.delete('/subscribers/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM subscribers WHERE id = ?';

    db.run(sql, id, function(err) {
        if (err) {
            res.status(400).json({ "error": res.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ "message": `Subscriber with ID ${id} not found.` });
        } else {
            res.json({ "message": "Subscriber deleted successfully", "changes": this.changes });
        }
    });
});


// 6. START SERVER - Tell the app to start listening for requests
app.listen(PORT, () => {
    console.log(`✅ Backend server is running on http://localhost:${PORT}`);
});

