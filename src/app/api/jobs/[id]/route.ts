import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// PUT - Update job status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    // Verify job belongs to employer
    const jobCheck = await executeQuery(
      'SELECT EMPLOYER_ID FROM JOBS WHERE JOB_ID = :jobId',
      [parseInt(params.id)]
    );

    if (!jobCheck.rows || jobCheck.rows.length === 0) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const job: any = jobCheck.rows[0];
    if (decoded.role === 'EMPLOYER' && job.EMPLOYER_ID !== decoded.userId) {
      return NextResponse.json(
        { error: 'You can only update your own jobs' },
        { status: 403 }
      );
    }

    await executeQuery(
      'UPDATE JOBS SET STATUS = :status WHERE JOB_ID = :jobId',
      [status.toUpperCase(), parseInt(params.id)]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO LOGS (LOG_ID, USER_ID, ACTION) 
       VALUES (LOG_SEQ.NEXTVAL, :userId, :action)`,
      [decoded.userId, `JOB_UPDATED_${status.toUpperCase()}`]
    );

    return NextResponse.json({
      success: true,
      message: 'Job updated successfully',
    });
  } catch (error: any) {
    console.error('Update job error:', error);
    return NextResponse.json(
      { error: 'Failed to update job: ' + error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete job
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
        { error: 'Only employers can delete jobs' },
        { status: 403 }
      );
    }

    // Verify job belongs to employer
    const jobCheck = await executeQuery(
      'SELECT EMPLOYER_ID FROM JOBS WHERE JOB_ID = :jobId',
      [parseInt(params.id)]
    );

    if (!jobCheck.rows || jobCheck.rows.length === 0) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const job: any = jobCheck.rows[0];
    if (job.EMPLOYER_ID !== decoded.userId) {
      return NextResponse.json(
        { error: 'You can only delete your own jobs' },
        { status: 403 }
      );
    }

    await executeQuery(
      'DELETE FROM JOBS WHERE JOB_ID = :jobId',
      [parseInt(params.id)]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO LOGS (LOG_ID, USER_ID, ACTION) 
       VALUES (LOG_SEQ.NEXTVAL, :userId, :action)`,
      [decoded.userId, 'JOB_DELETED']
    );

    return NextResponse.json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete job error:', error);
    return NextResponse.json(
      { error: 'Failed to delete job: ' + error.message },
      { status: 500 }
    );
  }
}
