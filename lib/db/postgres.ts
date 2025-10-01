import { Pool, PoolClient } from 'pg';
import bcrypt from 'bcryptjs';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  bio?: string;
  avatar?: string;
  role: 'admin' | 'author' | 'reader';
  created_at: Date;
  updated_at: Date;
}

export interface Session {
  id: number;
  user_id: number;
  token: string;
  expires_at: Date;
  created_at: Date;
}

class PostgresDB {
  private pool: Pool;
  private initialized: boolean = false;

  constructor() {
    this.pool = new Pool({
      user: process.env.POSTGRES_USER || 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      database: 'postgres', // Connect to default postgres database first
      password: process.env.POSTGRES_PASSWORD || 'herimorn',
      port: parseInt(process.env.POSTGRES_PORT || '5432'),
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000, // Increased from 2000 to 10000
    });

    this.initializeDatabase();
  }

  private async waitForInitialization(): Promise<void> {
    const maxAttempts = 15; // Reduced from 60 to 15 seconds
    let attempts = 0;

    while (!this.initialized && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }

    if (!this.initialized) {
      throw new Error('PostgreSQL initialization timeout');
    }
  }

  private async initializeDatabase() {
    const client = await this.pool.connect();

    try {
      const dbName = process.env.POSTGRES_DB || 'blogplatform';

      // Check if database exists
      const dbExists = await client.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [dbName]
      );

      // Create database if it doesn't exist
      if (dbExists.rows.length === 0) {
        console.log(`📝 Creating database: ${dbName}`);
        await client.query(`CREATE DATABASE ${dbName}`);
        console.log(`✅ Database ${dbName} created successfully`);
      }

      // Close the connection to postgres database
      client.release();

      // Create new pool connection to the target database
      const newPool = new Pool({
        user: process.env.POSTGRES_USER || 'postgres',
        host: process.env.POSTGRES_HOST || 'localhost',
        database: dbName,
        password: process.env.POSTGRES_PASSWORD || 'herimorn',
        port: parseInt(process.env.POSTGRES_PORT || '5432'),
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000, // Increased from 2000 to 10000
      });

      // Replace the pool
      this.pool = newPool;

      // Now initialize tables with the new pool
      await this.initializeTables();

      // Mark as initialized
      this.initialized = true;
      console.log('✅ PostgreSQL fully initialized and ready');

    } catch (error) {
      console.error('❌ Database initialization error:', error);
      client.release();
      this.initialized = true; // Set to true to prevent infinite waiting
      throw error;
    }
  }

  private async initializeTables() {
    const client = await this.pool.connect();
    
    try {
      // Create users table
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          bio TEXT,
          avatar VARCHAR(255),
          role VARCHAR(20) DEFAULT 'reader' CHECK (role IN ('admin', 'author', 'reader')),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create sessions table
      await client.query(`
        CREATE TABLE IF NOT EXISTS sessions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token VARCHAR(255) UNIQUE NOT NULL,
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create newsletter subscriptions table
      await client.query(`
        CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          is_active BOOLEAN DEFAULT true,
          unsubscribed_at TIMESTAMP WITH TIME ZONE
        );
      `);

      // Create indexes
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
        CREATE INDEX IF NOT EXISTS idx_newsletter_email ON newsletter_subscriptions(email);
        CREATE INDEX IF NOT EXISTS idx_newsletter_active ON newsletter_subscriptions(is_active);
      `);

      // Create demo admin user if doesn't exist
      const adminExists = await client.query('SELECT id FROM users WHERE email = $1', ['admin@blogplatform.com']);
      
      if (adminExists.rows.length === 0) {
        const hashedPassword = await bcrypt.hash('admin123', 12);
        await client.query(`
          INSERT INTO users (email, password_hash, name, bio, role) VALUES 
          ($1, $2, $3, $4, $5)
        `, ['admin@blogplatform.com', hashedPassword, 'Admin User', 'Platform administrator', 'admin']);

        const authorPassword = await bcrypt.hash('author123', 12);
        await client.query(`
          INSERT INTO users (email, password_hash, name, bio, role) VALUES
          ($1, $2, $3, $4, $5)
        `, ['author@blogplatform.com', authorPassword, 'Jane Smith', 'Tech writer and developer', 'author']);

        const readerPassword = await bcrypt.hash('reader123', 12);
        await client.query(`
          INSERT INTO users (email, password_hash, name, bio, role) VALUES
          ($1, $2, $3, $4, $5)
        `, ['reader@blogplatform.com', readerPassword, 'John Reader', 'Regular blog reader', 'reader']);
      }

      console.log('✅ PostgreSQL tables initialized successfully');
    } catch (error) {
      console.error('❌ PostgreSQL initialization error:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async findUserByEmail(email: string): Promise<User | null> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async findUserById(id: number): Promise<User | null> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT * FROM users WHERE id = $1', [id]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async createUser(userData: {
    email: string;
    password: string;
    name: string;
    bio?: string;
    role?: 'admin' | 'author' | 'reader';
  }): Promise<User> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      const result = await client.query(`
        INSERT INTO users (email, password_hash, name, bio, role)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [
        userData.email,
        hashedPassword,
        userData.name,
        userData.bio || null,
        userData.role || 'reader'
      ]);

      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async updateUser(id: number, updates: Partial<Omit<User, 'id' | 'created_at'>>): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      const setClause = Object.keys(updates)
        .map((key, index) => `${key} = $${index + 2}`)
        .join(', ');
      
      const values = [id, ...Object.values(updates), new Date()];
      
      const result = await client.query(`
        UPDATE users 
        SET ${setClause}, updated_at = $${values.length}
        WHERE id = $1 
        RETURNING *
      `, values);
      
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async validatePassword(email: string, password: string): Promise<User | null> {
    const user = await this.findUserByEmail(email);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password_hash);
    return isValid ? user : null;
  }

  async createSession(userId: number): Promise<Session> {
    const client = await this.pool.connect();
    try {
      const token = this.generateToken();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      const result = await client.query(`
        INSERT INTO sessions (user_id, token, expires_at)
        VALUES ($1, $2, $3)
        RETURNING *
      `, [userId, token, expiresAt]);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async findSessionByToken(token: string): Promise<(Session & { user: User }) | null> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        SELECT s.*, u.*
        FROM sessions s
        JOIN users u ON s.user_id = u.id
        WHERE s.token = $1 AND s.expires_at > NOW()
      `, [token]);

      if (result.rows.length === 0) return null;

      const row = result.rows[0];
      return {
        id: row.id,
        user_id: row.user_id,
        token: row.token,
        expires_at: row.expires_at,
        created_at: row.created_at,
        user: {
          id: row.user_id,
          email: row.email,
          password_hash: row.password_hash,
          name: row.name,
          bio: row.bio,
          avatar: row.avatar,
          role: row.role,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }
      };
    } finally {
      client.release();
    }
  }

  async deleteSession(token: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('DELETE FROM sessions WHERE token = $1', [token]);
      return (result.rowCount || 0) > 0;
    } finally {
      client.release();
    }
  }

  async getAllUsers(): Promise<User[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT * FROM users ORDER BY created_at DESC');
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getUserById(id: number): Promise<User | null> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT * FROM users WHERE id = $1', [id]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  private generateToken(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async subscribeToNewsletter(email: string): Promise<{ id: number; email: string; subscribed_at: Date }> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        INSERT INTO newsletter_subscriptions (email, subscribed_at, is_active)
        VALUES ($1, NOW(), true)
        RETURNING id, email, subscribed_at
      `, [email]);

      if (result.rows.length === 0) {
        throw new Error('Failed to create subscription');
      }

      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async checkExistingSubscription(email: string): Promise<boolean> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT id FROM newsletter_subscriptions WHERE email = $1 AND is_active = true',
        [email]
      );
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  async getNewsletterSubscribers(): Promise<{ id: number; email: string; subscribed_at: Date; is_active: boolean; unsubscribed_at?: Date }[]> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT id, email, subscribed_at, is_active, unsubscribed_at FROM newsletter_subscriptions ORDER BY subscribed_at DESC'
      );
      return result.rows;
    } finally {
      client.release();
    }
  }

  async unsubscribeFromNewsletter(email: string): Promise<boolean> {
    await this.waitForInitialization();
    const client = await this.pool.connect();
    try {
      const result = await client.query(`
        UPDATE newsletter_subscriptions
        SET is_active = false, unsubscribed_at = NOW()
        WHERE email = $1 AND is_active = true
        RETURNING id
      `, [email]);

      return (result.rowCount || 0) > 0;
    } finally {
      client.release();
    }
  }

  async close() {
    await this.pool.end();
  }
}

export const postgresDB = new PostgresDB();