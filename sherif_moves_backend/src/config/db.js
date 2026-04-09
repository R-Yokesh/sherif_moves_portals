import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONN_LIMIT || 10),
  queueLimit: Number(process.env.DB_QUEUE_LIMIT || 0),
  timezone: 'Z'
};

const pool = mysql.createPool(dbConfig);

export const DBConnection = () => {
  return new Promise((resolve, reject) => {
    pool.getConnection((err, conn) => {
      if (err) {
        console.error('❌ MySQL connection failed:', err.message);
        return reject(err);
      }

      console.log(`✅ MySQL connected (${isProduction ? 'production' : 'development'})`);
      conn.release();
      resolve();
    });
  });
};

export default pool.promise();