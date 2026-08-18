# 🏗️ System Architecture & Data Flow

## Complete System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT APPLICATION                               │
│                    (Browser, Mobile, Postman, cURL)                         │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         EXPRESS.JS SERVER                                   │
│                        (Port 3000, app.js)                                  │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     GLOBAL MIDDLEWARE                              │   │
│  │  • express.json() - Parse JSON bodies                             │   │
│  │  • express.urlencoded() - Parse form data                         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                 │                                           │
│              ┌──────────────────┼──────────────────┐                       │
│              │                  │                  │                       │
│              ▼                  ▼                  ▼                       │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐         │
│  │  AUTH ROUTES     │ │ PREFERENCES      │ │   NEWS ROUTES    │         │
│  │  /users/signup   │ │ /users/pref...   │ │ /news/...        │         │
│  │  /users/login    │ │                  │ │                  │         │
│  └──────────────────┘ └──────────────────┘ └──────────────────┘         │
│         ▲                      ▲                      ▲                   │
│         │                      │                      │                   │
│         │              ┌────────▼────────┐            │                   │
│         │              │  verifyToken    │            │                   │
│         │              │  (JWT Middleware)           │                   │
│         │              │  ✓ Extract token             │                   │
│         │              │  ✓ Verify signature          │                   │
│         │              │  ✓ Check expiration          │                   │
│         │              │  ✓ Attach user to req        │                   │
│         │              └────────┬────────┘            │                   │
│         │                       │                      │                   │
└────────┼───────────────────────┼──────────────────────┼──────────────────┘
         │                       │                      │
         ▼                       ▼                      ▼
    ┌──────────┐            ┌─────────┐            ┌──────────┐
    │  Public  │            │Protected│            │Protected │
    │  Routes  │            │ Routes  │            │ Routes   │
    └──────────┘            └─────────┘            └──────────┘
```

---

## Authentication Flow

```
USER REGISTRATION
═════════════════

User Input (name, email, password, preferences)
          │
          ▼
    ┌─────────────┐
    │ Validation  │ ◄─ Check: name, email, password required
    └─────────────┘
          │
          ▼
┌─────────────────────┐
│ Check Duplicate     │ ◄─ Query dataStore for existing email
└─────────────────────┘
          │
          ▼
    ┌──────────────┐
    │ Hash Password│ ◄─ bcrypt.hash(password, 10)
    └──────────────┘     Generates: $2b$10$...hash...
          │
          ▼
┌─────────────────────┐
│ Create User Record  │ ◄─ {id, name, email, hashedPassword, preferences}
└─────────────────────┘
          │
          ▼
   ┌─────────────┐
   │ Store in DB │ ◄─ dataStore.addUser(user)
   └─────────────┘
          │
          ▼
    ┌─────────────┐
    │Response 200 │ ◄─ "User registered successfully"
    └─────────────┘


USER LOGIN
══════════

Email + Password Input
       │
       ▼
  ┌─────────────┐
  │ Validation  │ ◄─ Check email & password provided
  └─────────────┘
       │
       ▼
┌─────────────────────┐
│ Find User by Email  │ ◄─ dataStore.getUserByEmail(email)
└─────────────────────┘
       │
       ▼
  ┌────────────────┐
  │ User Found?    │─── NO ──► Response 401 "Invalid credentials"
  └────────────────┘
       │ YES
       ▼
┌──────────────────────┐
│ Compare Passwords    │ ◄─ bcrypt.compare(inputPassword, storedHash)
└──────────────────────┘
       │
       ▼
  ┌────────────────┐
  │ Password OK?   │─── NO ──► Response 401 "Invalid credentials"
  └────────────────┘
       │ YES
       ▼
┌──────────────────────┐
│ Generate JWT Token   │ ◄─ jwt.sign({id, email, name}, SECRET, {exp: 7d})
└──────────────────────┘
       │
       ▼
  ┌──────────────┐
  │Response 200  │ ◄─ { token: "eyJhbGc..." }
  └──────────────┘
```

---

## JWT Token Structure

```
HEADER . PAYLOAD . SIGNATURE
────────────────────────────

Header (Algorithm)
───────────────────
{
  "alg": "HS256",
  "typ": "JWT"
}
  │
  ├─ Base64 Encoded ──► eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
  

Payload (User Data + Timing)
────────────────────────────
{
  "id": 1,
  "email": "john@example.com",
  "name": "John Doe",
  "iat": 1693549204,      ◄─ Issued at
  "exp": 1694154004       ◄─ Expires in 7 days
}
  │
  ├─ Base64 Encoded ──► eyJpZCI6MSwi...


Signature (Verification)
────────────────────────
HMAC-SHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  "your-secret-key"
)
  │
  └─► X_c9vXZzqkJ5v9z9v8z9v8z9v8z9v8z9v8z9v8z9v8

