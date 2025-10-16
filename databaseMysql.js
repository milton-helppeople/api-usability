import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const connectDatabase = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectTimeout: 60000,
    });
    console.log('Conexion a la Base de datos realizada de manea correcta.');
    return connection;
  } catch (error) {
    console.error('Error al conectarse a la base de datos:', error);
    throw error;
  }
};

export const generateMapping = async (connection) => {
  try {
    await connection.execute('SELECT 1'); // Simple query to validate the connection
    console.log('Database connection and mapping successful.');
  } catch (error) {
    console.error('Error generating mapping:', error);
    throw error;
  }
};
