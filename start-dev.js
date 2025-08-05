#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Kill any existing processes on port 3001
const killPort = (port) => {
  return new Promise((resolve) => {
    const process = spawn('powershell', ['-Command', `Get-Process -Name node | Where-Object {$_.MainWindowTitle -like "*${port}*"} | Stop-Process -Force; $true`], {
      stdio: 'inherit'
    });
    process.on('close', () => resolve());
    process.on('error', () => resolve());
  });
};

async function startDevelopment() {
  console.log('🚀 Starting DojoCRM Development Environment...');
  
  // Kill any existing processes
  await killPort(3001);
  
  // Start backend
  console.log('📡 Starting Backend Server...');
  const backend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'inherit',
    shell: true
  });
  
  // Give backend time to start
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Start frontend
  console.log('🎨 Starting Frontend Server...');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: 'inherit',
    shell: true
  });
  
  // Handle cleanup
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down development servers...');
    backend.kill();
    frontend.kill();
    process.exit(0);
  });
  
  backend.on('close', (code) => {
    if (code !== 0) {
      console.error(`Backend process exited with code ${code}`);
    }
  });
  
  frontend.on('close', (code) => {
    if (code !== 0) {
      console.error(`Frontend process exited with code ${code}`);
    }
  });
}

startDevelopment().catch(console.error);
