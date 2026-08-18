# News Aggregator API

A production-ready REST API for aggregating personalized news from multiple sources with JWT authentication, user preferences management, and real-time integration with NewsAPI.

## 🎯 Features

- ✅ **User Authentication**: Secure registration & login with bcrypt password hashing
- ✅ **JWT Tokens**: 7-day token-based sessions for stateless authentication
- ✅ **Real News Integration**: Live news from NewsAPI (top headlines & search)
- ✅ **Intelligent Caching**: 30-minute cache to reduce API calls & improve performance
- ✅ **User Preferences**: Personalized news based on user interests
- ✅ **Protected Endpoints**: All routes secured with JWT middleware
- ✅ **Comprehensive Error Handling**: Validation & detailed error messages
- ✅ **Pagination Support**: Browse through pages of articles
- ✅ **Advanced Search**: Filter by date, language, sort order

## 📁 Project Structure

```
├── app.js                      # Main Express application
├── middleware/
│   └── authMiddleware.js      # JWT verification middleware
├── routes/
│   ├── auth.js                # Authentication (signup, login)
│   ├── preferences.js         # User preferences management
│   └── news.js                # News aggregation (NewsAPI)
├── services/
│   └── newsService.js         # NewsAPI integration with caching
├── store/
│   └── dataStore.js           # In-memory user data store
├── test/
│   └── server.test.js         # Test suite (15 tests)
├── .env                       # Environment variables (local)
├── .env.example               # Environment template
├── package.json               # Dependencies
├── TESTING_GUIDE.md          # Testing documentation
└── README.md                  # This file
```

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone <repository-url>
cd news-aggregator-api
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key
NEWS_API_KEY=your-newsapi-key-here
```

**Get your NewsAPI key (free):** https://newsapi.org/

### 3. Start Server
```bash
npm start
```

Server runs on `http://localhost:3000`

### 4. Test API
```bash
npm test
```

All 15 tests should pass ✅

---

## 📚 API Documentation

### 🏥 Health Check

**GET /health**
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "message": "News Aggregator API is running",
  "timestamp": "2026-08-18T12:00:00.000Z"
}
```

---

### 🔐 Authentication (No Token Required)

#### Register User
**POST /users/signup**

```bash
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "preferences": ["technology", "business"]
  }'
```

Response (200):
```json
{
  "message": "User registered successfully"
}
```

---

#### Login User
**POST /users/login**

```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

Response (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJqb2huQGV4YW1wbGUuY29tIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNjkzNTQ5MjA0LCJleHAiOjE2OTQxNTQwMDR9.X_c9vXZzqkJ5v9z9v8z9v8z9v8z9v8z9v8z9v8z9v8"
}
```

**Save this token for protected requests:**
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### 👤 User Management (Token Required)

All endpoints below require: `-H "Authorization: Bearer $TOKEN"`

#### Get User Preferences
**GET /users/preferences**

```bash
curl -X GET http://localhost:3000/users/preferences \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "preferences": ["technology", "business"]
}
```

---

#### Update User Preferences
**PUT /users/preferences**

```bash
curl -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "preferences": ["technology", "business", "sports"]
  }'
```

Response:
```json
{
  "message": "Preferences updated successfully",
  "preferences": ["technology", "business", "sports"]
}
```

---

### 📰 News Endpoints (Token Required)

All news endpoints require: `-H "Authorization: Bearer $TOKEN"`

#### Get Top Headlines
**GET /news/top-headlines**

Get the latest headlines by country.

```bash
curl -X GET "http://localhost:3000/news/top-headlines?country=us&page=1" \
  -H "Authorization: Bearer $TOKEN"
```

**Query Parameters:**
- `country` (default: 'us') - 2-letter country code
- `page` (default: 1) - Page number for pagination

Response:
```json
{
  "success": true,
  "status": "ok",
  "totalResults": 42,
  "articles": [
    {
      "source": { "id": null, "name": "CNN" },
      "author": "John Smith",
      "title": "Breaking News from Around the World",
      "description": "Latest updates on global events",
      "url": "https://example.com/article",
      "urlToImage": "https://example.com/image.jpg",
      "publishedAt": "2026-08-18T10:30:00Z",
      "content": "Full article content..."
    }
  ],
  "page": 1,
  "cached": "no (fresh from API)",
  "timestamp": "2026-08-18T12:00:00.000Z"
}
```

---

#### Search Articles
**GET /news/search**

Search for articles by keyword with advanced filtering.

```bash
curl -X GET "http://localhost:3000/news/search?q=technology&sortBy=popularity&from=2026-08-10" \
  -H "Authorization: Bearer $TOKEN"
