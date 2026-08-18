const express = require('express');
const router = express.Router();
const store = require('../store/dataStore');

const getPreferencesHandler = (req, res) => {
    try {
        const user = store.getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.status(200).json({ preferences: user.preferences });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const updatePreferencesHandler = (req, res) => {
    try {
        const { preferences } = req.body;

        if (!Array.isArray(preferences)) {
            return res.status(400).json({ error: 'Preferences must be an array' });
        }

        const user = store.getUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        store.updateUser(req.user.id, { preferences });
        return res.status(200).json({ message: 'Preferences updated successfully', preferences });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

/**
 * GET /preferences
 * GET /users/preferences
 * Get the current user's news preferences
 * Requires: Valid JWT token in Authorization header
 */
router.get('/preferences', getPreferencesHandler);
router.get('/users/preferences', getPreferencesHandler);

/**
 * PUT /preferences
 * PUT /users/preferences
 * Update the current user's news preferences
 * Requires: Valid JWT token in Authorization header
 * Body: { preferences: [] }
 */
router.put('/preferences', updatePreferencesHandler);
router.put('/users/preferences', updatePreferencesHandler);

module.exports = router;
