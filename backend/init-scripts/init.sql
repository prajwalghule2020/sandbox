-- ============================================
-- PostgreSQL Sandbox Init Script
-- Runs automatically on first container boot
-- ============================================

-- 1. Lock down the public schema
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

-- 2. Create a restricted execution role
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'sandbox_user') THEN
        CREATE ROLE sandbox_user LOGIN PASSWORD 'strongpassword';
    END IF;
END
$$;

-- 3. Safety timeouts for sandbox_user
ALTER ROLE sandbox_user SET statement_timeout = '5s';
ALTER ROLE sandbox_user SET lock_timeout = '2s';
ALTER ROLE sandbox_user SET idle_in_transaction_session_timeout = '5s';

-- 4. Grant sandbox_user CONNECT only (no CREATE DB, no SUPERUSER)
GRANT CONNECT ON DATABASE training_db TO sandbox_user;

-- 5. Revoke sandbox_user access to public schema
REVOKE ALL ON SCHEMA public FROM sandbox_user;
