# 🚀 Quick Setup Guide - Backup Workforce Management System

## Step-by-Step Setup Instructions

### ✅ Step 1: Verify Prerequisites

Before starting, make sure you have:

1. **Oracle Database XE** installed and running
   - Default port: 1521
   - Service name: XEPDB1
   - Download: https://www.oracle.com/database/technologies/xe-downloads.html

2. **Node.js v18+** installed
   - Check: `node --version`
   - Download: https://nodejs.org/

3. **Oracle Instant Client** installed
   - Required for oracledb package
   - Download: https://www.oracle.com/database/technologies/instant-client/downloads.html
   - Add to PATH environment variable

---

### ✅ Step 2: Create Oracle Database User

1. **Connect to Oracle as SYSTEM**

```bash
sqlplus system/password@localhost:1521/XEPDB1
```

2. **Create the backup_app user**

```sql
CREATE USER backup_app IDENTIFIED BY faheem123;

GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE TRIGGER, CREATE PROCEDURE TO backup_app;
GRANT UNLIMITED TABLESPACE TO backup_app;

EXIT;
```

---

### ✅ Step 3: Run Database Setup Script

1. **Navigate to database folder**

```bash
cd database
```

2. **Execute the setup script**

```bash
sqlplus backup_app/faheem123@localhost:1521/XEPDB1 @setup.sql
```

This creates:
- ✅ 4 Tables (USERS, JOBS, WORKERS, LOGS)
- ✅ 4 Sequences (USER_SEQ, JOB_SEQ, WORKER_SEQ, LOG_SEQ)
- ✅ 1 Trigger (TRG_JOB_UPDATE_LOG)
- ✅ 1 View (JOB_WORKER_REPORT)
- ✅ 2 Stored Procedures (GET_WORKERS_BY_SKILL, CREATE_JOB_WITH_LOG)
- ✅ Sample data for testing

3. **Verify setup**

```sql
-- Connect and verify tables
sqlplus backup_app/faheem123@localhost:1521/XEPDB1

SELECT table_name FROM user_tables;
SELECT COUNT(*) FROM USERS;
SELECT COUNT(*) FROM JOBS;

EXIT;
```

---

### ✅ Step 4: Configure Application

1. **Install dependencies**

```bash
npm install
# or
bun install
```

2. **Create environment file**

```bash
cp .env.local.example .env.local
```

3. **Edit .env.local** (if needed)

```env
ORACLE_USER=backup_app
ORACLE_PASSWORD=faheem123
ORACLE_CONNECT_STRING=localhost:1521/XEPDB1
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

---

### ✅ Step 5: Start the Application

```bash
npm run dev
# or
bun dev
```

The application will be available at: **http://localhost:3000**

---

## 🎯 Testing the Application

### 1. Visit the Landing Page
Open http://localhost:3000 to see the homepage with role selection.

### 2. Create an Employer Account
1. Click "Get Started Free" or navigate to `/auth/signup`
2. Fill in the form:
   - Name: Test Employer
   - Email: employer@test.com
   - Password: password123
   - Role: **Employer**
3. Click "Create Account"

### 3. Post a Job (Employer Dashboard)
1. You'll be redirected to `/employer/dashboard`
2. Click "Post New Job"
3. Fill in job details:
   - Title: Tea Master
   - Description: Need experienced tea master for wedding
   - Location: Mumbai, Maharashtra
   - Pay Rate: 25.00
4. Click "Post Job"

### 4. Create a Worker Account
1. Logout (top-right button)
2. Go to `/auth/signup`
3. Create a worker account:
   - Name: Test Worker
   - Email: worker@test.com
   - Password: password123
   - Role: **Worker**

### 5. Browse and Apply for Jobs (Worker Dashboard)
1. You'll be redirected to `/worker/dashboard`
2. Browse available jobs
3. Use search/filter to find specific jobs
4. Click "Apply Now" on any job
5. Track your applied jobs

---

## 📊 Verify Database Features

### Test the Trigger (Auto-Logging)

```sql
-- Connect to database
sqlplus backup_app/faheem123@localhost:1521/XEPDB1

-- Update a job status
UPDATE JOBS SET STATUS = 'COMPLETED' WHERE JOB_ID = 1;
COMMIT;

-- Check if log was automatically created
SELECT * FROM LOGS ORDER BY CREATED_AT DESC;
-- You should see: "JOB_UPDATED: Job #1 status changed to COMPLETED"
```

### Test the Cursor Procedure

```sql
-- Search for workers by skill
DECLARE
    v_cursor SYS_REFCURSOR;
    v_worker_id NUMBER;
    v_name VARCHAR2(100);
    v_skill VARCHAR2(200);
    v_experience VARCHAR2(500);
    v_status VARCHAR2(20);
BEGIN
    GET_WORKERS_BY_SKILL('tea', v_cursor);
    
    LOOP
        FETCH v_cursor INTO v_worker_id, v_name, v_skill, v_experience, v_status;
        EXIT WHEN v_cursor%NOTFOUND;
        
        DBMS_OUTPUT.PUT_LINE('Worker: ' || v_name || ' - Skill: ' || v_skill);
    END LOOP;
    
    CLOSE v_cursor;
