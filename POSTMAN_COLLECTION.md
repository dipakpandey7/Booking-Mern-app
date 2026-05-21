# TripForge API — Postman Collection Guide

Base URL: `http://localhost:5000/api`

> Import this guide into Postman manually, or use the cURL examples below to test each endpoint.

---

## Environment Variables (Postman)

Create a Postman environment with these variables:

| Variable     | Initial Value              | Description                    |
|-------------|----------------------------|--------------------------------|
| `baseUrl`   | `http://localhost:5000/api`| API base URL                   |
| `token`     | *(empty)*                  | JWT token (set after login)    |
| `bookingId` | *(empty)*                  | Booking ID (set after upload)  |
| `itineraryId`| *(empty)*                 | Itinerary ID (set after create)|
| `shareToken`| *(empty)*                  | Share token for public view    |

---

## 1. Health Check

**GET** `{{baseUrl}}/health`

No authentication required.

### cURL
```bash
curl -X GET http://localhost:5000/api/health
```

### Expected Response (200)
```json
{
  "success": true,
  "message": "Travel Itinerary API is running",
  "timestamp": "2024-06-15T10:00:00.000Z"
}
```

---

## 2. Authentication

### 2.1 Register User

**POST** `{{baseUrl}}/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### cURL
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Expected Response (201)
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "user": {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Test Script (Postman):**
```javascript
if (pm.response.code === 201) {
  pm.environment.set("token", pm.response.json().data.token);
}
```

---

### 2.2 Login User

**POST** `{{baseUrl}}/auth/login`

**Body (JSON):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### cURL
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Expected Response (200)
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Test Cases:**
| Scenario              | Input                        | Expected Status |
|-----------------------|------------------------------|-----------------|
| Valid login           | Correct email & password     | 200             |
| Wrong password        | Invalid password             | 401             |
| Non-existent user     | Unknown email                | 401             |
| Missing email         | Empty email field            | 400             |

---

### 2.3 Get Current User

**GET** `{{baseUrl}}/auth/me`

**Headers:**
```
Authorization: Bearer {{token}}
```

### cURL
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

**Test Cases:**
| Scenario        | Headers              | Expected Status |
|-----------------|----------------------|-----------------|
| Valid token     | Bearer {{token}}     | 200             |
| No token        | (none)               | 401             |
| Invalid token   | Bearer invalidtoken  | 401             |

---

## 3. Bookings (Document Upload)

> All booking endpoints require authentication.

**Headers (all booking requests):**
```
Authorization: Bearer {{token}}
```

---

### 3.1 Upload Single Document

**POST** `{{baseUrl}}/bookings/upload`

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: multipart/form-data
```

**Body (form-data):**
| Key        | Type | Value                          |
|------------|------|--------------------------------|
| `document` | File | Your PDF or image file         |

### cURL
```bash
curl -X POST http://localhost:5000/api/bookings/upload \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "document=@/path/to/flight-ticket.pdf"
```

### Expected Response (201)
```json
{
  "success": true,
  "message": "Document uploaded and processed successfully.",
  "data": {
    "booking": {
      "id": "665f1a2b3c4d5e6f7a8b9c0e",
      "originalFilename": "flight-ticket.pdf",
      "documentType": "flight",
      "extractedData": {
        "passengerName": "John Smith",
        "departure": "New York JFK",
        "arrival": "Paris CDG",
        "startDate": "2024-06-15"
      },
      "status": "processed",
      "aiPowered": true,
      "createdAt": "2024-06-10T10:00:00.000Z"
    }
  }
}
```

**Test Script (Postman):**
```javascript
if (pm.response.code === 201) {
  pm.environment.set("bookingId", pm.response.json().data.booking.id);
}
```

**Test Cases:**
| Scenario           | Input                    | Expected Status |
|--------------------|--------------------------|-----------------|
| Valid PDF upload   | PDF file                 | 201             |
| Valid image upload | JPG/PNG file             | 201             |
| No file attached   | Empty body               | 400             |
| Invalid file type  | .docx file               | 400             |
| No auth token      | Missing Authorization    | 401             |
| File too large     | File > 10MB              | 400             |

---

### 3.2 Upload Multiple Documents

**POST** `{{baseUrl}}/bookings/upload-multiple`

**Body (form-data):**
| Key          | Type | Value                    |
|--------------|------|--------------------------|
| `documents`  | File | File 1 (repeat for each) |
| `documents`  | File | File 2                   |

Max 5 files per request.

### cURL
```bash
curl -X POST http://localhost:5000/api/bookings/upload-multiple \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "documents=@/path/to/flight.pdf" \
  -F "documents=@/path/to/hotel.png"
```

