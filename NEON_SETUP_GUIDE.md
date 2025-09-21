# Suraksha Citizen App - Neon Serverless PostgreSQL Setup Guide

This guide will help you set up your Suraksha Citizen Safety App with **Neon Serverless PostgreSQL** - a modern, serverless PostgreSQL database that's perfect for production applications.

## Why Neon?

- ✅ **Serverless**: Automatic scaling and hibernation
- ✅ **Production Ready**: High availability and durability
- ✅ **Cost Effective**: Pay only for what you use
- ✅ **Instant Setup**: Database ready in seconds
- ✅ **Branching**: Git-like workflow for databases
- ✅ **Modern**: Built for cloud-native applications

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Git** for version control
3. **Neon Account** (free tier available)

## Step 1: Create Neon Database

### 1.1 Sign up for Neon

1. Go to [https://console.neon.tech/](https://console.neon.tech/)
2. Sign up with GitHub, Google, or email
3. Verify your email if required

### 1.2 Create Your Database

1. Click **"Create a project"**
2. Choose your project settings:
   - **Project name**: `suraksha-citizen-db`
   - **Database name**: `suraksha_citizen_db` (or keep default `neondb`)
   - **Region**: Choose closest to your users (e.g., `US East (Ohio)`, `Europe (Frankfurt)`)
3. Click **"Create project"**

### 1.3 Get Connection String

1. After project creation, you'll see the **Connection Details**
2. Copy the **Connection string** (it looks like):
   ```
   postgresql://username:password@ep-example-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. Save this securely - you'll need it for your backend

## Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd SurakshaCitizenBackend
npm install
```

This will install all dependencies including the Neon serverless adapter.

### 2.2 Configure Environment Variables

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your Neon details:

```env
# Environment
NODE_ENV=production
PORT=3000

# Neon Database Configuration
DATABASE_URL=postgresql://username:password@ep-example-123456.us-east-2.aws.neon.tech/neondb?sslmode=require

# Database Settings
DB_MAX_CONNECTIONS=10
USE_NEON_SERVERLESS=false

# JWT Configuration (Generate secure keys!)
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

### 2.3 Setup Database Schema

Run the automated setup script:

```bash
npm run db:setup-neon
```

This script will:
- Test your Neon connection
- Create all required tables
- Set up indexes and constraints
- Verify the setup

You should see output like:
```
🔧 Setting up Neon Database...
📡 Testing database connection...
✅ Connected to Neon database
📅 Current time: 2025-09-20T10:30:00.000Z
🗃️  Database version: PostgreSQL 15.3
📋 Creating database schema...
✅ Executed: CREATE EXTENSION IF NOT EXISTS "uuid-ossp"...
✅ Executed: CREATE TABLE users (...
📊 Created tables:
  - password_reset_tokens
  - user_locations
  - user_preferences
  - user_sessions
  - users
🎉 Neon database setup completed successfully!
```

### 2.4 Start Backend Server

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

Your API will be available at `http://localhost:3000`

## Step 3: Frontend Configuration

### 3.1 Update API Configuration

Edit `SurakshaCitizenApp/src/services/apiConfig.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:3000' // Development - your local backend
    : 'https://your-production-api.com', // Production - your deployed backend URL
  API_VERSION: 'v1',
  TIMEOUT: 10000,
};
```

### 3.2 Test the Connection

Run your React Native app:

```bash
cd SurakshaCitizenApp
npm start
```

Try registering a new user or logging in to test the database connection.

## Step 4: Production Deployment

### 4.1 Backend Deployment Options

#### Option A: Vercel (Recommended for Serverless)

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Create `vercel.json` in your backend root:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "dist/server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "dist/server.js"
       }
     ],
     "env": {
       "NODE_ENV": "production"
     }
   }
   ```

3. Deploy:
   ```bash
   npm run build
   vercel --prod
   ```

4. Set environment variables in Vercel dashboard

#### Option B: Railway

1. Connect your GitHub repository
2. Add environment variables
3. Deploy automatically

#### Option C: Render

1. Connect your GitHub repository  
2. Configure build command: `npm run build`
3. Configure start command: `npm start`
4. Add environment variables

#### Option D: Heroku

```bash
# Install Heroku CLI and login
heroku create suraksha-citizen-api

