<div align="center">

# 🚀 SaaS Starter Kit

**Production-ready SaaS boilerplate built with Node.js, Express, MongoDB & React**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-black.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green.svg)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Stripe](https://img.shields.io/badge/Stripe-Integration-purple.svg)](https://stripe.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-orange.svg)](https://jwt.io/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/Chaplin69-hash/saas-starter-kit/pulls)

<br/>
<br/>

**[Features](#-features)** • **[Quick Start](#-quick-start)** • **[Architecture](#-architecture)** • **[API Docs](#-api-documentation)** • **[Deployment](#-deployment)**

</div>

---

## 📸 Screenshots

> *Replace these placeholders with actual screenshots of your application*

| Dashboard | Login | Pricing |
|-----------|-------|---------|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Login](docs/screenshots/login.png) | ![Pricing](docs/screenshots/pricing.png) |

---

## ✨ Features

### Authentication & Security
- 🔐 JWT-based authentication with refresh tokens
- 📧 Email verification & password reset flows
- 🛡️ Rate limiting & brute-force protection
- 🔒 Password hashing with bcrypt (configurable rounds)
- 🧹 XSS sanitization & security headers (Helmet)
- ✅ Request validation with express-validator

### Backend Architecture
- 🏗️ Clean MVC project structure
- 📝 Centralized error handling with custom error classes
- 🗄️ MongoDB with Mongoose ODM & schema validation
- 📊 Winston logging with file & console transports
- ⚡ Compression & performance middleware
- 🔄 RESTful API design with versioning

### Frontend (React)
- ⚛️ React 18 with functional components & hooks
- 🎨 Responsive dashboard template
- 🔐 Protected routes & auth context
- 📡 Axios API service with interceptors
- 🪝 Custom hooks for auth & data fetching
- 💅 CSS Modules / Styled Components ready

### Payments & Billing
- 💳 Stripe Checkout integration scaffold
- 📋 Subscription management (create, update, cancel)
- 🧾 Webhook handling for payment events
- 📊 Billing portal redirect

### Developer Experience
- 🔄 Hot reload for both client & server
- 🧪 Jest testing setup with Supertest
- 📏 ESLint configuration included
- 🐳 Docker-ready structure
- 📖 Comprehensive API documentation

---

## 🏗️ Architecture

```
saas-starter-kit/
├── server/                    # Express backend
│   ├── config/                # Database, Stripe, email config
│   ├── controllers/           # Route handlers
│   ├── middleware/             # Auth, error, rate-limit, validate
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API route definitions
│   ├── services/              # Business logic (email, Stripe)
│   ├── utils/                 # Helpers, logger, API features
│   └── index.js               # Server entry point
├── client/                    # React frontend
│   ├── public/
│   └── src/
│       ├── components/        # Reusable UI components
│       │   ├── auth/          # Login, Register, ForgotPassword
│       │   ├── dashboard/     # Dashboard widgets
│       │   ├── common/        # Buttons, Inputs, Modals
│       │   └── layout/        # Navbar, Sidebar, Footer
│       ├── pages/             # Page-level components
│       ├── services/          # API client (Axios)
│       ├── hooks/             # Custom React hooks
│       ├── context/           # React Context providers
│       └── utils/             # Frontend helpers
├── scripts/                   # DB seed & migration scripts
├── tests/                     # Test suites
├── docs/                      # Additional documentation
└── .github/                   # CI/CD workflows
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **MongoDB** >= 6.0 (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Stripe** account for payment integration
- **npm** or **yarn**

### 1. Clone & Install

```bash
git clone https://github.com/Chaplin69-hash/saas-starter-kit.git
cd saas-starter-kit

# Install all dependencies (server + client)
npm run install:all
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your actual values:
# - MongoDB connection string
# - JWT secrets (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
# - Stripe API keys
# - SMTP credentials
```

### 3. Run Development Server

```bash
# Start both server (port 5000) and client (port 3000)
npm run dev
```

### 4. Seed Demo Data (Optional)

```bash
npm run seed
# Creates demo user: demo@example.com / password123
```

---

## 📡 API Documentation

### Base URL
```
Development: http://localhost:5000/api/v1
Production:  https://yourdomain.com/api/v1
```

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login & get tokens | No |
| POST | `/auth/logout` | Invalidate session | Yes |
| POST | `/auth/refresh` | Refresh access token | No |
| POST | `/auth/forgot-password` | Send reset email | No |
| PUT | `/auth/reset-password/:token` | Reset password | No |
| GET | `/auth/me` | Get current user | Yes |
| PUT | `/auth/update-password` | Change password | Yes |

### Users

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/users/profile` | Get user profile | Yes |
| PUT | `/users/profile` | Update profile | Yes |
| DELETE | `/users/profile` | Delete account | Yes |

### Subscriptions (Stripe)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/subscriptions/plans` | List available plans | No |
| POST | `/subscriptions/create` | Create subscription | Yes |
| GET | `/subscriptions/current` | Get current subscription | Yes |
| POST | `/subscriptions/cancel` | Cancel subscription | Yes |
| POST | `/subscriptions/portal` | Get billing portal URL | Yes |
| POST | `/webhooks/stripe` | Stripe webhook handler | No |

### Example Requests

**Register:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"SecurePass123!"}'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6571a...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"SecurePass123!"}'
```

**Create Subscription:**
```bash
curl -X POST http://localhost:5000/api/v1/subscriptions/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"priceId":"price_xxx","paymentMethodId":"pm_xxx"}'
```

### Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "details": [
      { "field": "email", "message": "Invalid email address" }
    ]
  }
}
```

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run in watch mode
npm run test:watch
```

---

## 🚢 Deployment

### Docker

```bash
# Build and run with Docker Compose
docker-compose up -d --build
```

### Manual (Production)

```bash
# Build client
npm run build

# Start server (serves built React app)
NODE_ENV=production npm start
```

### Environment Variables for Production

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Yes | Set to `production` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Strong random string (64+ chars) |
| `JWT_REFRESH_SECRET` | Yes | Strong random string (64+ chars) |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret API key |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret |
| `SMTP_HOST` | Yes | Email server host |
| `SMTP_USER` | Yes | Email server username |
| `SMTP_PASS` | Yes | Email server password |

---

## 🛡️ Security Features

- **Helmet.js** — Sets various HTTP security headers
- **Rate Limiting** — Configurable per-route rate limits
- **XSS Protection** — Input sanitization middleware
- **CORS** — Configurable cross-origin resource sharing
- **JWT Rotation** — Refresh token rotation to prevent replay attacks
- **Password Hashing** — bcrypt with configurable salt rounds
- **Input Validation** — express-validator on all endpoints
- **MongoDB Sanitization** — Prevents NoSQL injection attacks

---

## 📋 Subscription Plans (Stripe)

The starter kit includes scaffold for three tiers:

| Plan | Price | Features |
|------|-------|----------|
| **Free** | $0/mo | Basic features, 100 API calls/day |
| **Pro** | $29/mo | All features, 10,000 API calls/day, priority support |
| **Enterprise** | $99/mo | Unlimited, custom integrations, dedicated support |

> Configure plans in your Stripe Dashboard and update `server/config/stripe.js`.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built by [Chaplin69-hash](https://github.com/Chaplin69-hash)**

⭐ Star this repo if you find it useful!

</div>