### Expected Response (201)
```json
{
  "success": true,
  "message": "2 of 2 documents processed successfully.",
  "data": {
    "results": [
      {
        "id": "...",
        "originalFilename": "flight.pdf",
        "documentType": "flight",
        "status": "processed",
        "aiPowered": true
      },
      {
        "id": "...",
        "originalFilename": "hotel.png",
        "documentType": "hotel",
        "status": "processed",
        "aiPowered": true
      }
    ]
  }
}
```

---

### 3.3 Get All Bookings

**GET** `{{baseUrl}}/bookings`

### cURL
```bash
curl -X GET http://localhost:5000/api/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "count": 2,
  "data": {
    "bookings": [
      {
        "_id": "...",
        "originalFilename": "flight-ticket.pdf",
        "documentType": "flight",
        "status": "processed",
        "createdAt": "2024-06-10T10:00:00.000Z"
      }
    ]
  }
}
```

---

### 3.4 Get Booking by ID

**GET** `{{baseUrl}}/bookings/{{bookingId}}`

### cURL
```bash
curl -X GET http://localhost:5000/api/bookings/BOOKING_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "data": {
    "booking": {
      "_id": "...",
      "originalFilename": "flight-ticket.pdf",
      "documentType": "flight",
      "extractedData": { },
      "status": "processed"
    }
  }
}
```

**Test Cases:**
| Scenario              | Expected Status |
|-----------------------|-----------------|
| Valid booking ID      | 200             |
| Non-existent ID       | 404             |
| Invalid ID format     | 400             |
| Another user's booking| 404             |

---

### 3.5 Delete Booking

**DELETE** `{{baseUrl}}/bookings/{{bookingId}}`

### cURL
```bash
curl -X DELETE http://localhost:5000/api/bookings/BOOKING_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "message": "Booking deleted successfully."
}
```

---

## 4. Itineraries

---

### 4.1 Generate Itinerary

**POST** `{{baseUrl}}/itineraries`

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "bookingIds": ["665f1a2b3c4d5e6f7a8b9c0e"],
  "title": "Summer Trip to Paris"
}
```

### cURL
```bash
curl -X POST http://localhost:5000/api/itineraries \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "bookingIds": ["BOOKING_ID_HERE"],
    "title": "Summer Trip to Paris"
  }'
```

### Expected Response (201)
```json
{
  "success": true,
  "message": "Itinerary generated successfully.",
  "data": {
    "itinerary": {
      "id": "665f1a2b3c4d5e6f7a8b9c0f",
      "title": "Summer Trip to Paris",
      "destination": "Paris, France",
      "startDate": "2024-06-15",
      "endDate": "2024-06-22",
      "summary": "A wonderful week exploring Paris...",
      "days": [
        {
          "day": 1,
          "date": "2024-06-15",
          "title": "Arrival in Paris",
          "activities": [
            {
              "time": "10:30 AM",
              "title": "Flight Arrival",
              "description": "Land at Paris CDG",
              "location": "Charles de Gaulle Airport",
              "type": "flight"
            }
          ],
          "notes": "Allow time for immigration"
        }
      ],
      "travelTips": ["Book Louvre tickets in advance"],
      "packingList": ["Passport", "Comfortable shoes"],
      "status": "ready",
      "isPublic": false,
      "shareToken": "a1b2c3d4e5f6g7h8"
    }
  }
}
```

**Test Script (Postman):**
```javascript
if (pm.response.code === 201) {
  const data = pm.response.json().data.itinerary;
  pm.environment.set("itineraryId", data.id);
  pm.environment.set("shareToken", data.shareToken);
}
```

**Test Cases:**
| Scenario                | Input                  | Expected Status |
|-------------------------|------------------------|-----------------|
| Valid booking IDs       | Processed booking IDs  | 201             |
| Empty bookingIds array  | `[]`                   | 400             |
| Missing bookingIds      | No field               | 400             |
| Invalid booking ID      | Non-existent ID        | 400             |
| Unprocessed booking     | status != processed    | 400             |

---

### 4.2 Get All Itineraries

**GET** `{{baseUrl}}/itineraries`

### cURL
```bash
curl -X GET http://localhost:5000/api/itineraries \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "count": 1,
  "data": {
    "itineraries": [
      {
        "id": "...",
        "title": "Summer Trip to Paris",
        "destination": "Paris, France",
        "startDate": "2024-06-15",
        "endDate": "2024-06-22",
        "status": "ready",
        "isPublic": false,
        "days": []
      }
    ]
  }
}
```

---

### 4.3 Get Itinerary by ID

**GET** `{{baseUrl}}/itineraries/{{itineraryId}}`

### cURL
```bash
curl -X GET http://localhost:5000/api/itineraries/ITINERARY_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "data": {
    "itinerary": {
      "id": "...",
      "title": "Summer Trip to Paris",
      "destination": "Paris, France",
      "days": [],
      "travelTips": [],
      "packingList": [],
      "isPublic": false,
      "shareToken": "a1b2c3d4e5f6g7h8"
    },
    "shareUrl": "http://localhost:5173/share/a1b2c3d4e5f6g7h8"
  }
}
```

---

### 4.4 Delete Itinerary

**DELETE** `{{baseUrl}}/itineraries/{{itineraryId}}`

### cURL
```bash
curl -X DELETE http://localhost:5000/api/itineraries/ITINERARY_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Expected Response (200)
```json
{
  "success": true,
  "message": "Itinerary deleted successfully."
}
```

