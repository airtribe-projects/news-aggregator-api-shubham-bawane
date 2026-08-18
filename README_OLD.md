# News Aggregator API

A secure REST API for aggregating news with user authentication and preferences management.

## Features

- **User Authentication**: Secure registration and login with bcrypt password hashing
- **JWT Token-Based Sessions**: Stateless authentication using JSON Web Tokens
- **User Preferences**: Store and manage user's news preferences
- **Protected Endpoints**: Routes secured with JWT middleware

## Project Structure

```
├── app.js                    # Main Express application
├── middleware/
│   └── authMiddleware.js    # JWT verification middleware
├── routes/
│   ├── auth.js              # Authentication routes (signup, login)
│   └── preferences.js       # User preferences routes
├── store/
│   └── dataStore.js         # In-memory user data store
├── test/
│   └── server.test.js       # Test suite
├── package.json             # Project dependencies
└── README.md                # This file
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication Endpoints

#### 1. User Registration (POST /users/signup)
Register a new user account.

**Request:**
```bash
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Clark Kent",
    "email": "clark@superman.com",
    "password": "Krypt()n8",
    "preferences": ["movies", "comics"]
  }'
```

**Response (200 OK):**
```json
{
  "message": "User registered successfully"
}
```

**Error Response (400):**
```json
{
  "error": "Missing required fields: name, email, password"
}
```

---

#### 2. User Login (POST /users/login)
Authenticate and receive a JWT token.

**Request:**
```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "clark@superman.com",
    "password": "Krypt()n8"
  }'
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

### Protected Endpoints (Require JWT Token)

All protected endpoints require the JWT token in the Authorization header:
```bash
-H "Authorization: Bearer <your_jwt_token_here>"
```

#### 3. Get User Preferences (GET /users/preferences)
Retrieve the current user's news preferences.

**Request:**
```bash
curl -X GET http://localhost:3000/users/preferences \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response (200 OK):**
```json
{
  "preferences": ["movies", "comics"]
}
```

**Error Response (401):**
```json
{
  "error": "Access token required"
}
```

---

#### 4. Update User Preferences (PUT /users/preferences)
Update the current user's news preferences.

**Request:**
```bash
curl -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "preferences": ["movies", "comics", "games"]
  }'
```

**Response (200 OK):**
```json
{
  "message": "Preferences updated successfully",
  "preferences": ["movies", "comics", "games"]
}
```

---

#### 5. Get News (GET /news)
Retrieve news feed (protected endpoint).

**Request:**
```bash
curl -X GET http://localhost:3000/news \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response (200 OK):**
```json
{
  "news": [
    { "id": 1, "title": "News 1", "category": "technology" },
    { "id": 2, "title": "News 2", "category": "business" }
  ]
}
```

## Security Features

### Password Security
- Passwords are hashed using **bcrypt** with a salt round of 10
- Plaintext passwords are never stored in the database
- Password comparison is done safely using bcrypt

### Token Security
- JWT tokens are generated with a 7-day expiration
- Tokens include user ID, email, and name
- Tokens are verified on every protected request
- Invalid or expired tokens are rejected with 401 status

### Authentication Middleware
The `verifyToken` middleware:
- Extracts the token from the `Authorization: Bearer <token>` header
- Verifies the token signature and expiration
- Decodes user information and attaches it to the request
- Returns 401 if token is missing or invalid

## Testing

Run the test suite:
```bash
npm test
```

The test suite includes:
- User registration with validation
- User login with token generation
- Protected routes with token verification
- User preferences management
- News feed access

All tests should pass (15/15).

## Example Workflow

1. **Register a new user:**
```bash
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "preferences": []
  }'
```

2. **Login and get token:**
```bash
TOKEN=$(curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Your token: $TOKEN"
```

3. **Update preferences using token:**
```bash
curl -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "preferences": ["technology", "science"]
  }'
```

4. **Fetch news with token:**
```bash
curl -X GET http://localhost:3000/news \
  -H "Authorization: Bearer $TOKEN"
```

## Database Integration

Currently, the API uses an **in-memory data store** (`store/dataStore.js`) for development and testing.

**For production**, replace the in-memory store with a database:
- **MongoDB**: Document database
- **PostgreSQL**: Relational database
- **MySQL**: Relational database

Example database schema (SQL):
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  preferences JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Environment Variables

Create a `.env` file for configuration:
```env
PORT=3000
JWT_SECRET=your-secret-key-here
NODE_ENV=development
```

Update `authMiddleware.js` to use `.env`:
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
```

## Error Handling

- **400 Bad Request**: Missing or invalid request data
- **401 Unauthorized**: Missing or invalid authentication token
- **404 Not Found**: User not found
- **500 Internal Server Error**: Server-side error

## Author

Airtribe
