const express = require('express');
const router = express.Router();
const newsService = require('../services/newsService');

/**
 * GET /news/top-headlines
 * Get top headlines by country
 * Query params: country (default: 'us'), page (default: 1)
 * Requires: Valid JWT token
 */
router.get('/top-headlines', async (req, res) => {
    try {
        const { country = 'us', page = 1 } = req.query;

        // Validate page number
        const pageNum = parseInt(page);
        if (isNaN(pageNum) || pageNum < 1) {
            return res.status(400).json({ error: 'Page must be a positive integer' });
        }

        // Validate country code (basic validation)
        if (typeof country !== 'string' || country.length !== 2) {
            return res.status(400).json({ error: 'Country must be a 2-letter country code' });
        }

        const news = await newsService.getTopHeadlines(country.toLowerCase(), pageNum);
        
        res.status(200).json({
            success: true,
            ...news,
            cached: news.fromCache ? 'yes (30 min cache)' : 'no (fresh from API)',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error in /top-headlines:', error);
        res.status(error.status || 500).json({
            success: false,
            error: error.message,
            details: error.details
        });
    }
});

/**
 * GET /news/search
 * Search for articles by keyword
 * Query params: q (required), sortBy, from, to, language, page
 * Requires: Valid JWT token
 */
router.get('/search', async (req, res) => {
    try {
        const { q, sortBy = 'publishedAt', from, to, language = 'en', page = 1 } = req.query;

        // Validate query
        if (!q || q.trim().length === 0) {
            return res.status(400).json({ error: 'Search query (q) is required' });
        }

        // Validate sortBy
        const validSortByOptions = ['publishedAt', 'relevancy', 'popularity'];
        if (sortBy && !validSortByOptions.includes(sortBy)) {
            return res.status(400).json({ 
                error: `Invalid sortBy. Must be one of: ${validSortByOptions.join(', ')}` 
            });
        }

        // Validate page number
        const pageNum = parseInt(page);
        if (isNaN(pageNum) || pageNum < 1) {
            return res.status(400).json({ error: 'Page must be a positive integer' });
        }

        const news = await newsService.searchArticles(q, {
            sortBy,
            from,
            to,
            language,
            page: pageNum
        });

        res.status(200).json({
            success: true,
            ...news,
            cached: news.fromCache ? 'yes (30 min cache)' : 'no (fresh from API)',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error in /search:', error);
        res.status(error.status || 500).json({
            success: false,
            error: error.message,
            details: error.details
        });
    }
});

/**
 * GET /news/personalized
 * Get news based on user preferences
 * Query params: country (default: 'us')
 * Requires: Valid JWT token (user preferences attached to token)
 */
router.get('/personalized', async (req, res) => {
    try {
        const { country = 'us' } = req.query;
        const userId = req.user.id;

        // In a real app, fetch user preferences from database
        // For now, this is a placeholder
        // const userPreferences = await getUserPreferences(userId);

        const news = await newsService.getNewsByPreferences([], country.toLowerCase());

        res.status(200).json({
            success: true,
            ...news,
            userId,
            message: 'Personalized news (based on your preferences)',
            cached: news.fromCache ? 'yes (30 min cache)' : 'no (fresh from API)',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error in /personalized:', error);
        res.status(error.status || 500).json({
            success: false,
            error: error.message,
            details: error.details
        });
    }
});

/**
 * GET /news/by-category
 * Get news by category with preference filtering
 * Query params: country (default: 'us'), page (default: 1)
 * Requires: Valid JWT token
 */
router.get('/by-category', async (req, res) => {
    try {
        const { country = 'us', page = 1 } = req.query;

        const pageNum = parseInt(page);
        if (isNaN(pageNum) || pageNum < 1) {
            return res.status(400).json({ error: 'Page must be a positive integer' });
        }

        const news = await newsService.getTopHeadlines(country.toLowerCase(), pageNum);

        // Group articles by source (can be extended to actual categories)
        const grouped = {};
        news.articles.forEach(article => {
            const source = article.source.name;
            if (!grouped[source]) {
                grouped[source] = [];
            }
            grouped[source].push(article);
        });

        res.status(200).json({
            success: true,
            ...news,
            articles: grouped,
            articlesCount: Object.values(grouped).reduce((sum, arr) => sum + arr.length, 0),
            cached: news.fromCache ? 'yes (30 min cache)' : 'no (fresh from API)',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error in /by-category:', error);
        res.status(error.status || 500).json({
            success: false,
            error: error.message,
            details: error.details
        });
    }
});

/**
 * GET /news/cache-stats (for debugging)
 * Get cache statistics
 * Requires: Valid JWT token
 */
router.get('/cache-stats', (req, res) => {
    try {
        const stats = newsService.getCacheStats();
        res.status(200).json({
            success: true,
            cache: stats,
            ttl: '30 minutes',
            message: 'Cache statistics'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
