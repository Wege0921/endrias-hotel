# Database Setup Guide for Endrias Hotel

## 🚨 Quick Fix for PostgreSQL Authentication Error

The error `password authentication failed for user "postgres"` means your PostgreSQL database isn't configured properly.

### **Option 1: Set Up Database Password (Recommended)**

#### **Step 1: Set PostgreSQL User Password**
```bash
# Connect to PostgreSQL as superuser
sudo -u postgres psql postgres

# Set password for postgres user
ALTER USER postgres PASSWORD 'your_strong_password_here';

# Exit PostgreSQL
\q
```

#### **Step 2: Create .env.local File**
```bash
# Copy the example file
cp env.example .env.local

# Edit the file with your database password
nano .env.local
```

#### **Step 3: Update .env.local**
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=endrias_hotel
DB_USER=postgres
DB_PASSWORD=your_strong_password_here  # <-- UPDATE THIS

# Next.js Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Redis Configuration for caching
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h
```

### **Option 2: Create Dedicated Database User (More Secure)**

#### **Step 1: Create New Database User**
```bash
# Connect to PostgreSQL
sudo -u postgres psql postgres

# Create dedicated user for the application
CREATE USER endrias_hotel_user WITH PASSWORD 'your_app_password';

# Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE endrias_hotel TO endrias_hotel_user;

# Exit PostgreSQL
\q
```

#### **Step 2: Update .env.local with New User**
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=endrias_hotel
DB_USER=endrias_hotel_user      # <-- NEW USER
DB_PASSWORD=your_app_password  # <-- NEW PASSWORD
```

### **Option 3: Use Peer Authentication (Development Only)**

#### **Step 1: Configure PostgreSQL for Peer Authentication**
```bash
# Edit PostgreSQL configuration
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Find and change this line:
local   all             postgres                                md5
# To this (for development):
local   all             postgres                                peer

# Restart PostgreSQL
sudo systemctl restart postgresql
```

#### **Step 2: Update .env.local**
```env
# Database Configuration (no password needed for peer auth)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=endrias_hotel
DB_USER=postgres
DB_PASSWORD=  # <-- Leave empty for peer auth
```

## 🗄️ Database Schema Setup

After fixing authentication, run the database setup:

```bash
# Create database and tables
sudo -u postgres createdb endrias_hotel

# Import schema
psql -d endrias_hotel -f database/schema.sql

# Import sample data
psql -d endrias_hotel -f database/migration.sql
```

## 🔧 Testing the Connection

```bash
# Test database connection
node -e "
const { PostgreSQLDatabase } = require('./lib/postgresql');
const db = PostgreSQLDatabase.getInstance();
db.query('SELECT NOW()')
  .then(result => console.log('✅ Database connected successfully'))
  .catch(err => console.error('❌ Database connection failed:', err.message));
"
```

## 🚀 Restart Application

```bash
# Stop the current server (Ctrl+C)
# Start again
npm run dev
```

## 🔍 Troubleshooting

### **Common Issues:**
1. **Wrong Password**: Double-check the password in .env.local
2. **PostgreSQL Not Running**: `sudo systemctl status postgresql`
3. **Wrong Database Name**: Ensure `endrias_hotel` database exists
4. **Firewall Issues**: Check if port 5432 is open

### **Useful Commands:**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# List databases
sudo -u postgres psql -l

# Connect to database
sudo -u postgres psql -d endrias_hotel

# Check current users
sudo -u postgres psql -c "\du"
```

## 📋 Complete Setup Checklist

- [ ] PostgreSQL is running
- [ ] Database `endrias_hotel` exists
- [ ] Database user has correct password
- [ ] `.env.local` file exists with correct credentials
- [ ] Database schema is imported
- [ ] Sample data is imported
- [ ] Application starts without database errors

Follow these steps to resolve the PostgreSQL authentication error and get your admin dashboard working!
