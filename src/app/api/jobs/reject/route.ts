import { NextRequest, NextResponse } from "next/server";
import oracledb from "oracledb";
import { verifyToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  let connection;

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: any = verifyToken(token);

    if (decoded.role !== "EMPLOYER") {
      return NextResponse.json(
        { error: "Only employers can reject applications" },
        { status: 403 }
      );
    }

    const { applicationId } = await req.json();

    if (!applicationId) {
      return NextResponse.json(
        { error: "Application ID is required" },
        { status: 400 }
      );
    }

    connection = await oracledb.getConnection({
      user: "backup_app",
      password: "faheem123",
      connectionString: "localhost:1521/XEPDB1",
    });

    await connection.execute(
      `
      UPDATE JOB_APPLICATIONS
      SET STATUS = 'REJECTED', UPDATED_AT = CURRENT_TIMESTAMP
      WHERE APPLICATION_ID = :applicationId
      `,
      [applicationId],
      { autoCommit: true }
    );

    // Log the rejection
    await connection.execute(
      `
      INSERT INTO LOGS (LOG_ID, USER_ID, ACTION)
      VALUES (LOG_SEQ.NEXTVAL, :employerId, 'REJECTED_APPLICATION #' || :applicationId)
      `,
      { employerId: decoded.userId, applicationId },
      { autoCommit: true }
    );

    return NextResponse.json({
      message: "Application rejected successfully!",
    });
  } catch (err: any) {
    console.error("Reject application error:", err);
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.close();
  }
}