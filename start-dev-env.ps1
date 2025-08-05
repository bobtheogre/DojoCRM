# Start the .NET Backend API
Write-Host "Starting the .NET backend API in a new window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting backend...'; cd i:\\Programming\\DojoCRM; dotnet run --project src/DojoCRM.Api/DojoCRM.Api.csproj"

# Start the Vite Frontend
Write-Host "Starting the Vite frontend development server in a new window..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting frontend...'; cd i:\\Programming\\DojoCRM\\frontend; npm run dev"

Write-Host "Both development servers are starting in separate windows."
