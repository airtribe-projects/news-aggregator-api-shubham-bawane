/**
 * News Service
 * Handles fetching news from NewsAPI with caching
 * 
 * Requires: NEWS_API_KEY environment variable
 * 
 * Endpoints:
 * - Top Headlines: GET /v2/top-headlines
 * - Search Articles: GET /v2/everything
 */

const axios = require('axios');

const NEWS_API_KEY = process.env.NEWS_API_KEY || 'demo-key';
const BASE_URL = 'https://newsapi.org/v2';

// Simple in-memory cache with TTL (Time To Live)
const cache = new Map();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes in milliseconds

/**
 * Get cached data if available and not expired
 */
const getCachedData = (key) => {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }
    // Remove expired cache
    cache.delete(key);
    return null;
};

/**
 * Store data in cache
 */
const setCachedData = (key, data) => {
    cache.set(key, {
        data,
        timestamp: Date.now()
    });
};

/**
 * Fetch top headlines by country
 * @param {string} country - Country code (e.g., 'us', 'gb', 'in')
 * @param {number} page - Page number for pagination
 * @returns {Promise<Object>} Articles and metadata
 */
const getTopHeadlines = async (country = 'us', page = 1) => {
    try {
        const cacheKey = `headlines_${country}_${page}`;
        
        // Check cache first
        const cached = getCachedData(cacheKey);
        if (cached) {
            return { ...cached, fromCache: true };
        }

        const response = await axios.get(`${BASE_URL}/top-headlines`, {
            params: {
                country,
                page,
                pageSize: 20,
                apiKey: NEWS_API_KEY
            },
            timeout: 10000 // 10 second timeout
        });

        if (response.data.status !== 'ok') {
            throw new Error(response.data.message || 'NewsAPI Error');
        }

        const newsData = {
            status: response.data.status,
            totalResults: response.data.totalResults,
            articles: response.data.articles,
            page
        };

        // Cache the result
        setCachedData(cacheKey, newsData);

        return { ...newsData, fromCache: false };
    } catch (error) {
        console.error('Error fetching top headlines:', error.message);
        throw {
            status: error.response?.status || 500,
            message: error.message || 'Failed to fetch top headlines',
            details: error.response?.data?.message
        };
    }
};

/**
 * Search articles by keyword
 * @param {string} query - Search query
 * @param {Object} options - Additional options (sortBy, from, to, language)
 * @returns {Promise<Object>} Articles and metadata
 */
const searchArticles = async (query, options = {}) => {
    try {
        if (!query || query.trim().length === 0) {
            throw new Error('Query parameter is required');
        }

        const cacheKey = `search_${query}_${JSON.stringify(options)}`;
        
        // Check cache first
        const cached = getCachedData(cacheKey);
        if (cached) {
            return { ...cached, fromCache: true };
        }

        const params = {
            q: query,
            pageSize: 20,
            apiKey: NEWS_API_KEY,
            sortBy: options.sortBy || 'publishedAt',
            language: options.language || 'en'
        };

        // Add optional date filters
        if (options.from) params.from = options.from;
        if (options.to) params.to = options.to;
        if (options.page) params.page = options.page;

        const response = await axios.get(`${BASE_URL}/everything`, {
            params,
            timeout: 10000 // 10 second timeout
        });

        if (response.data.status !== 'ok') {
            throw new Error(response.data.message || 'NewsAPI Error');
        }

        const newsData = {
            status: response.data.status,
            totalResults: response.data.totalResults,
            articles: response.data.articles,
            query,
            page: options.page || 1
        };

        // Cache the result
        setCachedData(cacheKey, newsData);

        return { ...newsData, fromCache: false };
    } catch (error) {
        console.error('Error searching articles:', error.message);
        throw {
            status: error.response?.status || 500,
            message: error.message || 'Failed to search articles',
            details: error.response?.data?.message
        };
    }
};

/**
 * Get news based on user preferences
 * @param {Array} preferences - User's preference categories
 * @param {string} country - Country code
 * @returns {Promise<Object>} Filtered articles based on preferences
 */
const getNewsByPreferences = async (preferences = [], country = 'us') => {
    try {
        if (!preferences || preferences.length === 0) {
            // If no preferences, return top headlines
            return getTopHeadlines(country);
        }

        // Fetch top headlines
        const topNews = await getTopHeadlines(country);

        // Filter articles by preferences
        const filteredArticles = topNews.articles.filter(article => {
            const title = article.title.toLowerCase();
            const description = (article.description || '').toLowerCase();
            const content = (article.content || '').toLowerCase();
            const source = (article.source.name || '').toLowerCase();

            return preferences.some(pref => {
                const prefLower = pref.toLowerCase();
                return (
                    title.includes(prefLower) ||
                    description.includes(prefLower) ||
                    content.includes(prefLower) ||
                    source.includes(prefLower)
                );
            });
        });

        return {
            ...topNews,
            articles: filteredArticles,
            preferences,
            matchedCount: filteredArticles.length
        };
    } catch (error) {
        console.error('Error getting news by preferences:', error.message);
        throw {
            status: error.status || 500,
            message: error.message || 'Failed to get news by preferences'
        };
    }
};

/**
 * Clear cache (useful for testing)
 */
const clearCache = () => {
    cache.clear();
};

/**
 * Get cache statistics
 */
const getCacheStats = () => {
    return {
        size: cache.size,
        entries: Array.from(cache.keys())
    };
};

module.exports = {
    getTopHeadlines,
    searchArticles,
    getNewsByPreferences,
    clearCache,
    getCacheStats
};
