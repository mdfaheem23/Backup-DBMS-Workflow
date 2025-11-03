import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import oracledb from 'oracledb';
// GET - Fetch jobs (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const location = searchParams.get('location');
    const skill = searchParams.get('skill');
    // Removed employerId from query parameters as employerId will be derived from token if present
    // const employerId = searchParams.get('employerId');

    let employerIdFromToken: number | null = null;

    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = verifyToken(token);
        if (decoded.role === 'EMPLOYER') {
          employerIdFromToken = decoded.userId;
        }
      } catch (err) {
        // Invalid token, ignore and proceed as public user
      }
    }

    let query = 'SELECT * FROM JOBS WHERE 1=1';
    const binds: any[] = [];

    if (status) {
      query += ' AND STATUS = :status';
      binds.push(status.toUpperCase());
    }

    if (location) {
      query += ' AND UPPER(LOCATION) LIKE :location';
      binds.push(`%${location.toUpperCase()}%`);
    }

    if (skill) {
      query += ' AND UPPER(TITLE) LIKE :skill';
      binds.push(`%${skill.toUpperCase()}%`);
    }

    if (employerIdFromToken !== null) {
      query += ' AND EMPLOYER_ID = :employerId';
      binds.push(employerIdFromToken);
    } else {
      // If no employer token, optionally filter by status = 'OPEN' to show only open jobs to public users
      if (!status) {
        query += ' AND STATUS = :defaultStatus';
        binds.push('OPEN');
      }
    }

    query += ' ORDER BY JOB_ID DESC';

    const result = await executeQuery(query, binds);

    return NextResponse.json({
      success: true,
      jobs: result.rows || [],
    });
  } catch (error: any) {
    console.error('Fetch jobs error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs: ' + error.message },
      { status: 500 }
    );
  }
}

// POST - Create new job (Employer only)
export async function POST(request: NextRequest) {
  let connection;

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

    if (decoded.role !== 'EMPLOYER') {
      return NextResponse.json(
        { error: 'Only employers can post jobs' },
        { status: 403 }
      );
    }

    const employerId = decoded?.userId || 1;
    console.log('Employer ID used:', employerId);

    const body = await request.json();
    const { title, description, location, payRate } = body;

    if (!title || !description || !location || !payRate) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Connect to Oracle
    connection = await oracledb.getConnection({
      user: "backup_app",
      password: "faheem123",
      connectionString: "localhost:1521/XEPDB1",
    });

    console.log('Decoded token:', decoded);

    // Execute procedure
    const result = await connection.execute(
      `BEGIN
         CREATE_JOB_WITH_LOG(:employer_id, :title, :description, :location, :pay_rate, :job_id);
       END;`,
      {
        employer_id: employerId,
        title,
        description,
        location,
        pay_rate: payRate,
        job_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const jobId = result.outBinds?.job_id;

    return NextResponse.json({
      success: true,
      jobId,
      message: 'Job posted successfully',
    });
  } catch (error: any) {
    console.error('Create job error:', error);
    return NextResponse.json(
      { error: 'Failed to create job: ' + error.message },
      { status: 500 }
    );
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error closing connection:', closeErr);
      }
    }
  }
}
