import { NextResponse } from 'next/server';
import { getConnection, initializePool } from '@/lib/db';

export async function GET() {
  try {
    // Try to initialize the pool and get a connection
    await initializePool();
    const connection = await getConnection();
    
    // Simple query to test connection
    const result = await connection.execute('SELECT 1 FROM DUAL');
    await connection.close();
    
    return NextResponse.json({
      status: 'healthy',
      database: 'connected',
      message: 'Oracle database connection successful',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Database health check failed:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      details: 'Please ensure Oracle Database is running and accessible',
      timestamp: new Date().toISOString(),
    }, { status: 503 });
  }
}
