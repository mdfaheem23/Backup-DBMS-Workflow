import { NextRequest, NextResponse } from 'next/server';
import oracledb from 'oracledb';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  let connection;

  try {
    // ✅ 1. Verify token
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const decoded: any = verifyToken(token);

    if (decoded.role !== 'WORKER') {
      return NextResponse.json({ error: 'Only workers can apply' }, { status: 403 });
    }

    // ✅ 2. Parse request body
    const body = await req.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    // ✅ 3. Connect to Oracle
    connection = await oracledb.getConnection({
      user: 'backup_app',
      password: 'faheem123',
      connectionString: 'localhost:1521/XEPDB1',
    });

    // ✅ 4. Call procedure
    await connection.execute(
      `BEGIN APPLY_FOR_JOB(:job_id, :worker_id); END;`,
      {
        job_id: jobId,
        worker_id: decoded.userId,
      },
      { autoCommit: true }
    );

    return NextResponse.json({ message: 'Application submitted successfully!' });
  } catch (err: any) {
    console.error('Apply error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    if (connection) await connection.close();
  }
}