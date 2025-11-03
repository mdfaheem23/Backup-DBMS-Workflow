import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const workerId = searchParams.get("workerId");
  let connection;

  try {
    connection = await getConnection();
    const result = await connection.execute(
      `SELECT * FROM WORKERS WHERE WORKER_ID = :1`,
      [workerId],
      { outFormat: (await import("oracledb")).OUT_FORMAT_OBJECT }
    );
    await connection.close();
    return NextResponse.json({ success: true, worker: result.rows[0] });
  } catch (error: any) {
    console.error("❌ Error fetching worker profile:", error);
    if (connection) await connection.close();
    return NextResponse.json({ success: false, message: error.message });
  }
}