```

**Query Parameters:**
- `q` (required) - Search keyword(s)
- `sortBy` (default: 'publishedAt') - 'publishedAt', 'relevancy', or 'popularity'
- `from` (optional) - Start date (YYYY-MM-DD)
- `to` (optional) - End date (YYYY-MM-DD)
- `language` (default: 'en') - 2-letter language code
- `page` (default: 1) - Page number

**Examples:**
```bash
# Search by keyword
curl -X GET "http://localhost:3000/news/search?q=Apple&sortBy=popularity" \
  -H "Authorization: Bearer $TOKEN"

# Search with date range
curl -X GET "http://localhost:3000/news/search?q=election&from=2026-08-01&to=2026-08-18" \
  -H "Authorization: Bearer $TOKEN"

# Search specific language
curl -X GET "http://localhost:3000/news/search?q=football&language=en&sortBy=publishedAt" \
  -H "Authorization: Bearer $TOKEN"
```

---

#### Get Personalized News
**GET /news/personalized**

Get headlines tailored to user's preferences.

```bash
curl -X GET "http://localhost:3000/news/personalized?country=us" \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "success": true,
  "status": "ok",
  "articles": [...],
  "preferences": ["technology", "business"],
  "message": "Personalized news (based on your preferences)",
  "cached": "yes (30 min cache)",
  "timestamp": "2026-08-18T12:00:00.000Z"
}
```

---

#### Get News by Category
**GET /news/by-category**

Get headlines grouped by news source/category.

```bash
curl -X GET "http://localhost:3000/news/by-category?country=us&page=1" \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "success": true,
  "status": "ok",
  "articles": {
    "CNN": [...],
    "BBC News": [...],
    "The New York Times": [...]
  },
  "articlesCount": 42,
  "cached": "yes (30 min cache)"
}
```

---

#### Cache Statistics [Debug]
**GET /news/cache-stats**

View current caching status.

```bash
curl -X GET http://localhost:3000/news/cache-stats \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "success": true,
  "cache": {
    "size": 5,
    "entries": [
      "headlines_us_1",
      "search_Apple_page1",
      "search_technology_page1"
    ]
  },
  "ttl": "30 minutes"
}
```

---

## 🔒 Security

### Password Hashing
- **Algorithm**: bcrypt with 10 salt rounds
- **Storage**: Only hashed passwords stored
- **Comparison**: Secure comparison using bcrypt

### JWT Tokens
- **Duration**: 7 days expiration
- **Signing**: Signed with `JWT_SECRET` from environment
- **Verification**: Verified on every protected request
- **Header Format**: `Authorization: Bearer <token>`

### API Security
- **Environment Variables**: NewsAPI key stored securely
- **Timeouts**: 10-second request timeout
- **Input Validation**: All inputs validated
- **Rate Limiting**: 30-minute caching reduces load

### Middleware
`verifyToken` middleware:
- Extracts token from Authorization header
- Verifies signature and expiration
- Returns 401 if invalid/missing
- Attaches user info to request

---

## 💾 Caching System

**30-Minute Cache** reduces API calls and improves performance:

- ✅ Headlines and search results cached
- ✅ Cache key includes all query parameters
- ✅ Automatic expiration after 30 minutes
- ✅ Users share cached results
- ✅ Cache statistics available via `/news/cache-stats`

Response includes cache status:
```json
{
  "cached": "yes (30 min cache)",
  "timestamp": "2026-08-18T12:00:00.000Z"
}
```

---

## 🧪 Testing

### Run Test Suite
```bash
npm test
```

**Test Coverage (15 tests):**
- ✅ User registration validation
- ✅ User login & token generation
- ✅ Password authentication
- ✅ JWT token verification
- ✅ Protected route access
- ✅ User preferences management
- ✅ Preference updates
- ✅ News feed access
- ✅ Missing token handling
- ✅ Invalid token handling

### Manual Testing

See [TESTING_GUIDE.md](TESTING_GUIDE.md) for:
- cURL command examples
- Postman collection setup
- Quick test script
- Error testing scenarios

### Example Workflow

```bash
# 1. Register user
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "password": "SecurePass123"
  }'

