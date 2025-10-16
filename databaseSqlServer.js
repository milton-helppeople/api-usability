import sql from 'mssql';

export const connectDatabaseSql = async ({ host, user, password, database, timeout = 60000 }) => {
    try {
      // Verifica que todos los parámetros son válidos
      if (typeof host !== 'string' || !host) {
        throw new TypeError('El parámetro "host" es obligatorio y debe ser una cadena.');
      }
      if (typeof user !== 'string' || !user) {
        throw new TypeError('El parámetro "user" es obligatorio y debe ser una cadena.');
      }
      if (typeof password !== 'string' || !password) {
        throw new TypeError('El parámetro "password" es obligatorio y debe ser una cadena.');
      }
      if (typeof database !== 'string' || !database) {
        throw new TypeError('El parámetro "database" es obligatorio y debe ser una cadena.');
      }
  
      const pool = await sql.connect({
        user: user,
        password: password,
        server: host,
        database: database,
        options: {
          encrypt: true, // Usa 'true' si estás en Azure, de lo contrario puede ser 'false'
          trustServerCertificate: true, // Usa 'true' para confiar en el certificado del servidor
        },
        connectionTimeout: timeout,
      });
  
      console.log('Conexión a la base de datos SQL Server realizada de manera correcta.');
      return pool;
    } catch (error) {
      console.error('Error al conectarse a la base de datos SQL Server:', error);
      throw error;
    }
  };

export const generateMappingSql = async (pool) => {
  try {
    const request = pool.request();
    await request.query('SELECT 1'); // Consulta simple para validar la conexión
    console.log('Conexión y mapeo de base de datos exitosos.');
  } catch (error) {
    console.error('Error al generar el mapeo:', error);
    throw error;
  }
};
