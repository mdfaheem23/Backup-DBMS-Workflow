# Backup Workforce Management System

A full-stack web application for managing temporary workforce, connecting employers with skilled workers for short-term jobs.

## 🎯 Project Overview

This system allows:
- **Employers** to post temporary job openings (e.g., tea master, cleaner, security guard)
- **Workers** to browse, search, and apply for jobs based on skills and location
- Real-time job management with status tracking
- Comprehensive audit logging and reporting

## 🏗️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/UI** - Component library
- **Lucide React** - Icons

### Backend
- **Next.js API Routes** - REST API endpoints
- **Node.js** - Runtime environment
- **Express-style routing** - API structure
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Database
- **Oracle Database** - Enterprise database
- **oracledb** - Node.js Oracle driver
- Connection pooling for performance

## 🗃️ Database Schema

### Tables

#### USERS
```sql
USER_ID (PK), NAME, EMAIL (UNIQUE), PASSWORD, ROLE (EMPLOYER/WORKER), CREATED_AT
```

#### JOBS
```sql
JOB_ID (PK), EMPLOYER_ID (FK), TITLE, DESCRIPTION, LOCATION, PAY_RATE, STATUS (OPEN/CLOSED/COMPLETED), CREATED_AT, UPDATED_AT
```

#### WORKERS
```sql
WORKER_ID (PK), NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS (AVAILABLE/BUSY/OFFLINE), CREATED_AT
```

#### LOGS
```sql
LOG_ID (PK), USER_ID (FK), ACTION, CREATED_AT
```

### DBMS Concepts Implemented

✅ **Sequences** - Auto-increment IDs (USER_SEQ, JOB_SEQ, WORKER_SEQ, LOG_SEQ)  
✅ **Triggers** - TRG_JOB_UPDATE_LOG (auto-logs job status changes)  
✅ **Cursors** - GET_WORKERS_BY_SKILL procedure (search workers by skill)  
✅ **Views** - JOB_WORKER_REPORT (combines jobs + worker availability)  
✅ **Foreign Keys** - Referential integrity between tables  
✅ **Transactions** - COMMIT/ROLLBACK in procedures  
✅ **Indexes** - Performance optimization  
✅ **Stored Procedures** - CREATE_JOB_WITH_LOG, GET_WORKERS_BY_SKILL  

## 🚀 Setup Instructions

### Prerequisites

