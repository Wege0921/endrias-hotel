#!/bin/bash

# Redis Setup Script for Endrias Hotel
# This script sets up Redis for caching

echo "🚀 Setting up Redis for Endrias Hotel Caching..."

# Check if Redis is installed
if ! command -v redis-server &> /dev/null; then
    echo "❌ Redis is not installed. Installing Redis..."
    
    # Install Redis based on OS
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Ubuntu/Debian
        if command -v apt-get &> /dev/null; then
            sudo apt-get update
            sudo apt-get install -y redis-server
        # CentOS/RHEL
        elif command -v yum &> /dev/null; then
            sudo yum install -y redis
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            brew install redis
        else
            echo "❌ Please install Homebrew first: /bin/bash -c \"$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
            exit 1
        fi
    else
        echo "❌ Unsupported operating system. Please install Redis manually."
        echo "   Download from: https://redis.io/download"
        exit 1
    fi
fi

# Check if Redis is running
if ! redis-cli ping &> /dev/null; then
    echo "🔧 Starting Redis server..."
    
    # Start Redis based on OS
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Ubuntu/Debian
        if command -v systemctl &> /dev/null; then
            sudo systemctl start redis-server
            sudo systemctl enable redis-server
        # Older systems
        else
            sudo service redis-server start
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            brew services start redis
        else
            redis-server --daemonize yes
        fi
    fi
    
    # Wait for Redis to start
    sleep 2
fi

# Test Redis connection
if redis-cli ping &> /dev/null; then
    echo "✅ Redis is running and accessible"
else
    echo "❌ Redis failed to start. Please check the logs:"
    echo "   Ubuntu/Debian: sudo journalctl -u redis-server -f"
    echo "   macOS: brew services list"
    exit 1
fi

# Get Redis info
REDIS_VERSION=$(redis-cli server | grep 'redis_version' | cut -d: -f2 | tr -d '\r')
REDIS_MEMORY=$(redis-cli info memory | grep 'used_memory_human' | cut -d: -f2 | tr -d '\r')
REDIS_PORT=$(redis-cli config get port | tail -1 | tr -d '\r')

echo ""
echo "📊 Redis Configuration:"
echo "   Version: $REDIS_VERSION"
echo "   Port: $REDIS_PORT"
echo "   Memory Usage: $REDIS_MEMORY"
echo "   Host: localhost"

# Test Redis with sample data
echo ""
echo "🧪 Testing Redis functionality..."
redis-cli set test:cache "Redis is working!" > /dev/null
TEST_RESULT=$(redis-cli get test:cache)
if [ "$TEST_RESULT" = "Redis is working!" ]; then
    echo "✅ Redis read/write test passed"
    redis-cli del test:cache > /dev/null
else
    echo "❌ Redis read/write test failed"
    exit 1
fi

# Configure Redis for production
echo ""
echo "⚙️  Optimizing Redis configuration..."
redis-cli config set maxmemory 256mb > /dev/null
redis-cli config set maxmemory-policy allkeys-lru > /dev/null
redis-cli config set save "900 1 300 10 60 10000" > /dev/null

echo "✅ Redis configuration optimized"
echo "   - Max memory: 256MB"
echo "   - Eviction policy: allkeys-lru"
echo "   - Persistence enabled"

# Update environment variables
echo ""
echo "📝 Updating environment variables..."
if [ -f .env.local ]; then
    if ! grep -q "REDIS_HOST" .env.local; then
        echo "" >> .env.local
        echo "# Redis Configuration" >> .env.local
        echo "REDIS_HOST=localhost" >> .env.local
        echo "REDIS_PORT=6379" >> .env.local
        echo "REDIS_DB=0" >> .env.local
        echo "REDIS_PASSWORD=" >> .env.local
        echo "✅ Redis configuration added to .env.local"
    else
        echo "✅ Redis configuration already exists in .env.local"
    fi
else
    echo "⚠️  .env.local file not found. Please create it with:"
    echo "   REDIS_HOST=localhost"
    echo "   REDIS_PORT=6379"
    echo "   REDIS_DB=0"
    echo "   REDIS_PASSWORD="
fi

echo ""
echo "🎉 Redis setup completed successfully!"
echo ""
echo "📝 Next Steps:"
echo "   1. Restart your Next.js application: npm run dev"
echo "   2. Test the admin dashboard at http://localhost:3000/admin"
echo "   3. Check cache status in the Analytics tab"
echo ""
echo "🔧 Redis Management:"
echo "   - Connect to Redis: redis-cli"
echo "   - View all keys: redis-cli keys '*'"
echo "   - Monitor Redis: redis-cli monitor"
echo "   - Clear cache: redis-cli flushdb"
echo "   - Stop Redis: sudo systemctl stop redis-server (Linux) or brew services stop redis (macOS)"
echo ""
echo "📊 Cache Performance:"
echo "   - Menu data: 30 minutes TTL"
echo "   - Contact info: 1 hour TTL"
echo "   - Social links: 1 hour TTL"
echo "   - Bank accounts: 1 hour TTL"
echo "   - Developer info: 24 hours TTL"
echo "   - Analytics data: 5 minutes TTL"
echo ""
echo "🚀 Your Endrias Hotel admin dashboard now has Redis caching!"
