import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(request: Request) {
  let connection;
  try {
    connection = await getConnection();

    const { searchParams } = new URL(request.url);
    const employerId = searchParams.get("employerId");

    let query = `
      SELECT 
        a.APPLICATION_ID,
        a.JOB_ID,
        j.TITLE,
        j.EMPLOYER_ID,
        w.NAME AS WORKER_NAME,
        a.STATUS,
        TO_CHAR(a.CREATED_AT, 'YYYY-MM-DD"T"HH24:MI:SS') AS CREATED_AT
      FROM JOB_APPLICATIONS a
      JOIN JOBS j ON a.JOB_ID = j.JOB_ID
      JOIN WORKERS w ON a.WORKER_ID = w.WORKER_ID
    `;

    const binds: any[] = [];
    if (employerId) {
      query += ` WHERE j.EMPLOYER_ID = :1`;
      binds.push(employerId);
    }
    query += ` ORDER BY a.CREATED_AT DESC`;

    const result = await connection.execute(
      query,
      binds,
      { outFormat: (await import("oracledb")).OUT_FORMAT_OBJECT }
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

    return NextResponse.json({
      success: true,
      message: `Application ${applicationId} updated to ${status}`,
    });
  } catch (error: any) {
    console.error("❌ Error updating application:", error);
    if (connection) await connection.close();
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}