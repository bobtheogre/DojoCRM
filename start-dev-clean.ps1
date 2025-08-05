# DojoCRM Development Environment Startup Script
Write-Host "🚀 Starting DojoCRM Development Environment..." -ForegroundColor Green

# Kill any existing Node.js processes
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
try {
    taskkill /f /im node.exe 2>$null
    Start-Sleep -Seconds 2
} catch {
    Write-Host "No existing processes to clean up" -ForegroundColor Gray
}

# Start the development servers
Write-Host "🖥️  Starting Backend and Frontend servers..." -ForegroundColor Blue
npm run dev:concurrent

Write-Host "✅ Development environment started!" -ForegroundColor Green
Write-Host "📡 Backend: http://localhost:3001" -ForegroundColor Cyan
Write-Host "🎨 Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "🔍 Health Check: http://localhost:3001/health" -ForegroundColor Cyan