COMPLETE TOKEN
──────────────
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6MSwi...
X_c9vXZzqkJ5v9z9v8z9v8z9v8z9v8z9v8z9v8z9v8
```

---

## News Aggregation & Caching

```
REQUEST: GET /news/top-headlines?country=us
     │
     ▼
┌──────────────────────────┐
│ Create Cache Key         │
│ "headlines_us_1"         │
└──────────────────────────┘
     │
     ▼
┌──────────────────────────┐
│ Check Cache Memory       │
└──────────────────────────┘
     │
     ├─ CACHE HIT ──┐
     │              │
     │              ▼
     │         ┌─────────────────┐
     │         │ Return Cached    │
     │         │ Data (5ms)       │
     │         │ Response: OK 200 │
     │         │ cached: "yes"    │
     │         └─────────────────┘
     │
     └─ CACHE MISS ──┐
                     │
                     ▼
            ┌──────────────────────┐
            │ Make NewsAPI Request │
            │ https://newsapi.org/ │
            │ /v2/top-headlines    │
            └──────────────────────┘
                     │
                     ▼
            ┌──────────────────────┐
            │ Parse Response       │
            │ Extract articles     │
            │ Validate data        │
            └──────────────────────┘
                     │
                     ▼
            ┌──────────────────────┐
            │ Store in Cache       │
            │ Set 30-min TTL       │
            │ cache.set(key, data) │
            └──────────────────────┘
                     │
                     ▼
            ┌──────────────────────┐
            │ Return Response      │
            │ (500-2000ms)         │
            │ cached: "no"         │
            └──────────────────────┘

CACHE LIFECYCLE
────────────────

Time 0:00     Cache Entry Created
              {
                data: articles,
                timestamp: Date.now()
              }
              
              ▼ 29 minutes ▼
              
Time 29:59    Cache Valid - Serve from memory
              Response time: ~5ms
              
              ▼ 1 second ▼
              
Time 30:00    Cache Expired - Delete entry
              Next request triggers fresh API call
```

---

## Data Storage Architecture

```
IN-MEMORY DATA STORE
════════════════════

dataStore.js (Persistent Map)
│
├─ getAllUsers()
│  ├─ Returns entire users array
│  │
├─ getUserById(id)
│  ├─ Find user with matching ID
│  │
├─ getUserByEmail(email)
│  ├─ Find user with matching email
│  │
├─ addUser(user)
│  ├─ Push new user to array
│  │
├─ updateUser(id, updates)
│  ├─ Merge updates into existing user
│  │
└─ reset()
   └─ Clear all data (testing)

USER DATA STRUCTURE
═══════════════════

User Object:
{
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  password: "$2b$10$...bcrypt-hash...",
  preferences: ["technology", "business"],
  createdAt: "2026-08-18T12:00:00Z"
}

Array Storage:
[
  { id: 1, name: "John", ... },
  { id: 2, name: "Jane", ... },
  { id: 3, name: "Bob", ... }
]
```

---

## Request Lifecycle (Protected Route)

```
CLIENT SENDS REQUEST
════════════════════

1. USER MAKES REQUEST
   ┌──────────────────────────────────────────────┐
   │ GET /news/top-headlines?country=us           │
   │ Authorization: Bearer eyJhbGc...            │
   └──────────────────────────────────────────────┘

2. EXPRESS RECEIVES
   ├─ Parse URL path: /news/top-headlines
   ├─ Parse query params: {country: 'us'}
   ├─ Parse headers: {authorization: 'Bearer...'}
   └─ Route to: /news/top-headlines handler

3. VERIFY TOKEN MIDDLEWARE
   ├─ Extract token from header
   ├─ Check token exists ✓
   ├─ Verify signature with JWT_SECRET ✓
   ├─ Check expiration (not expired) ✓
   ├─ Decode payload
   └─ Attach user to req: req.user = {id: 1, email: '...'}

4. ROUTE HANDLER
   ├─ Validate query params {country: 'us'} ✓
   ├─ Call newsService.getTopHeadlines('us', 1)
   └─ Check cache...

5. NEWS SERVICE
   ├─ Check cache: "headlines_us_1"
   ├─ Not found → Make API request
   ├─ Parse response
   ├─ Store in cache
   └─ Return data

6. FORMAT RESPONSE
   ┌────────────────────────────────────────────────┐
   │ {                                              │
   │   "success": true,                             │
   │   "status": "ok",                              │
   │   "totalResults": 42,                          │
   │   "articles": [...],                           │
   │   "cached": "no (fresh from API)",             │
   │   "timestamp": "2026-08-18T12:00:00.000Z"      │
   │ }                                              │
   └────────────────────────────────────────────────┘

7. SEND RESPONSE
   ├─ Status: 200 OK
   ├─ Content-Type: application/json
   └─ Body: JSON response

8. CLIENT RECEIVES
   └─ Display news to user
```

---

## Error Handling Flow

```
ERROR SCENARIOS
═══════════════

