#!/bin/bash

# Database Setup Script for Endrias Hotel
# This script helps configure PostgreSQL for the application

echo "🗄️  Endrias Hotel Database Setup"
echo "=================================="

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install it first:"
    echo "   sudo apt-get update"
    echo "   sudo apt-get install postgresql postgresql-contrib"
    exit 1
fi

echo "✅ PostgreSQL is installed"

# Check if PostgreSQL is running
if ! systemctl is-active --quiet postgresql; then
    echo "❌ PostgreSQL is not running. Starting it..."
    sudo systemctl start postgresql
    sleep 3
fi

echo "✅ PostgreSQL is running"

# Ask user for setup preference
echo ""
echo "Choose setup option:"
echo "1) Set password for existing postgres user (easiest)"
echo "2) Create new dedicated database user (more secure)"
echo "3) Use peer authentication (development only)"
read -p "Enter choice (1-3): " choice

case $choice in
    1)
        echo ""
        echo "🔐 Setting password for postgres user..."
        read -s -p "Enter new password for postgres user: " db_password
        
        if [ -z "$db_password" ]; then
            echo "❌ Password cannot be empty"
            exit 1
        fi
        
        # Set the password
        sudo -u postgres psql -c "ALTER USER postgres PASSWORD '$db_password';"
        
        if [ $? -eq 0 ]; then
            echo "✅ Password set successfully"
        else
            echo "❌ Failed to set password"
            exit 1
        fi
        
        # Create .env.local file
        cat > .env.local << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=endrias_hotel
DB_USER=postgres
DB_PASSWORD=$db_password

# Next.js Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Redis Configuration for caching
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-$(date +%s)
JWT_EXPIRES_IN=24h
EOF
        ;;
        
    2)
        echo ""
        echo "👥 Creating new database user..."
        read -p "Enter username for new user: " db_user
        read -s -p "Enter password for new user: " db_password
        
        if [ -z "$db_user" ] || [ -z "$db_password" ]; then
            echo "❌ Username and password cannot be empty"
            exit 1
        fi
        
        # Create new user
        sudo -u postgres psql -c "CREATE USER $db_user WITH PASSWORD '$db_password';"
        
        if [ $? -eq 0 ]; then
            echo "✅ User '$db_user' created successfully"
        else
            echo "❌ Failed to create user"
            exit 1
        fi
        
        # Grant permissions
        sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE endrias_hotel TO $db_user;"
        
        # Create .env.local file
        cat > .env.local << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=endrias_hotel
DB_USER=$db_user
DB_PASSWORD=$db_password

# Next.js Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Redis Configuration for caching
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-$(date +%s)
JWT_EXPIRES_IN=24h
EOF
        ;;
        
    3)
        echo ""
        echo "🔓 Configuring peer authentication..."
        
        # Configure pg_hba.conf for peer authentication
        sudo sed -i 's/local   all             postgres                                md5/local   all             postgres                                peer/g' /etc/postgresql/*/main/pg_hba.conf
        
        # Restart PostgreSQL
        sudo systemctl restart postgresql
        sleep 3
        
        # Create .env.local file
        cat > .env.local << EOF
# Database Configuration (peer authentication)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=endrias_hotel
DB_USER=postgres
DB_PASSWORD=

# Next.js Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Redis Configuration for caching
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-$(date +%s)
JWT_EXPIRES_IN=24h
EOF
        ;;
        
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

# Create database if it doesn't exist
echo ""
echo "🗄️  Setting up database..."
sudo -u postgres createdb endrias_hotel 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Database 'endrias_hotel' created"
else
    echo "ℹ️  Database 'endrias_hotel' already exists"
fi

# Import schema if needed
if [ -f "database/schema.sql" ]; then
    echo "📋 Importing database schema..."
    sudo -u postgres psql -d endrias_hotel -f database/schema.sql
    
    if [ $? -eq 0 ]; then
        echo "✅ Schema imported successfully"
    else
        echo "❌ Failed to import schema"
        exit 1
    fi
else
    echo "❌ Schema file not found at database/schema.sql"
    exit 1
fi

# Import sample data if needed
if [ -f "database/migration.sql" ]; then
    echo "📊 Importing sample data..."
    sudo -u postgres psql -d endrias_hotel -f database/migration.sql
    
    if [ $? -eq 0 ]; then
        echo "✅ Sample data imported successfully"
    else
        echo "❌ Failed to import sample data"
        exit 1
    fi
else
    echo "❌ Migration file not found at database/migration.sql"
    exit 1
fi

# Test database connection
echo ""
echo "🧪 Testing database connection..."
node -e "
const { PostgreSQLDatabase } = require('./lib/postgresql');
const db = PostgreSQLDatabase.getInstance();
db.query('SELECT NOW()')
  .then(result => {
    console.log('✅ Database connection successful!');
    console.log('📅 Current time:', result.rows[0].now);
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });
"

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 Database setup completed successfully!"
    echo ""
    echo "📝 .env.local file has been created with your database configuration"
    echo "🚀 You can now start the application with: npm run dev"
else
    echo ""
    echo "❌ Database connection test failed"
    echo "Please check your PostgreSQL configuration"
    exit 1
fi

echo ""
echo "🔧 Setup complete! Your .env.local file contains:"
echo "----------------------------------------"
cat .env.local | grep -E "(DB_|JWT_)" | head -10
echo "----------------------------------------"
