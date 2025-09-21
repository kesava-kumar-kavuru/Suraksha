#!/usr/bin/env node

/**
 * Quick Start Script for Neon Setup
 * Automates the entire setup process
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function quickStart() {
  console.log('🚀 Suraksha Citizen API - Neon Quick Start\n');
  
  try {
    // Check if .env exists
    const envPath = path.join(__dirname, '..', '.env');
    if (!fs.existsSync(envPath)) {
      console.log('📋 Creating .env file from template...');
      const envExamplePath = path.join(__dirname, '..', '.env.example');
      fs.copyFileSync(envExamplePath, envPath);
      console.log('✅ .env file created');
      console.log('⚠️  Please edit .env file with your Neon DATABASE_URL');
      console.log('   Get it from: https://console.neon.tech/\n');
    }
    
    // Check configuration
    console.log('🔍 Checking configuration...');
    require('./check-config.js');
    
    // Install dependencies if needed
    const nodeModulesExists = fs.existsSync(path.join(__dirname, '..', 'node_modules'));
    if (!nodeModulesExists) {
      console.log('\n📦 Installing dependencies...');
      execSync('npm install', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
      console.log('✅ Dependencies installed');
    }
    
    // Setup database
    console.log('\n🗄️  Setting up Neon database...');
    require('./setup-neon.js');
    
    console.log('\n🎉 Quick start completed!');
    console.log('🏃‍♂️ Run "npm run dev" to start your server');
    
  } catch (error) {
    console.error('\n❌ Quick start failed:', error.message);
    console.log('\n💡 Manual setup steps:');
    console.log('1. Copy .env.example to .env');
    console.log('2. Add your Neon DATABASE_URL to .env');
    console.log('3. Run: npm install');
    console.log('4. Run: npm run db:setup-neon');
    console.log('5. Run: npm run dev');
    process.exit(1);
  }
}

if (require.main === module) {
  quickStart();
}

module.exports = { quickStart };