1. MISSING TOKEN
   Request: GET /news/top-headlines
   (No Authorization header)
        │
        ▼
   verifyToken middleware:
   "if (!token) return 401"
        │
        ▼
   Response 401:
   { "error": "Access token required" }


2. INVALID TOKEN
   Request with: Authorization: Bearer invalid_token
        │
        ▼
   jwt.verify() throws error
        │
        ▼
   Response 401:
   { "error": "Invalid or expired token" }


3. EXPIRED TOKEN
   Token issued 8 days ago (expires in 7 days)
        │
        ▼
   jwt.verify() checks: Date.now() > exp
        │
        ▼
   Response 401:
   { "error": "Invalid or expired token" }


4. INVALID INPUT
   GET /news/search (missing ?q parameter)
        │
        ▼
   Route handler validation:
   "if (!q) return 400"
        │
        ▼
   Response 400:
   { "error": "Search query (q) is required" }


5. API ERROR
   NewsAPI returns error
        │
        ▼
   Try-catch in newsService
        │
        ▼
   Response 500:
   { "error": "Failed to fetch headlines", ... }
```

---

## Security Layers

```
SECURITY ARCHITECTURE
═════════════════════

Layer 1: ENVIRONMENT VARIABLES
    ├─ JWT_SECRET (kept secret, not in code)
    ├─ NEWS_API_KEY (kept secret, not in code)
    └─ PASSWORD_SALT_ROUNDS (10)

Layer 2: INPUT VALIDATION
    ├─ Email format validation
    ├─ Password complexity checking
    ├─ Array type validation
    └─ Numeric validation (page numbers)

Layer 3: PASSWORD SECURITY
    ├─ Plaintext → bcrypt hash
    └─ Hash never revealed to client

Layer 4: JWT AUTHENTICATION
    ├─ Token generation on login
    ├─ Token expiration (7 days)
    ├─ Signature verification on each request
    └─ Revocation possible (server-side)

Layer 5: AUTHORIZATION
    ├─ verifyToken middleware
    ├─ Protected routes only with token
    └─ User info attached to request

Layer 6: REQUEST SECURITY
    ├─ 10-second timeout
    ├─ Rate limiting (via caching)
    └─ HTTPS recommended (production)

Layer 7: ERROR HANDLING
    ├─ Generic error messages
    ├─ No stack traces to client
    ├─ Detailed logging internally
    └─ Graceful degradation
```

---

## File Interaction Map

```
REQUEST → app.js
            │
            ├─► middleware/authMiddleware.js
            │   ├─ verifyToken()
            │   └─ req.user attached
            │
            ├─► routes/auth.js
            │   ├─ POST /signup
            │   │  └─► store/dataStore.js (save user)
            │   │
            │   └─ POST /login
            │      └─► store/dataStore.js (find user)
            │
            ├─► routes/preferences.js
            │   ├─ GET /preferences
            │   │  └─► store/dataStore.js (read user)
            │   │
            │   └─ PUT /preferences
            │      └─► store/dataStore.js (update user)
            │
            └─► routes/news.js
                ├─ GET /top-headlines
                │  └─► services/newsService.js (fetch + cache)
                │
                ├─ GET /search
                │  └─► services/newsService.js (search + cache)
                │
                ├─ GET /personalized
                │  └─► services/newsService.js + store/dataStore.js
                │
                └─ GET /by-category
                   └─► services/newsService.js (organized response)
```

---

## Complete Information Flow

```
START: User Opens App
      │
      ▼
┌─────────────────────────┐
│ Calls POST /signup      │
│ or POST /login          │
└─────────────────────────┘
      │
      ├─ SIGNUP ────────────────────────┐
      │                                  ▼
      │                          ┌───────────────────┐
      │                          │ Hash password     │
      │                          │ Save to dataStore │
      │                          │ Return 200        │
      │                          └───────────────────┘
      │
      └─ LOGIN ─────────────────────────┐
                                         ▼
                                ┌────────────────────┐
                                │ Verify password    │
                                │ Generate JWT token │
                                │ Return token       │
                                └────────────────────┘
                                         │
                                         ▼
User Now Has Token
│
├─ Calls GET /users/preferences
│  └─► Middleware verifies token ✓
│  └─► Returns user preferences
│
├─ Calls PUT /users/preferences
│  └─► Updates user preferences
│  └─► Saves to dataStore
│
└─ Calls GET /news/top-headlines
   └─► Middleware verifies token ✓
   └─► Check cache
   ├─ Cache hit: return cached articles
   └─ Cache miss: fetch from NewsAPI, cache, return

                       ▼
           Every request is protected by:
           • JWT middleware verification
           • Token signature validation
           • Token expiration check
           • User info extraction
```

---

This architecture ensures:
✅ **Security**: Multi-layer protection
✅ **Performance**: Intelligent caching
✅ **Reliability**: Error handling
✅ **Scalability**: Modular design
✅ **Maintainability**: Clear separation of concerns
