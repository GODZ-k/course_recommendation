#!/bin/bash

# Course Management System Setup Script

echo "🚀 Setting up Course Management System..."

# Create environment files
echo "📝 Creating environment files..."

# Auth service environment
cat > apps/auth/.env << EOF
MONGODB_URI=mongodb://admin:password123@localhost:27017/coursemanagement?authSource=admin
AUTH_TOKEN_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
AUTH_TOKEN_EXPIRY=24h
PORT=3001
NODE_ENV=development
EOF

# Course service environment
cat > apps/course/.env << EOF
MONGODB_URI=mongodb://admin:password123@localhost:27017/coursemanagement?authSource=admin
REDIS_HOST=localhost
REDIS_PORT=6379
ELASTICSEARCH_URL=http://localhost:9200
AUTH_TOKEN_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
PORT=3002
NODE_ENV=development
EOF

# Recommendation service environment
cat > apps/recommendation/.env << EOF
MONGODB_URI=mongodb://admin:password123@localhost:27017/coursemanagement?authSource=admin
GEMINI_API_KEY=your-gemini-api-key-here
AUTH_TOKEN_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
PORT=3003
NODE_ENV=development
EOF

echo "✅ Environment files created!"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build all services
echo "🔨 Building services..."
npm run build

echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update the GEMINI_API_KEY in apps/recommendation/.env with your actual API key"
echo "2. Change the AUTH_TOKEN_SECRET_KEY in all .env files for production"
echo "3. Start the services with: docker-compose up -d"
echo "4. Or run individual services with: npm run dev in each app directory"
echo ""
echo "🌐 Service URLs:"
echo "- Auth Service: http://localhost:3001"
echo "- Course Service: http://localhost:3002"
echo "- Recommendation Service: http://localhost:3003"
echo "- Nginx Proxy: http://localhost:80"
echo ""
echo "📊 Admin Login:"
echo "- Email: admin@example.com"
echo "- Password: password"
