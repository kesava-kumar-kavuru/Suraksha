import { Pool, PoolClient } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

interface DatabaseConfig {
  connectionString?: string;
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  ssl: boolean | object;
  max: number;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
}

class Database {
  private pool: Pool;
  private config: DatabaseConfig;

  constructor() {
    // Neon provides a connection string that includes all connection details
    const connectionString = process.env.DATABASE_URL;
    
    if (connectionString) {
      // Use Neon connection string (recommended)
      this.config = {
        connectionString,
        ssl: { rejectUnauthorized: false }, // Neon requires SSL
        max: parseInt(process.env.DB_MAX_CONNECTIONS || '10'), // Lower for serverless
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 60000,
      };
    } else {
      // Fallback to individual connection parameters
      this.config = {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        database: process.env.DB_NAME || 'suraksha_citizen_db',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
        max: parseInt(process.env.DB_MAX_CONNECTIONS || '10'),
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 60000,
      };
    }

    this.pool = new Pool(this.config);

    // Handle pool errors
    this.pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
      process.exit(-1);
    });
  }

  async connect(): Promise<void> {
    try {
      const client = await this.pool.connect();
      console.log('Database connected successfully');
      
      // Test the connection
      const result = await client.query('SELECT NOW() as current_time');
      console.log('Database time:', result.rows[0].current_time);
      
      client.release();
    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }

  async query(text: string, params?: any[]): Promise<any> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Transaction error:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.pool.end();
      console.log('Database connection pool closed');
    } catch (error) {
      console.error('Error closing database connection:', error);
    }
  }

  getPool(): Pool {
    return this.pool;
  }
}

// Create singleton instance
const database = new Database();

// Export functions
export const connectDatabase = () => database.connect();
export const query = (text: string, params?: any[]) => database.query(text, params);
export const transaction = <T>(callback: (client: PoolClient) => Promise<T>) => 
  database.transaction(callback);
export const disconnectDatabase = () => database.disconnect();
export const getPool = () => database.getPool();

export default database;