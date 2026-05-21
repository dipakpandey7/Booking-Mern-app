# TripForge — AI Travel Itinerary Generator

A full-stack MERN application that lets users upload travel booking documents (flight tickets, hotel confirmations, etc.) and automatically generates AI-powered travel itineraries.

![Stack](https://img.shields.io/badge/Stack-MERN-green)
![Node](https://img.shields.io/badge/Node.js-18+-brightgreen)
![React](https://img.shields.io/badge/React-18-blue)

## Features

- **JWT Authentication** — Secure register/login with token-based auth
- **Document Upload** — Drag-and-drop PDF & image uploads (stored locally)
- **AI Data Extraction** — OpenAI-powered parsing of booking details
- **Itinerary Generation** — Day-by-day plans with activities, tips & packing lists
- **Itinerary History** — View and manage all past itineraries
- **Shareable Links** — Public share URLs for travel companions
- **Responsive UI** — Modern, mobile-friendly React interface

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS        |
| Backend  | Node.js, Express.js                 |
| Database | MongoDB, Mongoose                   |
| Auth     | JWT, bcryptjs                       |
| AI       | OpenAI GPT-4o-mini                  |
| Upload   | Multer (local storage)              |

## Project Structure

```
Booking-Mern-app/
├── backend/
│   ├── src/
│   │   ├── config/         # DB & env configuration
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, upload, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # AI & document processing
│   │   └── utils/          # Helpers
│   ├── tests/              # Jest + Supertest tests
│   ├── uploads/            # Local file storage
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios API client
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth context
│   │   └── pages/          # Route pages
│   └── .env
├── POSTMAN_COLLECTION.md   # API testing guide
└── README.md
```

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally or a MongoDB Atlas connection string
- **OpenAI API Key** (optional — fallback mode works without it)

## Setup

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd Booking-Mern-app

# Install all dependencies
npm run install:all
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/travel-itinerary
JWT_SECRET=your_super_secret_jwt_key
OPENAI_API_KEY=your_openai_api_key_here
CLIENT_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Start MongoDB

```bash
# macOS with Homebrew
brew services start mongodb-community

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

### 4. Run the Application

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/api/health

## API Testing

See [POSTMAN_COLLECTION.md](./POSTMAN_COLLECTION.md) for complete API documentation with cURL examples, test cases, and an import-ready Postman collection JSON.

## Running Tests

```bash
cd backend
npm test
```

Tests cover:
- Authentication (register, login, token validation)
- Booking upload & management
- Itinerary generation, sharing & deletion

## Usage Flow

1. **Register** an account at `/register`
2. **Upload** travel documents (PDF/images) at `/upload`
3. **Review** extracted booking data
4. **Generate** an AI-powered itinerary
5. **View** day-by-day plan with tips & packing list
6. **Share** via public link with travel companions

## Deployment Notes

- Set `NODE_ENV=production`
- Use a strong `JWT_SECRET`
- Configure `MONGODB_URI` for production database
- Set `CLIENT_URL` to your deployed frontend URL
- Build frontend: `cd frontend && npm run build`

## License

MIT
