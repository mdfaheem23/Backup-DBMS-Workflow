-- ============================================
-- BACKUP WORKFORCE MANAGEMENT SYSTEM
-- Oracle Database Setup Script
-- ============================================

-- Connect as BACKUP_APP user
-- ORACLE_USER=backup_app
-- ORACLE_PASSWORD=faheem123
-- ORACLE_CONNECT_STRING=localhost:1521/XEPDB1

-- ============================================
-- 1. DROP EXISTING OBJECTS (for clean setup)
-- ============================================

BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE LOGS CASCADE CONSTRAINTS';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE JOBS CASCADE CONSTRAINTS';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE WORKERS CASCADE CONSTRAINTS';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE USERS CASCADE CONSTRAINTS';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE USER_SEQ';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE JOB_SEQ';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE WORKER_SEQ';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP SEQUENCE LOG_SEQ';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

BEGIN
   EXECUTE IMMEDIATE 'DROP VIEW JOB_WORKER_REPORT';
EXCEPTION
   WHEN OTHERS THEN NULL;
END;
/

-- ============================================
-- 2. CREATE SEQUENCES (for auto-increment IDs)
-- ============================================

CREATE SEQUENCE USER_SEQ
START WITH 1
INCREMENT BY 1
NOCACHE
NOCYCLE;

CREATE SEQUENCE JOB_SEQ
START WITH 1
INCREMENT BY 1
NOCACHE
NOCYCLE;

CREATE SEQUENCE WORKER_SEQ
START WITH 1
INCREMENT BY 1
NOCACHE
NOCYCLE;

CREATE SEQUENCE LOG_SEQ
START WITH 1
INCREMENT BY 1
NOCACHE
NOCYCLE;

-- ============================================
-- 3. CREATE TABLES
-- ============================================

