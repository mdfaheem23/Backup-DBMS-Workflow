import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - Fetch workers (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const skill = searchParams.get('skill');
    const availability = searchParams.get('availability');

    let query = 'SELECT * FROM WORKERS WHERE 1=1';
    const binds: any[] = [];

    if (skill) {
      query += ' AND UPPER(SKILL) LIKE :skill';
      binds.push(`%${skill.toUpperCase()}%`);
    }

    if (availability) {
      query += ' AND AVAILABILITY_STATUS = :availability';
      binds.push(availability.toUpperCase());
    }

    query += ' ORDER BY WORKER_ID DESC';

    const result = await executeQuery(query, binds);

    return NextResponse.json({
      success: true,
      workers: result.rows || [],
    });
  } catch (error: any) {
    console.error('Fetch workers error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workers: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Register as worker
export async function POST(request: NextRequest) {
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

    if (decoded.role !== 'WORKER') {
      return NextResponse.json(
        { error: 'Only workers can register in worker table' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, skill, experience, availabilityStatus } = body;

    if (!name || !skill || !experience) {
      return NextResponse.json(
        { error: 'Name, skill, and experience are required' },
        { status: 400 }
      );
    }

    await executeQuery(
      `INSERT INTO WORKERS (WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS)
       VALUES (WORKER_SEQ.NEXTVAL, :1, :2, :3, :4)`,
      [name, skill, experience, availabilityStatus || 'AVAILABLE']
    );

    const idResult = await executeQuery(`SELECT WORKER_SEQ.CURRVAL AS ID FROM DUAL`);
    const workerId = idResult.rows?.[0]?.ID;

    // Log the action
    await executeQuery(
      `INSERT INTO LOGS (LOG_ID, USER_ID, ACTION) 
       VALUES (LOG_SEQ.NEXTVAL, :userId, :action)`,
      [decoded.userId, 'WORKER_PROFILE_CREATED']
    );

    return NextResponse.json({
      success: true,
      workerId,
      message: 'Worker profile created successfully',
    });
  } catch (error: any) {
    console.error('Create worker error:', error);
    return NextResponse.json(
      { error: 'Failed to create worker profile: ' + error.message },
      { status: 500 }
    );
  }
}
