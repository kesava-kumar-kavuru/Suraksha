#!/usr/bin/env node

/**
 * Neon Configuration Checker
 * Validates your Neon setup and configuration
 */

require('dotenv').config();

function checkNeonConfiguration() {
  console.log('🔍 Checking Neon Configuration...\n');
  
  let hasErrors = false;
  const warnings = [];
  
  // Check DATABASE_URL
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL is not set');
    console.error('   Get it from: https://console.neon.tech/');
    hasErrors = true;
  } else if (databaseUrl.includes('neon.tech')) {
    console.log('✅ DATABASE_URL is set and appears to be a Neon connection string');
    
    // Parse and validate connection string
    try {
      const url = new URL(databaseUrl);
      console.log(`   Host: ${url.hostname}`);
      console.log(`   Database: ${url.pathname.replace('/', '')}`);
      console.log(`   SSL: ${url.searchParams.get('sslmode') || 'default'}`);
      
      if (!url.searchParams.get('sslmode')) {
        warnings.push('Consider adding ?sslmode=require to your DATABASE_URL for better security');
      }
    } catch (error) {
      console.error('❌ DATABASE_URL format appears invalid');
      hasErrors = true;
    }
  } else {
    warnings.push('DATABASE_URL does not appear to be a Neon connection string');
  }
  
  // Check JWT secrets
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('❌ JWT_SECRET is not set');
    hasErrors = true;
  } else if (jwtSecret.length < 32) {
    console.error('❌ JWT_SECRET is too short (minimum 32 characters recommended)');
    hasErrors = true;
  } else {
    console.log('✅ JWT_SECRET is properly configured');
  }
  
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!jwtRefreshSecret) {
    console.error('❌ JWT_REFRESH_SECRET is not set');
    hasErrors = true;
  } else if (jwtRefreshSecret.length < 32) {
    console.error('❌ JWT_REFRESH_SECRET is too short (minimum 32 characters recommended)');
    hasErrors = true;
  } else {
    console.log('✅ JWT_REFRESH_SECRET is properly configured');
  }
  
  // Check environment
  const nodeEnv = process.env.NODE_ENV;
  console.log(`📦 NODE_ENV: ${nodeEnv || 'not set (will default to development)'}`);
  
  // Check port
  const port = process.env.PORT;
  console.log(`🚪 PORT: ${port || '3000 (default)'}`);
  
  // Check Neon-specific settings
  const useNeonServerless = process.env.USE_NEON_SERVERLESS;
  console.log(`⚡ USE_NEON_SERVERLESS: ${useNeonServerless || 'false (default)'}`);
  
  const maxConnections = process.env.DB_MAX_CONNECTIONS;
  console.log(`🔗 DB_MAX_CONNECTIONS: ${maxConnections || '10 (default)'}`);
  
  // Check email configuration (optional for password reset)
  const smtpHost = process.env.SMTP_HOST;
  if (smtpHost) {
    console.log('✅ Email configuration detected (password reset will work)');
  } else {
    warnings.push('SMTP configuration not set - password reset emails will not work');
  }
  
  // Check security settings
  const corsOrigin = process.env.CORS_ORIGIN;
  if (corsOrigin === '*' && nodeEnv === 'production') {
    warnings.push('CORS_ORIGIN is set to * in production - consider restricting to your frontend domain');
  }
  
  // Display warnings
  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    warnings.forEach(warning => {
      console.log(`   - ${warning}`);
    });
  }
  
  // Summary
  console.log('\n📋 Configuration Summary:');
  if (hasErrors) {
    console.log('❌ Configuration has errors that must be fixed');
    console.log('💡 Please update your .env file and try again');
    process.exit(1);
  } else if (warnings.length > 0) {
    console.log('⚠️  Configuration is valid but has warnings');
    console.log('💡 Consider addressing the warnings above');
  } else {
    console.log('✅ Configuration looks good!');
    console.log('🚀 Ready to run your Suraksha Citizen API with Neon');
  }
}

// Generate secure keys helper
function generateSecureKeys() {
  const crypto = require('crypto');
  
  console.log('🔐 Generated Secure Keys for .env file:\n');
  console.log('# Add these to your .env file:');
  console.log(`JWT_SECRET=${crypto.randomBytes(32).toString('hex')}`);
  console.log(`JWT_REFRESH_SECRET=${crypto.randomBytes(32).toString('hex')}`);
  console.log('\n💡 Copy these keys to your .env file');
}

// Main execution
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'generate-keys') {
    generateSecureKeys();
  } else {
    checkNeonConfiguration();
  }
}

module.exports = { checkNeonConfiguration, generateSecureKeys };