-- USERS Table
CREATE TABLE USERS (
    USER_ID NUMBER PRIMARY KEY,
    NAME VARCHAR2(100) NOT NULL,
    EMAIL VARCHAR2(255) UNIQUE NOT NULL,
    PASSWORD VARCHAR2(255) NOT NULL,
    ROLE VARCHAR2(20) NOT NULL CHECK (ROLE IN ('EMPLOYER', 'WORKER')),
    CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- JOBS Table
CREATE TABLE JOBS (
    JOB_ID NUMBER PRIMARY KEY,
    EMPLOYER_ID NUMBER NOT NULL,
    TITLE VARCHAR2(200) NOT NULL,
    DESCRIPTION VARCHAR2(2000) NOT NULL,
    LOCATION VARCHAR2(200) NOT NULL,
    PAY_RATE NUMBER(10,2) NOT NULL,
    STATUS VARCHAR2(20) DEFAULT 'OPEN' CHECK (STATUS IN ('OPEN', 'CLOSED', 'COMPLETED')),
    CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UPDATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_EMPLOYER FOREIGN KEY (EMPLOYER_ID) REFERENCES USERS(USER_ID) ON DELETE CASCADE
);

-- WORKERS Table
CREATE TABLE WORKERS (
    WORKER_ID NUMBER PRIMARY KEY,
    NAME VARCHAR2(100) NOT NULL,
    SKILL VARCHAR2(200) NOT NULL,
    EXPERIENCE VARCHAR2(500),
    AVAILABILITY_STATUS VARCHAR2(20) DEFAULT 'AVAILABLE' 
        CHECK (AVAILABILITY_STATUS IN ('AVAILABLE', 'BUSY', 'OFFLINE')),
    CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LOGS Table (Audit Trail)
CREATE TABLE LOGS (
    LOG_ID NUMBER PRIMARY KEY,
    USER_ID NUMBER,
    ACTION VARCHAR2(100) NOT NULL,
    CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_LOG_USER FOREIGN KEY (USER_ID) REFERENCES USERS(USER_ID) ON DELETE CASCADE
);

-- ============================================
-- 4. CREATE INDEXES (for performance)
-- ============================================

CREATE INDEX IDX_USERS_EMAIL ON USERS(EMAIL);
CREATE INDEX IDX_JOBS_EMPLOYER ON JOBS(EMPLOYER_ID);
CREATE INDEX IDX_JOBS_STATUS ON JOBS(STATUS);
CREATE INDEX IDX_LOGS_USER ON LOGS(USER_ID);
CREATE INDEX IDX_WORKERS_SKILL ON WORKERS(SKILL);

-- ============================================
-- 5. CREATE TRIGGER (auto-log on job update)
-- ============================================

CREATE OR REPLACE TRIGGER TRG_JOB_UPDATE_LOG
AFTER UPDATE ON JOBS
FOR EACH ROW
BEGIN
    -- Insert log entry when job is updated
    INSERT INTO LOGS (LOG_ID, USER_ID, ACTION, CREATED_AT)
    VALUES (
        LOG_SEQ.NEXTVAL,
        :NEW.EMPLOYER_ID,
        'JOB_UPDATED: Job #' || :NEW.JOB_ID || ' status changed to ' || :NEW.STATUS,
        CURRENT_TIMESTAMP
    );
END;
/

-- ============================================
-- 6. CREATE VIEW (admin report combining jobs + workers)
-- ============================================

CREATE OR REPLACE VIEW JOB_WORKER_REPORT AS
SELECT 
    j.JOB_ID,
    j.TITLE AS JOB_TITLE,
    j.LOCATION,
    j.PAY_RATE,
    j.STATUS,
    u.NAME AS EMPLOYER_NAME,
    u.EMAIL AS EMPLOYER_EMAIL,
    j.CREATED_AT AS JOB_POSTED_DATE,
    COUNT(w.WORKER_ID) AS AVAILABLE_WORKERS_IN_SKILL
FROM JOBS j
JOIN USERS u ON j.EMPLOYER_ID = u.USER_ID
LEFT JOIN WORKERS w ON UPPER(w.SKILL) LIKE '%' || UPPER(j.TITLE) || '%'
    AND w.AVAILABILITY_STATUS = 'AVAILABLE'
GROUP BY j.JOB_ID, j.TITLE, j.LOCATION, j.PAY_RATE, j.STATUS, 
         u.NAME, u.EMAIL, j.CREATED_AT
ORDER BY j.CREATED_AT DESC;

-- ============================================
-- 7. CREATE CURSOR PROCEDURE (list workers by skill)
-- ============================================

CREATE OR REPLACE PROCEDURE GET_WORKERS_BY_SKILL(
    p_skill IN VARCHAR2,
    p_result OUT SYS_REFCURSOR
)
AS
    CURSOR worker_cursor IS
        SELECT WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS
        FROM WORKERS
        WHERE UPPER(SKILL) LIKE '%' || UPPER(p_skill) || '%'
        AND AVAILABILITY_STATUS = 'AVAILABLE'
        ORDER BY WORKER_ID;
    
    v_worker_id WORKERS.WORKER_ID%TYPE;
    v_name WORKERS.NAME%TYPE;
    v_skill WORKERS.SKILL%TYPE;
    v_experience WORKERS.EXPERIENCE%TYPE;
    v_status WORKERS.AVAILABILITY_STATUS%TYPE;
BEGIN
    -- Log the search action
    INSERT INTO LOGS (LOG_ID, USER_ID, ACTION)
    VALUES (LOG_SEQ.NEXTVAL, NULL, 'WORKER_SEARCH: Skill = ' || p_skill);
    COMMIT;
    
    -- Open cursor for result
    OPEN p_result FOR
        SELECT WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS
        FROM WORKERS
        WHERE UPPER(SKILL) LIKE '%' || UPPER(p_skill) || '%'
        AND AVAILABILITY_STATUS = 'AVAILABLE'
        ORDER BY WORKER_ID;
END;
/

-- ============================================
-- 8. CREATE PROCEDURE (with transaction control)
-- ============================================

CREATE OR REPLACE PROCEDURE CREATE_JOB_WITH_LOG(
    p_employer_id IN NUMBER,
    p_title IN VARCHAR2,
    p_description IN VARCHAR2,
    p_location IN VARCHAR2,
    p_pay_rate IN NUMBER,
    p_job_id OUT NUMBER
)
AS
BEGIN
    -- Start transaction
    SAVEPOINT before_job_insert;
    
    BEGIN
        -- Insert job
        INSERT INTO JOBS (JOB_ID, EMPLOYER_ID, TITLE, DESCRIPTION, LOCATION, PAY_RATE, STATUS)
        VALUES (JOB_SEQ.NEXTVAL, p_employer_id, p_title, p_description, p_location, p_pay_rate, 'OPEN')
        RETURNING JOB_ID INTO p_job_id;
        
        -- Log the action
        INSERT INTO LOGS (LOG_ID, USER_ID, ACTION)
        VALUES (LOG_SEQ.NEXTVAL, p_employer_id, 'JOB_CREATED: Job #' || p_job_id);
        
        -- Commit transaction
        COMMIT;
        
    EXCEPTION
        WHEN OTHERS THEN
            -- Rollback on error
            ROLLBACK TO before_job_insert;
            RAISE;
    END;
END;
/

-- ============================================
-- 9. INSERT SAMPLE DATA
-- ============================================

-- Sample Users
INSERT INTO USERS (USER_ID, NAME, EMAIL, PASSWORD, ROLE)
VALUES (USER_SEQ.NEXTVAL, 'John Employer', 'employer@example.com', '$2a$10$example_hashed_password', 'EMPLOYER');

INSERT INTO USERS (USER_ID, NAME, EMAIL, PASSWORD, ROLE)
VALUES (USER_SEQ.NEXTVAL, 'Jane Worker', 'worker@example.com', '$2a$10$example_hashed_password', 'WORKER');

-- Sample Jobs
INSERT INTO JOBS (JOB_ID, EMPLOYER_ID, TITLE, DESCRIPTION, LOCATION, PAY_RATE, STATUS)
VALUES (JOB_SEQ.NEXTVAL, 1, 'Tea Master', 'Experienced tea master needed for event catering', 'Mumbai, Maharashtra', 25.00, 'OPEN');

INSERT INTO JOBS (JOB_ID, EMPLOYER_ID, TITLE, DESCRIPTION, LOCATION, PAY_RATE, STATUS)
VALUES (JOB_SEQ.NEXTVAL, 1, 'Cleaner', 'Office cleaning staff needed for night shift', 'Delhi, NCR', 15.00, 'OPEN');

INSERT INTO JOBS (JOB_ID, EMPLOYER_ID, TITLE, DESCRIPTION, LOCATION, PAY_RATE, STATUS)
VALUES (JOB_SEQ.NEXTVAL, 1, 'Security Guard', 'Security personnel for warehouse', 'Bangalore, Karnataka', 20.00, 'OPEN');

-- Sample Workers
INSERT INTO WORKERS (WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS)
VALUES (WORKER_SEQ.NEXTVAL, 'Rahul Kumar', 'Tea Master, Bartender', '5 years in hospitality', 'AVAILABLE');

INSERT INTO WORKERS (WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS)
VALUES (WORKER_SEQ.NEXTVAL, 'Priya Sharma', 'Cleaner, Housekeeper', '3 years experience', 'AVAILABLE');

INSERT INTO WORKERS (WORKER_ID, NAME, SKILL, EXPERIENCE, AVAILABILITY_STATUS)
VALUES (WORKER_SEQ.NEXTVAL, 'Amit Singh', 'Security Guard', '7 years in security services', 'AVAILABLE');

-- Sample Logs
INSERT INTO LOGS (LOG_ID, USER_ID, ACTION)
VALUES (LOG_SEQ.NEXTVAL, 1, 'USER_SIGNUP');

INSERT INTO LOGS (LOG_ID, USER_ID, ACTION)
VALUES (LOG_SEQ.NEXTVAL, 2, 'USER_SIGNUP');

COMMIT;

-- ============================================
-- 10. VERIFY SETUP
-- ============================================

SELECT 'USERS: ' || COUNT(*) AS COUNT FROM USERS;
SELECT 'JOBS: ' || COUNT(*) AS COUNT FROM JOBS;
SELECT 'WORKERS: ' || COUNT(*) AS COUNT FROM WORKERS;
SELECT 'LOGS: ' || COUNT(*) AS COUNT FROM LOGS;

-- Test View
SELECT * FROM JOB_WORKER_REPORT;

-- ============================================
-- SETUP COMPLETE!
-- ============================================
-- Tables Created: USERS, JOBS, WORKERS, LOGS
-- Sequences: USER_SEQ, JOB_SEQ, WORKER_SEQ, LOG_SEQ
-- Trigger: TRG_JOB_UPDATE_LOG (auto-logs job updates)
-- View: JOB_WORKER_REPORT (combines jobs + workers)
-- Procedures: GET_WORKERS_BY_SKILL, CREATE_JOB_WITH_LOG
-- Indexes: For performance optimization
-- Sample Data: Loaded for testing
-- ============================================
