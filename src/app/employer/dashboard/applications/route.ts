import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET() {
  let connection;
  try {
    connection = await getConnection();

    // ✅ Fetch applications by joining JOB_APPLICATIONS, JOBS, and WORKERS
    const result = await connection.execute(
      `
      SELECT 
        a.APPLICATION_ID,
        a.JOB_ID,
        j.TITLE,
        w.NAME AS WORKER_NAME,
        a.STATUS,
        a.CREATED_AT
      FROM JOB_APPLICATIONS a
      JOIN JOBS j ON a.JOB_ID = j.JOB_ID
      JOIN WORKERS w ON a.WORKER_ID = w.WORKER_ID
      ORDER BY a.CREATED_AT DESC
      `
    );

    await connection.close();
    return NextResponse.json(result.rows);
  } catch (error: any) {
    console.error("❌ Error fetching employer applications:", error);
    if (connection) await connection.close();
    return NextResponse.json({ success: false, message: error.message });
  }
}

export async function PUT(request: Request) {
  let connection;
  try {
    const { applicationId, status } = await request.json();

    connection = await getConnection();
    await connection.execute(
      `
      UPDATE JOB_APPLICATIONS
      SET STATUS = :1
      WHERE APPLICATION_ID = :2
      `,
      [status, applicationId],
      { autoCommit: true }
    );

    await connection.close();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("❌ Error updating application:", error);
    if (connection) await connection.close();
    return NextResponse.json({ success: false, message: error.message });
  }
}