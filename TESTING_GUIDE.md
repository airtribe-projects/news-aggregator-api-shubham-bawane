# API Testing Guide

This guide shows how to test the News Aggregator API using `curl` or Postman.

## Prerequisites

1. Make sure the server is running: `npm start`
2. Server runs on `http://localhost:3000`

## Testing with cURL

### Step 1: Register a New User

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

**Expected Response:**
```json
{
  "message": "User registered successfully"
}
```

---

### Step 2: Login and Get JWT Token

```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "clark@superman.com",
    "password": "Krypt()n8"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJjbGFya0BzdXBlcm1hbi5jb20iLCJuYW1lIjoiQ2xhcmsgS2VudCIsImlhdCI6MTY5MzU0OTIwNCwiZXhwIjoxNjk0MTU0MDA0fQ.X_c9vXZzqkJ5v9z9v8z9v8z9v8z9v8z9v8z9v8z9v8"
}
```

**Save this token for the next requests:**
```bash
TOKEN="your_token_here"
```

---

### Step 3: Get User Preferences

```bash
curl -X GET http://localhost:3000/users/preferences \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "preferences": ["movies", "comics"]
}
```

---

### Step 4: Update User Preferences

```bash
curl -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "preferences": ["movies", "comics", "games"]
  }'
```

**Expected Response:**
```json
{
  "message": "Preferences updated successfully",
  "preferences": ["movies", "comics", "games"]
}
```

---

### Step 5: Verify Preferences Were Updated

```bash
curl -X GET http://localhost:3000/users/preferences \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "preferences": ["movies", "comics", "games"]
}
```

---

### Step 6: Get News Feed

```bash
curl -X GET http://localhost:3000/news \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "news": [
    { "id": 1, "title": "News 1", "category": "technology" },
    { "id": 2, "title": "News 2", "category": "business" }
  ]
}
```

---

## Error Testing

### Test Missing Token

```bash
curl -X GET http://localhost:3000/users/preferences
```

**Expected Response (401):**
```json
{
  "error": "Access token required"
}
```

---

### Test Invalid Token

```bash
curl -X GET http://localhost:3000/users/preferences \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected Response (401):**
```json
{
  "error": "Invalid or expired token"
}
```

---

### Test Wrong Password

```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "clark@superman.com",
    "password": "WrongPassword"
  }'
```

**Expected Response (401):**
```json
{
  "error": "Invalid credentials"
}
```

---

### Test Missing Required Fields

```bash
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "password": "test123"
  }'
```

**Expected Response (400):**
```json
{
  "error": "Missing required fields: name, email, password"
}
```

---

## Testing with Postman

### Import Collection

1. Open Postman
2. Create a new collection called "News Aggregator API"
3. Create the following requests:

### Request 1: Signup
- **Method:** POST
- **URL:** `http://localhost:3000/users/signup`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
```json
{
  "name": "Clark Kent",
  "email": "clark@superman.com",
  "password": "Krypt()n8",
  "preferences": ["movies", "comics"]
}
```

### Request 2: Login
- **Method:** POST
- **URL:** `http://localhost:3000/users/login`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):**
```json
{
  "email": "clark@superman.com",
  "password": "Krypt()n8"
}
```

**After getting the token, copy it to your clipboard.**

### Request 3: Get Preferences
- **Method:** GET
- **URL:** `http://localhost:3000/users/preferences`
- **Headers:**
  - `Authorization: Bearer YOUR_TOKEN_HERE`

### Request 4: Update Preferences
- **Method:** PUT
- **URL:** `http://localhost:3000/users/preferences`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer YOUR_TOKEN_HERE`
- **Body (JSON):**
```json
{
  "preferences": ["movies", "comics", "games"]
}
```

### Request 5: Get News
- **Method:** GET
- **URL:** `http://localhost:3000/news`
- **Headers:**
  - `Authorization: Bearer YOUR_TOKEN_HERE`

---

## Quick Test Script

Save this as `test-api.sh` and run it:

```bash
#!/bin/bash

# Register user
echo "1. Registering user..."
SIGNUP=$(curl -s -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Clark Kent",
    "email": "clark@superman.com",
    "password": "Krypt()n8",
    "preferences": ["movies", "comics"]
  }')
echo $SIGNUP

# Login
echo -e "\n2. Logging in..."
LOGIN=$(curl -s -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "clark@superman.com",
    "password": "Krypt()n8"
  }')
echo $LOGIN

TOKEN=$(echo $LOGIN | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"

# Get preferences
echo -e "\n3. Getting preferences..."
curl -s -X GET http://localhost:3000/users/preferences \
  -H "Authorization: Bearer $TOKEN" | json_pp

# Update preferences
echo -e "\n4. Updating preferences..."
curl -s -X PUT http://localhost:3000/users/preferences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "preferences": ["movies", "comics", "games"]
  }' | json_pp

# Get news
echo -e "\n5. Getting news..."
curl -s -X GET http://localhost:3000/news \
  -H "Authorization: Bearer $TOKEN" | json_pp

echo -e "\n✅ All tests completed!"
```

Make it executable:
```bash
chmod +x test-api.sh
```

Run it:
```bash
./test-api.sh
```

---

## Notes

- Always include the `Authorization: Bearer <token>` header for protected routes
- Tokens expire after 7 days
- Passwords are hashed with bcrypt and cannot be recovered
- For production, use a real database instead of in-memory storage
- Set a strong `JWT_SECRET` in environment variables
