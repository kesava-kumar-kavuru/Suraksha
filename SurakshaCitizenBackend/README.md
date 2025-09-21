# Suraksha Citizen Backend API

A production-ready REST API backend for the Suraksha Citizen Safety App, built with Node.js, Express, TypeScript, and PostgreSQL.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication with refresh tokens
  - Secure password hashing with bcrypt
  - Session management with automatic cleanup
  - Password reset functionality

- **User Management**
  - User registration and profile management
  - Preferences and settings
  - Location tracking and history
  - Account deactivation

- **Security**
  - Rate limiting
  - CORS protection
  - Helmet for security headers
  - SQL injection prevention
  - Input validation and sanitization

- **Database**
  - PostgreSQL with connection pooling
  - Database migrations and schema management
  - Automatic timestamp updates
  - Comprehensive indexing for performance

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

## 🛠️ Installation

### 1. Clone and Install Dependencies

```bash
cd SurakshaCitizenBackend
npm install
```

### 2. Database Setup

#### Production PostgreSQL Setup

1. **Create PostgreSQL Database**
   ```sql
   CREATE DATABASE suraksha_citizen_db;
   CREATE USER suraksha_user WITH PASSWORD 'your-secure-password';
   GRANT ALL PRIVILEGES ON DATABASE suraksha_citizen_db TO suraksha_user;
   ```

2. **Run Database Schema**
   ```bash
   psql -h your-host -U suraksha_user -d suraksha_citizen_db -f database/schema.sql
   ```

### 3. Environment Configuration

```bash
# Copy environment template
cp .env.production .env

# Edit with your production values
# Update database credentials, JWT secrets, SMTP settings
```

### 4. Build and Start

```bash
# Build TypeScript
npm run build

# Start production server
npm start

# For development
npm run dev
```

## 🔧 Environment Variables

### Required Production Variables

```env
# Database
DB_HOST=your-postgres-host.com
DB_PORT=5432
DB_NAME=suraksha_citizen_db
DB_USER=your-db-username
DB_PASSWORD=your-secure-password
DB_SSL=true

# JWT Security
JWT_SECRET=your-256-bit-secret-key
JWT_REFRESH_SECRET=your-refresh-token-secret

# Email (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 📊 Database Schema

The application uses the following main tables:

- **users** - Core user information with constraints
- **user_locations** - Location tracking with history
- **user_sessions** - JWT session management
- **password_reset_tokens** - Secure password reset
- **user_preferences** - User settings and preferences

## 🔗 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password with token
- `GET /api/v1/auth/verify` - Verify token

### User Management
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile
- `GET /api/v1/users/preferences` - Get user preferences
- `PUT /api/v1/users/preferences` - Update preferences
- `DELETE /api/v1/users/account` - Deactivate account
- `GET /api/v1/users/sessions` - Get user sessions

### Location Services
- `POST /api/v1/locations` - Update current location
- `GET /api/v1/locations/current` - Get current location
- `GET /api/v1/locations/history` - Get location history
- `DELETE /api/v1/locations/:id` - Delete specific location

## 🛡️ Security Features

### Authentication Security
- JWT tokens with configurable expiration
- Refresh token rotation
- Session management with automatic cleanup
- Secure password hashing (bcrypt with 12 rounds)

### API Security
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- Input validation and sanitization
- SQL injection prevention

### Database Security
- Connection pooling with SSL
- Prepared statements
- Data constraints and validation
- Automatic timestamp management

## 🚀 Production Deployment

### 1. Server Setup
- Use a production PostgreSQL service (AWS RDS, Google Cloud SQL, etc.)
- Deploy to cloud platform (AWS, Google Cloud, Azure, etc.)
- Set up SSL certificates
- Configure environment variables

### 2. Database Migration
```bash
# Run the schema on production database
psql -h production-host -U username -d database -f database/schema.sql
```

### 3. Environment Configuration
- Set strong JWT secrets (256-bit random strings)
- Configure SMTP for email functionality
- Set up database connection with SSL
- Configure CORS for your frontend domain

### 4. Monitoring
- Set up application monitoring
- Configure database performance monitoring
- Implement log aggregation
- Set up health check endpoints

## 📱 Frontend Integration

The API is designed to work with the Suraksha Citizen React Native app. Update your app's API configuration:

```typescript
// In your React Native app
const API_BASE_URL = 'https://your-api-domain.com/api/v1';

// Example login request
const loginUser = async (email: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  return response.json();
};
```

## 🔄 Database Maintenance

### Cleanup Function
The database includes an automatic cleanup function for expired sessions and tokens:

```sql
-- Run this periodically via cron job
SELECT cleanup_expired_data();
```

### Backup Strategy
- Set up regular database backups
- Test restore procedures
- Monitor database performance
- Implement data retention policies

## ⚡ Performance Optimization

- Database connection pooling (20 connections max)
- Comprehensive database indexing
- Response compression
- Request rate limiting
- Efficient query patterns

## 🛠️ Development

### Scripts
- `npm run dev` - Development server with hot reload
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm test` - Run tests

### Code Structure
```
src/
├── config/          # Database and app configuration
├── controllers/     # Request handlers
├── middleware/      # Express middleware
├── models/          # Data models and types
├── routes/          # API route definitions
├── services/        # Business logic
├── types/           # TypeScript type definitions
└── utils/           # Utility functions
```

## 📝 License

This project is licensed under the MIT License.