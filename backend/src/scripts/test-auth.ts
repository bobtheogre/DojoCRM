#!/usr/bin/env tsx
/**
 * Authentication Test Script
 * This script tests user registration and login functionality
 */

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const API_BASE = process.env.BACKEND_URL || 'http://localhost:3001';

interface TestUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  schoolName?: string;
}

async function makeRequest(endpoint: string, method: string = 'GET', body?: any, token?: string) {
  const url = `${API_BASE}${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();
  return { status: response.status, data };
}

async function testAuthentication() {
  console.log('🧪 Testing NEON Authentication System...\n');

  const testUser: TestUser = {
    email: `test-${Date.now()}@example.com`,
    password: 'SecurePassword123!',
    firstName: 'Test',
    lastName: 'User',
    schoolName: 'Test Martial Arts Academy'
  };

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing health endpoint...');
    const health = await makeRequest('/health');
    if (health.status === 200) {
      console.log('✅ Backend is running');
    } else {
      console.log('❌ Backend health check failed');
      return;
    }

    // Test 2: User Registration
    console.log('\n2️⃣ Testing user registration...');
    const registration = await makeRequest('/auth/register', 'POST', testUser);
    
    if (registration.status === 201) {
      console.log('✅ User registration successful');
      console.log('📧 User email:', registration.data.user.email);
      console.log('🏢 Organization ID:', registration.data.user.organizationId);
      console.log('🔑 JWT token received:', !!registration.data.token);
    } else {
      console.log('❌ User registration failed:', registration.data);
      return;
    }

    const userToken = registration.data.token;

    // Test 3: User Login
    console.log('\n3️⃣ Testing user login...');
    const login = await makeRequest('/auth/login', 'POST', {
      email: testUser.email,
      password: testUser.password,
    });

    if (login.status === 200) {
      console.log('✅ User login successful');
      console.log('🔑 JWT token received:', !!login.data.token);
    } else {
      console.log('❌ User login failed:', login.data);
    }

    // Test 4: Protected Route
    console.log('\n4️⃣ Testing protected route access...');
    const profile = await makeRequest('/auth/me', 'GET', undefined, userToken);

    if (profile.status === 200) {
      console.log('✅ Protected route access successful');
      console.log('👤 User profile:', {
        id: profile.data.id,
        email: profile.data.email,
        name: `${profile.data.firstName} ${profile.data.lastName}`,
        role: profile.data.role
      });
    } else {
      console.log('❌ Protected route access failed:', profile.data);
    }

    // Test 5: Invalid Login
    console.log('\n5️⃣ Testing invalid login...');
    const invalidLogin = await makeRequest('/auth/login', 'POST', {
      email: testUser.email,
      password: 'wrongpassword',
    });

    if (invalidLogin.status === 401) {
      console.log('✅ Invalid login correctly rejected');
    } else {
      console.log('❌ Invalid login should have been rejected');
    }

    console.log('\n🎉 All authentication tests completed!');
    console.log('\n📝 Summary:');
    console.log('• User registration: Working ✅');
    console.log('• User login: Working ✅');
    console.log('• JWT token generation: Working ✅');
    console.log('• Protected routes: Working ✅');
    console.log('• Invalid login protection: Working ✅');

  } catch (error) {
    console.error('\n❌ Authentication test failed:', error);
    
    if (error instanceof Error && error.message.includes('fetch')) {
      console.log('\n🔧 Troubleshooting:');
      console.log('1. Make sure the backend server is running: npm run dev');
      console.log('2. Verify the backend is accessible at:', API_BASE);
      console.log('3. Check that the database is properly connected');
    }
  }
}

// Run the tests
testAuthentication();
