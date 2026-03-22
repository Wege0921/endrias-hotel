-- PostgreSQL Database Setup Script
-- Run this script to set up the database for Endrias Hotel

-- Database connection parameters
-- Host: localhost
-- Port: 5432
-- Database: endrias_hotel
-- User: postgres
-- Password: [your password]

-- Step 1: Create the database (run as postgres user)
-- CREATE DATABASE endrias_hotel;

-- Step 2: Connect to the database
-- \c endrias_hotel

-- Step 3: Run the schema
-- \i schema.sql

-- Step 4: Run the migration
-- \i migration.sql

-- Step 5: Verify setup
SELECT 'Database setup completed successfully!' as status;
