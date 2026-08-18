# Quick Start Guide

Get the News Aggregator API running in 5 minutes!

## Prerequisites
- Node.js v18+ installed
- npm installed
- Internet connection

## Step 1: Install Dependencies
```bash
npm install
```

This installs:
- express - Web framework
- bcrypt - Password hashing
- jsonwebtoken - JWT tokens
- axios - HTTP requests
- dotenv - Environment variables

## Step 2: Configure Environment

The `.env` file is already created with demo values. For production:

```bash
# Edit .env with your settings
PORT=3000
JWT_SECRET=your-strong-secret-key-here
NEWS_API_KEY=your-newsapi-key-here
```

Get your free NewsAPI key: https://newsapi.org/

## Step 3: Start Server

```bash
npm start
```

You should see:
```
Server is listening on 3000
```

Server is now running at: `http://localhost:3000`

## Step 4: Test API

### Option A: Using cURL

**Register a user**:
```bash
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123",
    "preferences": ["technology"]
  }'
```

**Login**:
```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

Copy the returned token.

**Get headlines**:
```bash
TOKEN="your-token-here"
curl -X GET "http://localhost:3000/news/top-headlines?country=us" \
  -H "Authorization: Bearer $TOKEN"
```

### Option B: Run Full Test Suite

```bash
npm test
```

Expected output:
```
 PASS  test/server.test.js 15 OK

Asserts:  15 pass  0 fail  15 of 15 complete
```

### Option C: Use Postman

Import these requests:

**1. Signup**
- Method: POST
- URL: http://localhost:3000/users/signup
- Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "preferences": ["technology"]
}
```

**2. Login**
- Method: POST
- URL: http://localhost:3000/users/login
- Body:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**3. Get Top Headlines**
- Method: GET
- URL: http://localhost:3000/news/top-headlines?country=us
- Headers: `Authorization: Bearer <token-from-login>`

**4. Search Articles**
- Method: GET
- URL: http://localhost:3000/news/search?q=technology&sortBy=popularity
- Headers: `Authorization: Bearer <token-from-login>`

## API Health Check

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

## Common Endpoints

### No Authentication Required
- `POST /users/signup` - Register new user
- `POST /users/login` - Login and get token
- `GET /health` - API status check

### Authentication Required (add header: `Authorization: Bearer <TOKEN>`)

**User Management**:
- `GET /users/preferences` - Get your preferences
- `PUT /users/preferences` - Update preferences

**News Endpoints**:
- `GET /news/top-headlines?country=us` - Top headlines by country
- `GET /news/search?q=keyword` - Search articles
- `GET /news/personalized` - News based on your preferences
- `GET /news/by-category` - Headlines grouped by source
- `GET /news/cache-stats` - Cache statistics

## Troubleshooting

### Port already in use
```bash
# Change port in .env
PORT=3001
```

### Module not found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Invalid token
- Tokens expire after 7 days
- Use `/users/login` to get a new token

### NewsAPI errors
- Check your API key in `.env`
- Visit https://newsapi.org/ to verify your key
- Free plan has 500 requests/day limit

### Tests failing
- Ensure server is not already running
- All tests should pass: `npm test`
- If issues persist, check Node.js version: `node --version` (needs v18+)

## Next Steps

1. **Read Documentation**: See README.md for full API docs
2. **Review Code**: Check routes/ and services/ directories
3. **Explore Features**: Try all API endpoints
4. **Customize**: Modify response formats as needed
5. **Deploy**: Follow deployment guide in README

## File Locations

- **Main App**: `app.js`
- **Routes**: `routes/` directory
- **Services**: `services/` directory
- **Tests**: `test/server.test.js`
- **Configuration**: `.env`
- **Documentation**: `README.md`, `TESTING_GUIDE.md`

## Performance Tips

- Cache is 30 minutes, same queries within this period are instant
- Use `GET /news/cache-stats` to see cache status
- Batch requests to stay within NewsAPI limits

## Security Reminders

- Change `JWT_SECRET` in production
- Use HTTPS in production
- Never commit `.env` with real secrets
- Store `NEWS_API_KEY` securely
- Validate all user inputs

## Support

- **API Issues**: Check TESTING_GUIDE.md
- **Code Questions**: See IMPLEMENTATION_SUMMARY.md
- **NewsAPI Help**: https://newsapi.org/docs

---

**Ready to use!** 🚀

Start with: `npm start`
Test with: `npm test`
