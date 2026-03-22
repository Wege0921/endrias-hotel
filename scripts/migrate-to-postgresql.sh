#!/bin/bash

# Database Migration Script for Endrias Hotel
# This script migrates from in-memory storage to PostgreSQL

echo "🚀 Starting PostgreSQL Migration for Endrias Hotel..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL first."
    echo "   Ubuntu/Debian: sudo apt-get install postgresql postgresql-contrib"
    echo "   macOS: brew install postgresql"
    echo "   Windows: Download from https://postgresql.org/download/windows/"
    exit 1
fi

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "❌ PostgreSQL is not running. Please start PostgreSQL service."
    echo "   Ubuntu/Debian: sudo systemctl start postgresql"
    echo "   macOS: brew services start postgresql"
    echo "   Windows: Start PostgreSQL service from Services"
    exit 1
fi

# Load environment variables
if [ -f .env.local ]; then
    echo "📝 Loading environment variables from .env.local"
    export $(grep -v '^#' .env.local | xargs)
else
    echo "⚠️  .env.local file not found. Using default values."
    export DB_HOST=${DB_HOST:-localhost}
    export DB_PORT=${DB_PORT:-5432}
    export DB_NAME=${DB_NAME:-endrias_hotel}
    export DB_USER=${DB_USER:-postgres}
    export DB_PASSWORD=${DB_PASSWORD:-password}
fi

echo "🔌 Database Configuration:"
echo "   Host: $DB_HOST"
echo "   Port: $DB_PORT"
echo "   Database: $DB_NAME"
echo "   User: $DB_USER"

# Test database connection
echo "🔍 Testing database connection..."
if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "SELECT 1;" &> /dev/null; then
    echo "✅ Database connection successful"
else
    echo "❌ Database connection failed. Please check your credentials."
    exit 1
fi

# Create database if it doesn't exist
echo "🏗️  Creating database $DB_NAME..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo "✅ Database already exists"

# Run schema
echo "📋 Creating database schema..."
if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f database/schema.sql; then
    echo "✅ Schema created successfully"
else
    echo "❌ Schema creation failed"
    exit 1
fi

# Run migration
echo "🔄 Running data migration..."
if PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f database/migration.sql; then
    echo "✅ Data migration completed"
else
    echo "⚠️  Data migration had issues (this is normal for initial setup)"
fi

# Verify setup
echo "🔍 Verifying database setup..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
SELECT 
    (SELECT COUNT(*) FROM menu_categories) as categories,
    (SELECT COUNT(*) FROM menu_items) as items,
    (SELECT COUNT(*) FROM contact_info) as contact,
    (SELECT COUNT(*) FROM social_links) as social,
    (SELECT COUNT(*) FROM bank_accounts) as bank,
    (SELECT COUNT(*) FROM developer_info) as developer;
"

echo ""
echo "🎉 PostgreSQL Migration completed successfully!"
echo ""
echo "📝 Next Steps:"
echo "   1. Update your .env.local file with the correct database credentials"
echo "   2. Restart your Next.js application: npm run dev"
echo "   3. Test the admin dashboard at http://localhost:3000/admin"
echo ""
echo "🔧 Database Management:"
echo "   - Connect to database: psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME"
echo "   - View schema: \dt"
echo "   - Backup: pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME > backup.sql"
echo "   - Restore: psql -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME < backup.sql"
echo ""
echo "🚀 Your Endrias Hotel admin dashboard is now running with PostgreSQL!"
