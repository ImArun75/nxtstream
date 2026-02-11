const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const connectionString = process.env.DATABASE_URL;

const pool = new Pool(
  connectionString
    ? {
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
    }
    : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT) || 5432,
    }
);

const initializeDb = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        avatar_url TEXT DEFAULT '',
        theme TEXT DEFAULT 'dark',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS watch_history (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        video_id VARCHAR(100) NOT NULL,
        video_data JSONB NOT NULL,
        watched_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, video_id)
      );
    `);
    // Ensure unique index for ON CONFLICT
    await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_watch_history_user_video ON watch_history(user_id, video_id);`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS saved_videos (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        video_id VARCHAR(100) NOT NULL,
        video_data JSONB NOT NULL,
        saved_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, video_id)
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS reactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        video_id VARCHAR(100) NOT NULL,
        type VARCHAR(20) CHECK (type IN ('LIKE', 'DISLIKE')),
        UNIQUE(user_id, video_id)
      );
    `);

    console.log('Database tables initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error.message);
  } finally {
    client.release();
  }
};

module.exports = { pool, initializeDb };