---

### 4.5 Toggle Itinerary Sharing

**PATCH** `{{baseUrl}}/itineraries/{{itineraryId}}/share`

**Body (JSON):**
```json
{
  "isPublic": true
}
```

### cURL
```bash
curl -X PATCH http://localhost:5000/api/itineraries/ITINERARY_ID_HERE/share \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"isPublic": true}'
```

### Expected Response (200)
```json
{
  "success": true,
  "message": "Itinerary is now publicly shareable.",
  "data": {
    "isPublic": true,
    "shareToken": "a1b2c3d4e5f6g7h8",
    "shareUrl": "http://localhost:5173/share/a1b2c3d4e5f6g7h8"
  }
}
```

**Test Cases:**
| Scenario           | Body                  | Expected Status |
|--------------------|-----------------------|-----------------|
| Enable sharing     | `{"isPublic": true}`  | 200             |
| Disable sharing    | `{"isPublic": false}` | 200             |
| Toggle (no body)   | `{}`                  | 200 (toggles)   |

---

### 4.6 View Shared Itinerary (Public — No Auth)

**GET** `{{baseUrl}}/itineraries/share/{{shareToken}}`

No authentication required.

### cURL
```bash
curl -X GET http://localhost:5000/api/itineraries/share/SHARE_TOKEN_HERE
```

### Expected Response (200)
```json
{
  "success": true,
  "data": {
    "itinerary": {
      "id": "...",
      "title": "Summer Trip to Paris",
      "destination": "Paris, France",
      "days": [],
      "travelTips": [],
      "packingList": [],
      "sharedBy": "John Doe",
      "viewCount": 1
    }
  }
}
```

**Test Cases:**
| Scenario                  | Expected Status |
|---------------------------|-----------------|
| Valid public share token  | 200             |
| Private itinerary token   | 404             |
| Invalid token             | 404             |

---

## Complete Test Flow (Recommended Order)

Run these requests in sequence to test the full application flow:

```
1. GET  /api/health                          → Verify server is running
2. POST /api/auth/register                   → Create account, save token
3. GET  /api/auth/me                         → Verify authentication
4. POST /api/bookings/upload                 → Upload flight PDF, save bookingId
5. POST /api/bookings/upload                 → Upload hotel image, save 2nd bookingId
6. GET  /api/bookings                        → List all bookings
7. GET  /api/bookings/:bookingId             → Get single booking details
8. POST /api/itineraries                     → Generate itinerary, save itineraryId
9. GET  /api/itineraries                     → List all itineraries
10. GET /api/itineraries/:itineraryId        → View full itinerary
11. PATCH /api/itineraries/:id/share         → Enable sharing, save shareToken
12. GET /api/itineraries/share/:shareToken   → View public shared itinerary (no auth)
13. PATCH /api/itineraries/:id/share         → Disable sharing
14. GET /api/itineraries/share/:shareToken   → Should return 404
15. DELETE /api/itineraries/:itineraryId     → Delete itinerary
16. DELETE /api/bookings/:bookingId          → Delete booking
17. POST /api/auth/login                     → Test login flow
```

---

## Postman Collection JSON (Import Ready)

Copy the JSON below and import into Postman via **Import → Raw Text**:

