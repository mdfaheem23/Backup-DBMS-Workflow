# Oracle Database Setup Guide

## The Problem

You're seeing this error:
```
NJS-503: connection to host 127.0.0.1 port 1521 could not be established
```

This means **Oracle Database is not running** on your computer.

## Solutions

### Option 1: Start Your Existing Oracle Database

If you already have Oracle Database installed:

1. **Windows:**
   - Open Services (Run → `services.msc`)
   - Find "OracleServiceXE" or similar
   - Right-click → Start

2. **macOS/Linux:**
   ```bash
   # Start Oracle Database
   sudo systemctl start oracle-xe
   # or
   sudo service oracle-xe start
   ```

3. **Verify it's running:**
   ```bash
   lsof -i :1521
   # Should show Oracle listening on port 1521
   ```

### Option 2: Install Oracle Database XE (Express Edition)

1. **Download Oracle Database XE:**
   - Visit: https://www.oracle.com/database/technologies/xe-downloads.html
   - Download Oracle Database 21c Express Edition
   - Install following the setup wizard

2. **After installation:**
   - Default port: 1521
   - Default service: XEPDB1
   - Set password for SYS/SYSTEM accounts

3. **Create the BACKUP_APP user:**
   ```sql
   -- Connect as SYSTEM user
   sqlplus system/your_password@localhost:1521/XEPDB1
   
   -- Create user
   CREATE USER backup_app IDENTIFIED BY faheem123;
   
   -- Grant privileges
   GRANT CONNECT, RESOURCE, DBA TO backup_app;
   GRANT CREATE SESSION TO backup_app;
   GRANT CREATE TABLE TO backup_app;
   GRANT CREATE SEQUENCE TO backup_app;
   GRANT CREATE TRIGGER TO backup_app;
   GRANT CREATE VIEW TO backup_app;
   GRANT CREATE PROCEDURE TO backup_app;
   
   -- Verify
   SELECT username FROM all_users WHERE username = 'BACKUP_APP';
   ```

4. **Run the setup script:**
   ```bash
   sqlplus backup_app/faheem123@localhost:1521/XEPDB1 @database/setup.sql
   ```

### Option 3: Use Docker (Easiest)

If you have Docker installed:

```bash
# Pull Oracle XE image
docker pull container-registry.oracle.com/database/express:21.3.0-xe

# Run Oracle Database
docker run -d \
  --name oracle-xe \
  -p 1521:1521 \
  -e ORACLE_PWD=faheem123 \
  container-registry.oracle.com/database/express:21.3.0-xe

# Wait for database to start (2-3 minutes)
docker logs -f oracle-xe

# Create user and run setup
docker exec -it oracle-xe sqlplus sys/faheem123@XEPDB1 as sysdba

# Then run the SQL commands from Option 2
```

### Option 4: Use Alternative Database (Quick Testing)

If you don't want to set up Oracle, you can modify the app to use PostgreSQL or SQLite instead. However, this requires code changes and won't demonstrate Oracle-specific features.

## Verify Database Connection

Once your database is running:

1. **Test connection in your terminal:**
   ```bash
   sqlplus backup_app/faheem123@localhost:1521/XEPDB1
   ```

2. **Test from your web app:**
   - Navigate to: http://localhost:3000/api/health
   - You should see: `{"status":"healthy","database":"connected"}`

3. **Check tables were created:**
   ```sql
   SELECT table_name FROM user_tables;
   -- Should show: USERS, JOBS, WORKERS, LOGS
   ```

## Environment Variables

Make sure `.env.local` exists with:

```env
ORACLE_USER=backup_app
ORACLE_PASSWORD=faheem123
ORACLE_CONNECT_STRING=localhost:1521/XEPDB1
JWT_SECRET=your-secret-key-change-in-production
```

## Common Issues

### "ORA-01017: invalid username/password"
- The backup_app user doesn't exist
- Run the CREATE USER commands from Option 2

### "ORA-12154: TNS:could not resolve the connect identifier"
- Wrong service name
- Check with: `lsnrctl status`
- Service should be XEPDB1 (or adjust ORACLE_CONNECT_STRING)

### Port 1521 already in use
- Another service is using the port
- Change Oracle port or stop the conflicting service

## Next Steps

1. Get Oracle Database running (choose one option above)
2. Create the backup_app user with proper privileges
3. Run the setup script: `database/setup.sql`
4. Restart your Next.js app: `npm run dev`
5. Try signing up again!

## Need Help?

Check the Oracle Database logs:
- **Docker:** `docker logs oracle-xe`
- **Windows:** Check Event Viewer
- **Linux:** `/opt/oracle/diag/rdbms/`

Test API health endpoint:
- http://localhost:3000/api/health
