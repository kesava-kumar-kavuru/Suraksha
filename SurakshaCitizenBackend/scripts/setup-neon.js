#!/usr/bin/env node

/**
 * Neon Database Setup Script (ESM)
 * This script helps set up the database schema on Neon
 */

import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const { Pool } = pg;

// __dirname workaround for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function setupNeonDatabase() {
    console.log('🔧 Setting up Neon Database...');
    
    const connectionString = process.env.DATABASE_URL;
    
    if (!connectionString) {
        console.error('❌ DATABASE_URL environment variable is required');
        console.error('Get your connection string from: https://console.neon.tech/');
        process.exit(1);
    }

    const pool = new Pool({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        // Test connection
        console.log('📡 Testing database connection...');
        const client = await pool.connect();
        const result = await client.query('SELECT NOW() as current_time, version() as db_version');
        console.log('✅ Connected to Neon database');
        console.log(`📅 Current time: ${result.rows[0].current_time}`);
        console.log(`🗃️  Database version: ${result.rows[0].db_version.split(' ').slice(0, 2).join(' ')}`);
        client.release();

        // Read and execute schema
        console.log('📋 Creating database schema...');
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        
        if (!fs.existsSync(schemaPath)) {
            console.error('❌ Schema file not found at:', schemaPath);
            process.exit(1);
        }

        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Split schema into individual statements
        const statements = schema
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

        const client2 = await pool.connect();
        
        for (const statement of statements) {
            try {
                if (statement.trim()) {
                    await client2.query(statement);
                    console.log(`✅ Executed: ${statement.split('\n')[0].substring(0, 50)}...`);
                }
            } catch (error) {
                // Some statements might fail if already exists, that's okay
                if (error.message.includes('already exists')) {
                    console.log(`⚠️  Skipped (already exists): ${statement.split('\n')[0].substring(0, 50)}...`);
                } else {
                    console.error(`❌ Failed to execute: ${statement.split('\n')[0].substring(0, 50)}...`);
                    console.error(`Error: ${error.message}`);
                }
            }
        }
        
        client2.release();

        // Verify tables were created
        console.log('🔍 Verifying table creation...');
        const client3 = await pool.connect();
        const tablesResult = await client3.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);
        
        console.log('📊 Created tables:');
        tablesResult.rows.forEach(row => {
            console.log(`  - ${row.table_name}`);
        });
        
        client3.release();

        console.log('🎉 Neon database setup completed successfully!');
        console.log('🚀 Your backend is ready to use with Neon');

    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        if (error.message.includes('password authentication failed')) {
            console.error('💡 Check your DATABASE_URL credentials');
        } else if (error.message.includes('does not exist')) {
            console.error('💡 Make sure your Neon database is created');
        }
        process.exit(1);
    } finally {
        await pool.end();
    }
}

// Run the setup if called directly
if (import.meta.url === process.argv[1] || import.meta.url === `file://${process.argv[1]}`) {
    setupNeonDatabase();
}