1. **Oracle Database** (XE or Enterprise Edition)
   - Download from [Oracle Database](https://www.oracle.com/database/)
   - Ensure Oracle is running on `localhost:1521`

2. **Node.js** (v18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)

3. **Oracle Instant Client**
   - Required for `oracledb` package
   - Download from [Oracle Instant Client](https://www.oracle.com/database/technologies/instant-client/downloads.html)

### Database Setup

1. **Create Oracle User and Schema**

```sql
-- Connect as SYSTEM or SYS
sqlplus system/password@localhost:1521/XEPDB1

-- Create user
CREATE USER backup_app IDENTIFIED BY faheem123;

-- Grant privileges
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE TRIGGER, CREATE PROCEDURE TO backup_app;
GRANT UNLIMITED TABLESPACE TO backup_app;

-- Connect as backup_app
CONNECT backup_app/faheem123@localhost:1521/XEPDB1
```

2. **Run Setup Script**

```bash
# Navigate to database folder
cd database

# Run the setup script
sqlplus backup_app/faheem123@localhost:1521/XEPDB1 @setup.sql
```

This will create:
- All tables (USERS, JOBS, WORKERS, LOGS)
- Sequences for auto-increment IDs
- Triggers for automatic logging
- Views for reporting
- Stored procedures with cursors
- Sample data for testing

### Application Setup

1. **Install Dependencies**

```bash
npm install
# or
bun install
```

2. **Configure Environment Variables**

Create a `.env.local` file in the root directory:

```env
# Oracle Database Configuration
ORACLE_USER=backup_app
ORACLE_PASSWORD=faheem123
ORACLE_CONNECT_STRING=localhost:1521/XEPDB1

# JWT Secret (change in production)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

3. **Run Development Server**

```bash
npm run dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Application Features

### Landing Page (/)
- System overview
- Role selection cards (Employer vs Worker)
- Feature highlights
- Technology stack showcase

### Authentication
- **Sign Up** (`/auth/signup`) - Register as Employer or Worker
- **Sign In** (`/auth/login`) - Login with email and password
- JWT-based authentication
- Role-based access control

### Employer Dashboard (`/employer/dashboard`)
- Post new temporary jobs
- View all posted jobs
- Update job status (Open/Closed/Completed)
- Delete jobs
- Real-time statistics (Total, Open, Completed jobs)

### Worker Dashboard (`/worker/dashboard`)
- Browse available jobs
- Search by skill/title
- Filter by location
- Apply to jobs with one click
- Withdraw applications
- Track applied jobs
- Real-time statistics

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user

### Jobs
- `GET /api/jobs` - Get all jobs (with optional filters)
- `POST /api/jobs` - Create new job (Employer only)
- `PUT /api/jobs/[id]` - Update job status
- `DELETE /api/jobs/[id]` - Delete job (Employer only)

### Workers
- `GET /api/workers` - Get workers (with filters)
- `POST /api/workers` - Register worker profile

### Logs
- `GET /api/logs` - Get audit logs

## 🌍 ORDS Integration (Optional)

To enable Oracle REST Data Services:

1. **Enable ORDS for Schema**

```sql
-- Enable ORDS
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

2. **Access ORDS REST API**

Base URL: `http://localhost:8080/ords/backup_app/`

Or use ngrok for public URL:
```bash
ngrok http 8080
# Use the generated URL: https://your-ngrok-url.ngrok.io/ords/backup_app/
```

## 📊 Database Triggers & Procedures

### Automatic Logging Trigger
Every time a job status is updated, a log entry is automatically created:

```sql
-- Trigger automatically logs job updates
UPDATE JOBS SET STATUS = 'COMPLETED' WHERE JOB_ID = 1;
-- Creates log: "JOB_UPDATED: Job #1 status changed to COMPLETED"
```

### Worker Search with Cursor
Search for available workers by skill:

```sql
-- Cursor-based worker search
DECLARE
    v_result SYS_REFCURSOR;
BEGIN
    GET_WORKERS_BY_SKILL('tea master', v_result);
END;
```

### Transaction-Safe Job Creation
Create jobs with automatic logging and rollback on error:

```sql
DECLARE
    v_job_id NUMBER;
BEGIN
    CREATE_JOB_WITH_LOG(1, 'Cleaner', 'Office cleaning', 'Mumbai', 15.00, v_job_id);
    -- Automatically committed or rolled back on error
END;
```

## 🧪 Testing

### Test Sample Data

The setup script includes sample data:
- 2 Users (1 Employer, 1 Worker)
- 3 Jobs (Tea Master, Cleaner, Security Guard)
- 3 Workers (with matching skills)

### Login Credentials

Create new accounts via the signup page at `/auth/signup` to test the application.

## 📦 Project Structure

```
backup-workforce-system/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── auth/         # Authentication endpoints
│   │   │   ├── jobs/         # Job management endpoints
│   │   │   ├── workers/      # Worker endpoints
│   │   │   └── logs/         # Audit log endpoints
│   │   ├── auth/             # Auth pages (login/signup)
│   │   ├── employer/         # Employer dashboard
│   │   ├── worker/           # Worker dashboard
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Landing page
│   │   └── globals.css       # Global styles
│   ├── components/           # React components
│   │   └── ui/              # Shadcn UI components
│   └── lib/
│       ├── db.ts            # Oracle database connection
│       └── auth.ts          # JWT utilities
├── database/
│   └── setup.sql            # Database setup script
├── public/                  # Static assets
├── .env.local              # Environment variables
├── package.json            # Dependencies
└── README.md               # This file
```

## 🔒 Security Features

- Password hashing with bcryptjs (10 rounds)
- JWT authentication with 7-day expiration
- Role-based access control (Employer/Worker)
- SQL injection prevention with parameterized queries
- Foreign key constraints for data integrity
- Audit logging for all critical actions

## 🎨 UI/UX Features

- Responsive design (mobile, tablet, desktop)
- Dark mode support
- Loading states for async operations
- Error handling with user-friendly messages
- Success notifications
- Smooth animations and transitions
- Gradient backgrounds
- Icon-rich interface with Lucide icons

## 🚧 Future Enhancements

- [ ] Email notifications
- [ ] Worker ratings and reviews
- [ ] Job application tracking
- [ ] Advanced search with filters
- [ ] Payment integration
- [ ] Chat system between employers and workers
- [ ] Calendar integration for job scheduling
- [ ] Export reports to PDF/Excel
- [ ] Mobile app (React Native)
- [ ] Real-time notifications with WebSockets

## 📝 License

This project is for educational purposes as a DBMS project demonstration.

## 👨‍💻 Author

Built as a comprehensive DBMS project showcasing Oracle Database integration with modern web technologies.

---

**Note**: Make sure to change all default passwords and JWT secrets before deploying to production!# Backup-DBMS-Workflow
