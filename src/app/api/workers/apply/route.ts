import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    // 🔹 Check if the request has an authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // 🔹 Decode token
    const token = authHeader.substring(7);
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (e) {
      return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 });
    }

    // 🔹 Verify user role and ID
    if (!decoded?.userId || decoded.role !== "WORKER") {
      return NextResponse.json(
        { success: false, message: "Access denied. Only workers can apply for jobs." },
        { status: 403 }
      );
    }

    // 🔹 Read jobId from body
    const body = await request.json();
    const jobId = body?.jobId;

    if (!jobId) {
      return NextResponse.json({ success: false, message: "Job ID is required" }, { status: 400 });
    }

    // 🧩 Ensure the worker exists in WORKERS before applying
    const workerCheck = await executeQuery(
      `SELECT WORKER_ID FROM WORKERS WHERE WORKER_ID = :1`,
      [decoded.userId]
    );

    if (!workerCheck.rows || workerCheck.rows.length === 0) {
      console.log("⚙️ Worker not found in WORKERS — creating entry automatically");
      await executeQuery(
        `INSERT INTO WORKERS (WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS)
         VALUES (:1, 'Auto-Registered Worker', 'General', 'Not specified', 'AVAILABLE')`,
        [decoded.userId]
      );
    }

    // ✅ INSERT into JOB_APPLICATIONS using positional binds
    try {
      console.log("🟢 Applying for job:", { jobId, workerId: decoded.userId });
      await executeQuery(
        `INSERT INTO JOB_APPLICATIONS (APPLICATION_ID, JOB_ID, WORKER_ID, STATUS, CREATED_AT)
         VALUES (LOG_SEQ.NEXTVAL, :1, :2, 'PENDING', CURRENT_TIMESTAMP)`,
        [jobId, decoded.userId]
      );
      console.log("✅ Job application inserted successfully!");
    } catch (dbError: any) {
      console.error("❌ Oracle insert failed:", dbError);
      return NextResponse.json({
        success: false,
        message: "Database insert failed: " + (dbError.message || "unknown error"),
      }, { status: 500 });
    }

    // ✅ Log the application event using positional binds
    try {
      await executeQuery(
        `INSERT INTO LOGS (LOG_ID, USER_ID, ACTION)
         VALUES (LOG_SEQ.NEXTVAL, :1, :2)`,
        [decoded.userId, "JOB_APPLIED"]
      );
      console.log("📝 Application action logged successfully.");
    } catch (logError: any) {
      console.warn("⚠️ Log insert failed:", logError.message);
    }

    // ✅ Success response
    return NextResponse.json({
      success: true,
      message: "Job application submitted successfully!",
    });

  } catch (error: any) {
    console.error("🔥 Unexpected error applying for job:", error);
    return NextResponse.json({
      success: false,
      message: "Unexpected server error: " + error.message,
    }, { status: 500 });
  }
}