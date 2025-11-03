import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(request: Request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get("workerId");

    if (!workerId || isNaN(Number(workerId))) {
      return NextResponse.json({
        success: false,
        message: "Invalid or missing workerId parameter",
      });
    }

    connection = await getConnection();

    const result = await connection.execute(
      `
      SELECT 
        a.APPLICATION_ID,
        a.JOB_ID,
        j.TITLE,
        j.LOCATION,
        a.STATUS,
        TO_CHAR(a.CREATED_AT, 'YYYY-MM-DD"T"HH24:MI:SS') AS APPLIED_AT
      FROM JOB_APPLICATIONS a
      JOIN JOBS j ON a.JOB_ID = j.JOB_ID
      WHERE a.WORKER_ID = :workerId
      ORDER BY a.CREATED_AT DESC
      `,
      [Number(workerId)],
      { outFormat: (await import("oracledb")).OUT_FORMAT_OBJECT }
    );

    await connection.close();

    return NextResponse.json({
      success: true,
      applications: result.rows,
    });
  } catch (error: any) {
    console.error("❌ Error fetching worker applications:", error);
    if (connection) await connection.close();
    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}