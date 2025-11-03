import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - Fetch logs
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    let query = 'SELECT * FROM LOGS WHERE 1=1';
    const binds: any[] = [];

    if (userId) {
      query += ' AND USER_ID = :userId';
      binds.push(parseInt(userId));
    } else {
      // If no specific user, show own logs
      query += ' AND USER_ID = :userId';
      binds.push(decoded.userId);
    }

    query += ' ORDER BY CREATED_AT DESC';

    const result = await executeQuery(query, binds);

    return NextResponse.json({
      success: true,
      logs: result.rows || [],
    });
  } catch (error: any) {
    console.error('Fetch logs error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch logs: ' + error.message },
      { status: 500 }
    );
  }
}
