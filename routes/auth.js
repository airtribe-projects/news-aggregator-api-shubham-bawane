const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();
const store = require('../store/dataStore');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * Shared registration handler used by both the assignment-required
 * root-level route and the legacy /users variant.
 */
const registerUser = async (req, res) => {
    try {
        const { name, email, password, preferences } = req.body;

        // Validate required fields
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Missing required fields: name, email, password' });
        }

        // Check if user already exists
        const existingUser = store.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = {
            id: store.getAllUsers().length + 1,
            name,
            email,
            password: hashedPassword,
            preferences: preferences || []
        };

        store.addUser(newUser);
        return res.status(200).json({ message: 'User registered successfully' });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

/**
 * POST /register
 * POST /users/signup
 * Register a new user
 * Body: { name, email, password, preferences: [] }
 */
router.post('/register', registerUser);
router.post('/signup', registerUser);

/**
 * POST /login
 * POST /users/login
 * Authenticate user and generate JWT token
 * Body: { email, password }
 * Returns: { token }
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // Find user by email
        const user = store.getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Compare passwords
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT token (expires in 7 days)
        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({ token });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

module.exports = router;
