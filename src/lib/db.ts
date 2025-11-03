import oracledb from 'oracledb';

// Oracle DB connection configuration
const dbConfig = {
  user: process.env.ORACLE_USER || 'backup_app',
  password: process.env.ORACLE_PASSWORD || 'faheem123',
  connectString: process.env.ORACLE_CONNECT_STRING || 'localhost:1521/XEPDB1',
};

// Initialize connection pool
let pool: oracledb.Pool | null = null;

export async function initializePool() {
  if (!pool) {
    try {
      pool = await oracledb.createPool({
        ...dbConfig,
        poolMin: 2,
        poolMax: 10,
        poolIncrement: 1,
        connectTimeout: 10, // 10 seconds timeout
      });
      console.log('Oracle connection pool created successfully');
      console.log(`Connected to: ${dbConfig.connectString}`);
    } catch (err: any) {
      console.error('Error creating connection pool:', err);
      console.error('Connection details:', {
        user: dbConfig.user,
        connectString: dbConfig.connectString,
      });
      
      // Provide more helpful error messages
      if (err.message.includes('ECONNREFUSED')) {
        throw new Error(
          'Cannot connect to Oracle Database. Please ensure:\n' +
          '1. Oracle Database is installed and running\n' +
          '2. The database is listening on ' + dbConfig.connectString + '\n' +
          '3. The service name (XEPDB1) is correct\n' +
          '4. Firewall/network settings allow the connection'
        );
      } else if (err.message.includes('ORA-01017')) {
        throw new Error('Invalid username or password for Oracle Database');
      } else if (err.message.includes('ORA-12154')) {
        throw new Error('Oracle service name not found. Check ORACLE_CONNECT_STRING');
      }
      
      throw err;
    }
  }
  return pool;
}

export async function getConnection() {
  if (!pool) {
    await initializePool();
  }
  return pool!.getConnection();
}

export async function closePool() {
  if (pool) {
    try {
      await pool.close(10);
      pool = null;
      console.log('Oracle connection pool closed');
    } catch (err) {
      console.error('Error closing connection pool:', err);
      throw err;
    }
  }
}

// Helper function to execute queries
export async function executeQuery(sql: string, binds: any[] = [], options: any = {}) {
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: true,
      ...options,
    });
    return result;
  } catch (err: any) {
    console.error('Database query error:', err);
    console.error('SQL:', sql);
    console.error('Binds:', binds);
    throw err;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('Error closing connection:', err);
      }
    }
  }
}