END;
/
```

### Test the View

```sql
-- View combined report of jobs and available workers
SELECT * FROM JOB_WORKER_REPORT;
```

### Test Transaction Procedure

```sql
-- Create job with automatic logging
DECLARE
    v_job_id NUMBER;
BEGIN
    CREATE_JOB_WITH_LOG(
        p_employer_id => 1,
        p_title => 'Security Guard',
        p_description => 'Night shift security needed',
        p_location => 'Bangalore',
        p_pay_rate => 20.00,
        p_job_id => v_job_id
    );
    
    DBMS_OUTPUT.PUT_LINE('Created Job ID: ' || v_job_id);
END;
/
```

---

## 🐛 Troubleshooting

### Issue: "ORA-12154: TNS:could not resolve the connect identifier"
**Solution**: Check your ORACLE_CONNECT_STRING in .env.local matches your Oracle setup.

### Issue: "Cannot find module 'oracledb'"
**Solution**: 
1. Ensure Oracle Instant Client is installed
2. Run `npm install oracledb` again
3. Check that Instant Client path is in your system PATH

### Issue: "ORA-01017: invalid username/password"
**Solution**: Verify the backup_app user was created successfully with password 'faheem123'

### Issue: "Port 3000 already in use"
**Solution**: 
```bash
# Kill process on port 3000
npx kill-port 3000
# Or change port
PORT=3001 npm run dev
```

### Issue: Database connection timeout
**Solution**: 
1. Verify Oracle is running: `lsnrctl status`
2. Check firewall settings
3. Ensure port 1521 is open

---

## 📁 Project Files Overview

```
✅ Frontend Pages:
   - src/app/page.tsx (Landing page)
   - src/app/auth/login/page.tsx (Login)
   - src/app/auth/signup/page.tsx (Signup)
   - src/app/employer/dashboard/page.tsx (Employer dashboard)
   - src/app/worker/dashboard/page.tsx (Worker dashboard)

✅ Backend API Routes:
   - src/app/api/auth/signup/route.ts
   - src/app/api/auth/login/route.ts
   - src/app/api/jobs/route.ts
   - src/app/api/jobs/[id]/route.ts
   - src/app/api/workers/route.ts
   - src/app/api/logs/route.ts

✅ Database & Utils:
   - src/lib/db.ts (Oracle connection)
   - src/lib/auth.ts (JWT utilities)
   - database/setup.sql (DB setup script)

✅ Configuration:
   - .env.local.example (Environment template)
   - package.json (Dependencies)
```

---

## 🎓 DBMS Concepts Demonstrated

| Concept | Implementation | File/Location |
|---------|---------------|---------------|
| **Sequences** | Auto-increment IDs | `database/setup.sql` lines 50-71 |
| **Triggers** | Auto-log on job update | `database/setup.sql` lines 132-145 |
| **Cursors** | Worker search procedure | `database/setup.sql` lines 166-194 |
| **Views** | Job-Worker report | `database/setup.sql` lines 150-164 |
| **Stored Procedures** | Transaction-safe job creation | `database/setup.sql` lines 199-230 |
| **Foreign Keys** | JOBS.EMPLOYER_ID → USERS.USER_ID | `database/setup.sql` line 86 |
| **Transactions** | COMMIT/ROLLBACK | Throughout procedures |
| **Joins** | In VIEW and queries | `database/setup.sql` line 153 |
| **Indexes** | Performance optimization | `database/setup.sql` lines 116-121 |

---

## 🌐 Optional: ORDS Setup

If you want to enable REST API via Oracle REST Data Services:

```sql
-- Enable ORDS
sqlplus backup_app/faheem123@localhost:1521/XEPDB1

BEGIN
    ORDS.ENABLE_SCHEMA(
        p_enabled => TRUE,
        p_schema => 'BACKUP_APP',
        p_url_mapping_type => 'BASE_PATH',
        p_url_mapping_pattern => 'backup_app',
        p_auto_rest_auth => FALSE
    );
    COMMIT;
END;
/
```

Access via: http://localhost:8080/ords/backup_app/

---

## ✨ Features Checklist

- ✅ User authentication (JWT-based)
- ✅ Role-based access (Employer/Worker)
- ✅ Job posting and management
- ✅ Job search and filtering
- ✅ Application tracking
- ✅ Real-time statistics
- ✅ Audit logging
- ✅ Responsive design
- ✅ Dark mode support
- ✅ Error handling
- ✅ Loading states

---

## 🎉 Success!

If you've completed all steps, you should now have:
- ✅ A fully functional workforce management system
- ✅ Oracle database with DBMS concepts implemented
- ✅ Beautiful UI with role-based dashboards
- ✅ Complete authentication and authorization
- ✅ Sample data for immediate testing

**Next Steps:**
1. Test all features thoroughly
2. Review the database triggers and procedures
3. Customize for your specific use case
4. Deploy to production (remember to change secrets!)

---

**Need Help?** Check the main README.md for detailed documentation.
