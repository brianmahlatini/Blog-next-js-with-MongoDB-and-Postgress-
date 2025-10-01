#!/bin/bash

echo "🧪 Testing Authentication Flow"
echo "================================="

# Test 1: Database Connection
echo "1. Testing database connection..."
DB_RESPONSE=$(curl -s http://localhost:3000/api/test-db)
echo $DB_RESPONSE | jq '.success'

# Test 2: Login
echo -e "\n2. Testing login..."
LOGIN_RESPONSE=$(curl -s -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@blogplatform.com","password":"admin123"}')

echo $LOGIN_RESPONSE | jq '.success'

# Test 3: Check auth token
echo -e "\n3. Checking auth token..."
cat cookies.txt

# Test 4: Test server-side auth
echo -e "\n4. Testing server-side authentication..."
curl -s -b cookies.txt http://localhost:3000/api/test-auth | jq '.success'

# Test 5: Test client-side auth
echo -e "\n5. Testing client-side authentication..."
curl -s -b cookies.txt http://localhost:3000/api/auth/me | jq '.id'

# Test 6: Test admin dashboard access
echo -e "\n6. Testing admin dashboard access..."
curl -s -L -b cookies.txt http://localhost:3000/admin | grep -o "Admin Dashboard\|/login" | head -1

echo -e "\n✅ Authentication flow test completed!"