# 2. Login & save token
TOKEN=$(curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "SecurePass123"
  }' | jq -r '.token')

# 3. Get top headlines
curl -X GET "http://localhost:3000/news/top-headlines?country=us" \
  -H "Authorization: Bearer $TOKEN" | jq

# 4. Search articles
curl -X GET "http://localhost:3000/news/search?q=technology" \
  -H "Authorization: Bearer $TOKEN" | jq

# 5. Update preferences
curl -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "preferences": ["technology", "science", "business"]
  }' | jq
```

---

## 🗄️ Database Integration

**Current**: In-memory store (`store/dataStore.js`)

**For Production**, integrate with:
- **MongoDB** - NoSQL, scalable
- **PostgreSQL** - SQL, ACID compliant
- **MySQL** - SQL, widely used

**Example SQL Schema:**
```sql
-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  preferences JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Saved articles table
CREATE TABLE saved_articles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  source VARCHAR(255),
  title VARCHAR(500),
  url VARCHAR(1000) UNIQUE,
  image_url VARCHAR(1000),
  saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);
```

---

## 📋 Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Additional information"
}
```

**Common Status Codes:**
- `200 OK` - Successful request
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing/invalid token
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## 🔑 Environment Variables

Create `.env` from `.env.example`:

```env
# Server
PORT=3000
NODE_ENV=development

# Authentication
JWT_SECRET=your-super-secret-key-change-in-production

# NewsAPI (get free key at https://newsapi.org/)
NEWS_API_KEY=your-api-key-here
```

---

## 📰 NewsAPI Integration

### Getting Started
1. Visit https://newsapi.org/
2. Sign up for free account
3. Copy your API key
4. Add to `.env`: `NEWS_API_KEY=your-key`

### Endpoints Used
- **Top Headlines**: `GET /v2/top-headlines` - Latest news by country
- **Everything**: `GET /v2/everything` - Search all articles

### Rate Limits
- **Free Plan**: 500 requests/day
- **Paid Plans**: Higher limits
- **Our Caching**: Reduces effective API usage

---

## 🌐 Deployment

### Local Development
```bash
npm install
npm start
```

### Production Checklist
- [ ] Set strong `JWT_SECRET`
- [ ] Add `NEWS_API_KEY`
- [ ] Set `NODE_ENV=production`
- [ ] Use production database (MongoDB/PostgreSQL)
- [ ] Enable HTTPS
- [ ] Set up error logging
- [ ] Configure CORS
- [ ] Add rate limiting
- [ ] Set up monitoring

### Deployment Platforms
- Heroku: `git push heroku main`
- AWS Lambda/API Gateway
- DigitalOcean App Platform
- Vercel
- Railway

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Invalid or expired token" | Check token format, re-login for new token |
| "NewsAPI Error" | Verify API key, check rate limits at newsapi.org |
| "Access token required" | Add `Authorization: Bearer $TOKEN` header |
| "Request timeout" | Check internet, increase timeout in newsService.js |
| Cache growing too large | Check `/news/cache-stats`, manual clear in code |

---

## 📝 Scripts

```bash
npm start          # Start development server
npm test           # Run test suite
npm audit fix      # Fix vulnerabilities
```

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/name`
3. Make changes & test: `npm test`
4. Commit: `git commit -am 'Add feature'`
5. Push: `git push origin feature/name`
6. Submit pull request

---

## 📄 License

ISC

---

## 👨‍💼 Author

**Airtribe** - Backend Engineering Launchpad

---

## 💬 Support

- 📧 Email: support@airtribe.com
- 🐛 Issues: GitHub Issues
- 💡 Discussions: GitHub Discussions

---

**Last Updated**: August 18, 2026
**API Version**: 1.0.0
**Node.js Required**: >= 18.0.0
