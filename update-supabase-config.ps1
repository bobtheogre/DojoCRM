# Supabase Configuration Update Script
# Run this script after you get new credentials from Supabase Dashboard

Write-Host "🔧 DojoCRM Supabase Configuration Update" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
$envPath = ".\frontend\.env"
if (-not (Test-Path $envPath)) {
    Write-Host "❌ Frontend .env file not found!" -ForegroundColor Red
    Write-Host "Creating new .env file..." -ForegroundColor Yellow
    New-Item -Path $envPath -ItemType File -Force
}

Write-Host "📝 Please provide your new Supabase credentials:" -ForegroundColor Green
Write-Host ""

# Get new Supabase URL
$supabaseUrl = Read-Host "Enter your Supabase Project URL (https://xxx.supabase.co)"

# Validate URL format
if ($supabaseUrl -notmatch "^https://.*\.supabase\.co$") {
    Write-Host "⚠️  URL format should be: https://yourproject.supabase.co" -ForegroundColor Yellow
}

# Get new API key
$apiKey = Read-Host "Enter your Supabase Anon Key (eyJ...)"

# Validate API key format
if ($apiKey -notmatch "^eyJ.*") {
    Write-Host "⚠️  API key should start with 'eyJ'" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔄 Updating .env file..." -ForegroundColor Blue

# Create new .env content
$newEnvContent = @"
# Frontend Environment Variables - SUPABASE Configuration
VITE_SUPABASE_URL=$supabaseUrl
VITE_SUPABASE_ANON_KEY=$apiKey
VITE_API_URL=http://localhost:3001

"@

# Write to .env file
Set-Content -Path $envPath -Value $newEnvContent -Encoding UTF8

Write-Host "✅ Configuration updated successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Updated .env file contents:" -ForegroundColor Cyan
Write-Host "VITE_SUPABASE_URL=$supabaseUrl" -ForegroundColor Gray
Write-Host "VITE_SUPABASE_ANON_KEY=$($apiKey.Substring(0, 20))..." -ForegroundColor Gray
Write-Host "VITE_API_URL=http://localhost:3001" -ForegroundColor Gray
Write-Host ""

Write-Host "🚀 Next steps:" -ForegroundColor Green
Write-Host "1. Restart your development server (Ctrl+C then npm run dev)" -ForegroundColor White
Write-Host "2. The app should now connect to Supabase successfully!" -ForegroundColor White
Write-Host "3. Try visiting http://localhost:5174/login to test authentication" -ForegroundColor White
Write-Host ""

# Test the new configuration
Write-Host "🧪 Testing new configuration..." -ForegroundColor Blue
try {
    $headers = @{'apikey' = $apiKey}
    $response = Invoke-WebRequest -Uri "$supabaseUrl/auth/v1/settings" -Headers $headers -Method Get
    Write-Host "✅ Connection test successful!" -ForegroundColor Green
} catch {
    Write-Host "❌ Connection test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please double-check your credentials and try again." -ForegroundColor Yellow
}
