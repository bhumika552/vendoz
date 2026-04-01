cd 'c:\xampp\htdocs\Vendoz\backend'; npm run dev &
$backendPid = $?
Start-Sleep -Seconds 3

cd 'c:\xampp\htdocs\Vendoz\frontend'; npm run dev &
$frontendPid = $?
Start-Sleep -Seconds 3

Write-Host "Backend and Frontend running!"
Write-Host "Frontend: http://localhost:3001"
Write-Host "Backend: http://localhost:3000"
Write-Host "Keep this window open!"