# Set environment variables
heroku config:set DATABASE_URL=your-neon-connection-string
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key
# ... set other variables

# Deploy
git push heroku main
```

### 4.2 Update Frontend for Production

After deploying your backend, update the frontend API configuration:

```typescript
// In apiConfig.ts
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:3000'
    : 'https://your-deployed-backend.vercel.app', // Your actual deployment URL
  API_VERSION: 'v1',
  TIMEOUT: 10000,
};
```

## Step 5: Neon Features & Optimization

### 5.1 Database Branching (Optional)

Neon supports Git-like branching for databases:

1. Create a development branch:
   ```bash
   # In Neon console, create branch: development
   ```

2. Use different connection strings for dev/prod:
   ```env
   # Development
   DATABASE_URL=postgresql://user:pass@ep-dev-123.neon.tech/neondb

   # Production  
   DATABASE_URL=postgresql://user:pass@ep-prod-456.neon.tech/neondb
   ```

### 5.2 Connection Optimization

For serverless environments (Vercel, Netlify), enable Neon Serverless mode:

```env
USE_NEON_SERVERLESS=true
```

This uses Neon's HTTP-based SQL interface, perfect for edge functions.

### 5.3 Monitoring & Analytics

1. **Neon Console**: Monitor queries, connections, and performance
2. **Set up alerts**: Get notified of issues
3. **Query performance**: Use EXPLAIN ANALYZE for slow queries

## Step 6: Testing Your Setup

### 6.1 Test API Endpoints

```bash
# Test health check
curl https://your-api.com/health

# Test registration
curl -X POST https://your-api.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Test User",
    "phone": "1234567890"
  }'

# Test login
curl -X POST https://your-api.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 6.2 Test React Native App

1. Update API URL in your app
2. Test registration flow
3. Test login flow
4. Test profile updates
5. Test location services

## Troubleshooting

### Common Issues

1. **Connection Failed**
   - Verify DATABASE_URL is correct
   - Check Neon dashboard for database status
   - Ensure SSL is enabled

2. **Schema Creation Failed**
   - Check your database permissions
   - Verify connection string
   - Run setup script again: `npm run db:setup-neon`

3. **JWT Token Errors**
   - Ensure JWT_SECRET is set and secure (32+ characters)
   - Check token expiration settings

4. **CORS Issues**
   - Update CORS_ORIGIN in production
   - Check frontend API URL configuration

### Neon-Specific Tips

1. **Hibernation**: Neon databases hibernate after inactivity (good for cost!)
2. **Cold Starts**: First query after hibernation may be slower
3. **Connection Limits**: Neon has connection limits based on plan
4. **Regions**: Choose region close to your users for better performance

## Security Checklist

- ✅ Strong JWT secrets (32+ characters)
- ✅ HTTPS enabled in production
- ✅ CORS properly configured
- ✅ Rate limiting enabled
- ✅ Environment variables secured
- ✅ Database credentials protected
- ✅ SSL connections to database

## Next Steps

1. **Set up monitoring** with tools like Sentry or LogRocket
2. **Configure automated backups** (Neon handles this automatically)
3. **Set up CI/CD pipeline** for automated deployments
4. **Add API documentation** with Swagger/OpenAPI
5. **Implement caching** with Redis if needed
6. **Set up error tracking** and performance monitoring

## Cost Optimization

Neon's serverless nature makes it very cost-effective:

- **Free tier**: 0.5 GB storage, 100 hours compute/month
- **Hibernation**: Database sleeps when not in use
- **Branching**: Use branches for development/testing
- **Monitoring**: Track usage in Neon console

## Support Resources

- **Neon Documentation**: [https://neon.tech/docs](https://neon.tech/docs)
- **Neon Community**: Discord and GitHub discussions
- **Neon Status**: [https://status.neon.tech/](https://status.neon.tech/)

Your Suraksha Citizen App is now powered by Neon Serverless PostgreSQL! 🚀