```json
{
  "info": {
    "name": "TripForge API",
    "description": "Travel Booking & AI Itinerary Generator API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    { "key": "baseUrl", "value": "http://localhost:5000/api" },
    { "key": "token", "value": "" },
    { "key": "bookingId", "value": "" },
    { "key": "itineraryId", "value": "" },
    { "key": "shareToken", "value": "" }
  ],
  "item": [
    {
      "name": "Health",
      "item": [
        {
          "name": "Health Check",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/health"
          }
        }
      ]
    },
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "event": [{
            "listen": "test",
            "script": {
              "exec": ["if (pm.response.code === 201) { pm.collectionVariables.set('token', pm.response.json().data.token); }"]
            }
          }],
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"John Doe\",\n  \"email\": \"john@example.com\",\n  \"password\": \"password123\"\n}"
            },
            "url": "{{baseUrl}}/auth/register"
          }
        },
        {
          "name": "Login",
          "event": [{
            "listen": "test",
            "script": {
              "exec": ["if (pm.response.code === 200) { pm.collectionVariables.set('token', pm.response.json().data.token); }"]
            }
          }],
          "request": {
            "method": "POST",
            "header": [{ "key": "Content-Type", "value": "application/json" }],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"john@example.com\",\n  \"password\": \"password123\"\n}"
            },
            "url": "{{baseUrl}}/auth/login"
          }
        },
        {
          "name": "Get Me",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/auth/me"
          }
        }
      ]
    },
    {
      "name": "Bookings",
      "item": [
        {
          "name": "Upload Single Document",
          "event": [{
            "listen": "test",
            "script": {
              "exec": ["if (pm.response.code === 201) { pm.collectionVariables.set('bookingId', pm.response.json().data.booking.id); }"]
            }
          }],
          "request": {
            "method": "POST",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "body": {
              "mode": "formdata",
              "formdata": [{ "key": "document", "type": "file", "src": "" }]
            },
            "url": "{{baseUrl}}/bookings/upload"
          }
        },
        {
          "name": "Upload Multiple Documents",
          "request": {
            "method": "POST",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "body": {
              "mode": "formdata",
              "formdata": [
                { "key": "documents", "type": "file", "src": "" },
                { "key": "documents", "type": "file", "src": "" }
              ]
            },
            "url": "{{baseUrl}}/bookings/upload-multiple"
          }
        },
        {
          "name": "Get All Bookings",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/bookings"
          }
        },
        {
          "name": "Get Booking by ID",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/bookings/{{bookingId}}"
          }
        },
        {
          "name": "Delete Booking",
          "request": {
            "method": "DELETE",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/bookings/{{bookingId}}"
          }
        }
      ]
    },
    {
      "name": "Itineraries",
      "item": [
        {
          "name": "Generate Itinerary",
          "event": [{
            "listen": "test",
            "script": {
              "exec": [
                "if (pm.response.code === 201) {",
                "  const d = pm.response.json().data.itinerary;",
                "  pm.collectionVariables.set('itineraryId', d.id);",
                "  pm.collectionVariables.set('shareToken', d.shareToken);",
                "}"
              ]
            }
          }],
          "request": {
            "method": "POST",
            "header": [
              { "key": "Authorization", "value": "Bearer {{token}}" },
              { "key": "Content-Type", "value": "application/json" }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"bookingIds\": [\"{{bookingId}}\"],\n  \"title\": \"Summer Trip to Paris\"\n}"
            },
            "url": "{{baseUrl}}/itineraries"
          }
        },
        {
          "name": "Get All Itineraries",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/itineraries"
          }
        },
        {
          "name": "Get Itinerary by ID",
          "request": {
            "method": "GET",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/itineraries/{{itineraryId}}"
          }
        },
        {
          "name": "Enable Sharing",
          "request": {
            "method": "PATCH",
            "header": [
              { "key": "Authorization", "value": "Bearer {{token}}" },
              { "key": "Content-Type", "value": "application/json" }
            ],
            "body": { "mode": "raw", "raw": "{\n  \"isPublic\": true\n}" },
            "url": "{{baseUrl}}/itineraries/{{itineraryId}}/share"
          }
        },
        {
          "name": "View Shared Itinerary (Public)",
          "request": {
            "method": "GET",
            "url": "{{baseUrl}}/itineraries/share/{{shareToken}}"
          }
        },
        {
          "name": "Disable Sharing",
          "request": {
            "method": "PATCH",
            "header": [
              { "key": "Authorization", "value": "Bearer {{token}}" },
              { "key": "Content-Type", "value": "application/json" }
            ],
            "body": { "mode": "raw", "raw": "{\n  \"isPublic\": false\n}" },
            "url": "{{baseUrl}}/itineraries/{{itineraryId}}/share"
          }
        },
        {
          "name": "Delete Itinerary",
          "request": {
            "method": "DELETE",
            "header": [{ "key": "Authorization", "value": "Bearer {{token}}" }],
            "url": "{{baseUrl}}/itineraries/{{itineraryId}}"
          }
        }
      ]
    }
  ]
}
```

---

## Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

Validation errors may include an `errors` array:

```json
{
  "success": false,
  "errors": [
    { "msg": "Valid email is required", "param": "email", "location": "body" }
  ]
}
```
