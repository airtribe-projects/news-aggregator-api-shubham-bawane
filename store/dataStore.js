/**
 * Simple in-memory data store for users
 * In production, replace this with a database like MongoDB or PostgreSQL
 */

let users = [];

const store = {
    /**
     * Get all users
     */
    getAllUsers: () => users,

    /**
     * Get user by ID
     */
    getUserById: (id) => users.find(u => u.id === id),

    /**
     * Get user by email
     */
    getUserByEmail: (email) => users.find(u => u.email === email),

    /**
     * Add new user
     */
    addUser: (user) => {
        users.push(user);
        return user;
    },

    /**
     * Update user
     */
    updateUser: (id, updates) => {
        const user = users.find(u => u.id === id);
        if (user) {
            Object.assign(user, updates);
        }
        return user;
    },

    /**
     * Reset store (useful for testing)
     */
    reset: () => {
        users = [];
    }
};

module.exports = store;
