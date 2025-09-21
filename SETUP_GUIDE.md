# Suraksha Citizen App - Backend Integration Setup

This guide will help you set up the complete PostgreSQL backend integration for the Suraksha Citizen Safety App.

## Prerequisites

1. **Node.js** (v18 or higher)
2. **PostgreSQL** (v13 or higher) - Production database
3. **Git** for version control
4. **Text editor** (VS Code recommended)

## Backend Setup

### 1. Install Dependencies

Navigate to the backend directory and install dependencies:

```bash
cd SurakshaCitizenBackend
npm install
```

### 2. Environment Configuration

Copy the environment template and configure your settings:

```bash
cp .env.example .env
```

Edit `.env` file with your production PostgreSQL credentials:

```env
# Environment Variables for Production
NODE_ENV=production
PORT=3000

# Database Configuration (Replace with your PostgreSQL details)
DB_HOST=your-postgres-host.amazonaws.com
DB_PORT=5432
DB_NAME=suraksha_citizen_db
DB_USER=your-db-username
DB_PASSWORD=your-secure-password
DB_SSL=true
DB_MAX_CONNECTIONS=20

# JWT Configuration (Generate secure keys)
JWT_SECRET=your-super-secure-jwt-secret-key-here-min-32-chars
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-token-secret-key-min-32-chars
JWT_REFRESH_EXPIRES_IN=7d

# Email Configuration (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@suraksha.com
FROM_NAME=Suraksha Citizen App

# Security Configuration
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# API Configuration
API_VERSION=v1
CORS_ORIGIN=*
```

### 3. Database Setup

#### Option A: Using Cloud PostgreSQL (Recommended for Production)

1. **AWS RDS PostgreSQL:**
   - Create a PostgreSQL instance on AWS RDS
   - Note the endpoint, username, and password
   - Ensure security groups allow connections from your server

2. **Google Cloud SQL:**
   - Create a PostgreSQL instance on Google Cloud SQL
   - Configure authorized networks
   - Get connection details

3. **Heroku Postgres:**
   - Add Heroku Postgres addon to your app
   - Use the DATABASE_URL connection string

#### Option B: Self-hosted PostgreSQL

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
CREATE DATABASE suraksha_citizen_db;
CREATE USER your_username WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE suraksha_citizen_db TO your_username;
\q
```

### 4. Initialize Database Schema

Connect to your PostgreSQL database and run the schema:

```bash
# Using psql
psql -h your-host -U your-username -d suraksha_citizen_db -f database/schema.sql

# Or using GUI tools like pgAdmin, DBeaver, etc.
```

### 5. Build and Run Backend

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

The API will be available at `http://localhost:3000`

### 6. API Endpoints

The backend provides the following endpoints:

- **Authentication:**
  - `POST /api/v1/auth/register` - User registration
  - `POST /api/v1/auth/login` - User login
  - `POST /api/v1/auth/logout` - User logout
  - `POST /api/v1/auth/refresh` - Refresh token
  - `POST /api/v1/auth/forgot-password` - Password reset request
  - `POST /api/v1/auth/reset-password` - Reset password

- **User Management:**
  - `GET /api/v1/users/profile` - Get user profile
  - `PUT /api/v1/users/profile` - Update user profile
  - `PUT /api/v1/users/preferences` - Update user preferences
  - `POST /api/v1/users/avatar` - Upload profile picture

- **Location Services:**
  - `POST /api/v1/locations/update` - Update user location
  - `GET /api/v1/locations/history` - Get location history

## Frontend Integration

### 1. Update API Configuration

Edit `src/services/apiConfig.ts` in your React Native app:

```typescript
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:3000' // Development
    : 'https://your-production-api.com', // Your production URL
  API_VERSION: 'v1',
  TIMEOUT: 10000,
};
```

### 2. Update App.tsx

Replace the existing App.tsx content with the AuthProvider wrapper:

```tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import MainApp from './src/components/MainApp'; // Create this component

const App: React.FC = () => {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <MainApp />
      </NavigationContainer>
    </AuthProvider>
  );
};

export default App;
```

### 3. Install Required Dependencies

Add axios for better HTTP handling (optional but recommended):

```bash
cd SurakshaCitizenApp
npm install axios
```

## Production Deployment

### Backend Deployment Options

#### 1. Heroku
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create suraksha-citizen-api

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key
# ... set other environment variables

# Deploy
git push heroku main
```

#### 2. AWS Elastic Beanstalk
1. Create application on AWS Elastic Beanstalk
2. Configure environment variables
3. Deploy using EB CLI or console

#### 3. DigitalOcean App Platform
1. Connect your GitHub repository
2. Configure environment variables
3. Deploy automatically

### Database Considerations

1. **Connection Pooling:** Already configured in the database connection
2. **SSL:** Enabled for production databases
3. **Backup:** Set up automated backups for your PostgreSQL instance
4. **Monitoring:** Use monitoring tools for database performance

## Security Best Practices

1. **Environment Variables:** Never commit `.env` files to version control
2. **JWT Secrets:** Use strong, random keys (minimum 32 characters)
3. **Password Hashing:** Uses bcrypt with 12 rounds by default
4. **Rate Limiting:** Configured to prevent brute force attacks
5. **CORS:** Configure appropriate origins for production
6. **HTTPS:** Always use HTTPS in production

## Testing the Integration

### 1. Test Registration
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Test User",
    "phone": "1234567890"
  }'
```

### 2. Test Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed:**
   - Check PostgreSQL credentials
   - Verify database is running
   - Check firewall/security groups

2. **JWT Token Errors:**
   - Ensure JWT_SECRET is set
   - Check token expiration settings

3. **CORS Issues:**
   - Configure CORS_ORIGIN properly
   - Check frontend API URL

4. **Rate Limiting:**
   - Adjust rate limits if needed
   - Check IP address configuration

### Database Maintenance

Run the cleanup function periodically to remove expired sessions:

```sql
SELECT cleanup_expired_data();
```

Set up a cron job or scheduled task to run this function daily.

## Next Steps

1. Set up monitoring and logging
2. Configure automated backups
3. Implement push notifications
4. Add error tracking (Sentry, Bugsnag)
5. Set up CI/CD pipeline
6. Configure SSL certificates
7. Add API documentation (Swagger/OpenAPI)

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review error logs
3. Check database connectivity
4. Verify environment variables

This setup provides a production-ready backend with secure authentication, user management, and location services for the Suraksha Citizen Safety App.