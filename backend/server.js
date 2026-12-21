
// Import required packages
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables BEFORE importing routes
dotenv.config();

// Import API routes
const songsRouter = require('./routes/songs');
const favoritesRouter = require('./routes/favorites');


// Create Express application
const app = express();

// Set server port
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Register API routes
app.use('/api/songs', songsRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/charts', require('./routes/charts'));

// Public Supabase configuration for frontend authentication
app.get('/api/config', (req, res) => {
    res.json({
        supabaseUrl: process.env.SUPABASE_URL,
        supabaseKey: process.env.SUPABASE_ANON_KEY
    });
});

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Basic homepage route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Test API endpoint
app.get('/api', (req, res) => {
    res.json({
        message: 'Welcome to the TrendTune API!',
        status: 'Server is running'
    });
});

// Export the Express app for Vercel
module.exports = app;

// Start the server locally during development
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`TrendTune server running at http://localhost:${PORT}`);
    });
}