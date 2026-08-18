require('dotenv').config();

const express = require('express');

// Import middleware
const { verifyToken } = require('./middleware/authMiddleware');

// Import routes
const authRoutes = require('./routes/auth');
const preferencesRoutes = require('./routes/preferences');
const newsRoutes = require('./routes/news');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount routes for both the assignment contract and the legacy /users namespace
app.use('/', authRoutes);
app.use('/users', authRoutes);
app.use('/', verifyToken, preferencesRoutes);
app.use('/users', verifyToken, preferencesRoutes);

// News routes (protected)
app.use('/news', verifyToken, newsRoutes);

// Legacy /news endpoint (kept for backward compatibility)
app.get('/news', verifyToken, async (req, res) => {
    try {
        // Mock news data - replace with actual news fetching logic
        const news = [
            { id: 1, title: 'News 1', category: 'technology' },
            { id: 2, title: 'News 2', category: 'business' }
        ];

        res.status(200).json({ news });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'News Aggregator API is running',
        timestamp: new Date().toISOString()
    });
});

app.listen(port, (err) => {
    if (err) {
        return console.log('Something bad happened', err);
    }
    console.log(`Server is listening on ${port}`);
});

module.exports = app;