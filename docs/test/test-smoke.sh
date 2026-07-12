#!/bin/bash
# SIMENTA - Quick Smoke Test Script
# Run this after applying fixes to verify basic functionality

set -e  # Exit on error

echo "🔍 SIMENTA Smoke Test Suite"
echo "=========================="
echo ""

# Test 1: Syntax validation
echo "✓ Test 1: JavaScript Syntax Validation"
node -c app.js
node -c controllers/adminController.js
node -c controllers/authController.js
node -c utils/taskTime.js
echo "  ✅ All files have valid syntax"
echo ""

# Test 2: Check .env exists
echo "✓ Test 2: Environment Configuration"
if [ ! -f .env ]; then
    echo "  ❌ .env file not found!"
    exit 1
fi

if ! grep -q "SESSION_SECRET" .env; then
    echo "  ❌ SESSION_SECRET not found in .env!"
    exit 1
fi

echo "  ✅ .env file exists and has SESSION_SECRET"
echo ""

# Test 3: Check Docker status
echo "✓ Test 3: Docker Services"
if docker compose ps | grep -q "Up"; then
    echo "  ✅ Docker services are running"
else
    echo "  ⚠️  Docker services not running - starting them..."
    docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
    sleep 5
fi
echo ""

# Test 4: Check app responds
echo "✓ Test 4: HTTP Response"
if curl -f -s -o /dev/null http://localhost:3000; then
    echo "  ✅ App responds on port 3000"
else
    echo "  ❌ App not responding on port 3000"
    echo "  Check logs: docker compose logs app"
    exit 1
fi
echo ""

# Test 5: Check security headers
echo "✓ Test 5: Security Headers"
HEADERS=$(curl -s -I http://localhost:3000)

if echo "$HEADERS" | grep -q "X-Frame-Options"; then
    echo "  ✅ X-Frame-Options header present (Helmet active)"
else
    echo "  ⚠️  X-Frame-Options header missing"
fi

if echo "$HEADERS" | grep -q "X-Content-Type-Options"; then
    echo "  ✅ X-Content-Type-Options header present"
else
    echo "  ⚠️  X-Content-Type-Options header missing"
fi
echo ""

# Test 6: Check database connection
echo "✓ Test 6: Database Connection"
if docker compose exec -T db mysql -u root -p${MYSQL_DATABASE_PASSWORD:-password} -e "SELECT 1;" simenta > /dev/null 2>&1; then
    echo "  ✅ Database connection successful"
else
    echo "  ⚠️  Database connection failed (check credentials)"
fi
echo ""

echo "=========================="
echo "✅ Smoke tests completed!"
echo ""
echo "Next steps:"
echo "1. Run manual tests (see QUICK-START-GUIDE.md)"
echo "2. Complete Phase 0 manual fixes if not done"
echo "3. Test critical paths manually"
