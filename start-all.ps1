# Script khởi động toàn bộ hệ thống A1 Express Logistics (1-click)
$ErrorActionPreference = 'Stop'
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Đảm bảo PATH & biến môi trường trỏ tới D:\DevTools
$env:JAVA_HOME = 'D:\DevTools\jdk-21'
$env:MAVEN_HOME = 'D:\DevTools\maven'
$env:ERLANG_HOME = 'D:\DevTools\erlang'
$env:RABBITMQ_HOME = 'D:\DevTools\rabbitmq'
$env:PATH = "D:\DevTools\jdk-21\bin;D:\DevTools\maven\bin;D:\DevTools\nodejs;D:\DevTools\erlang\bin;D:\DevTools\rabbitmq\sbin;$env:PATH"

function Test-Port([int]$port) {
    return $null -ne (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

Write-Host "=== 1. Kiểm tra MySQL (XAMPP :3306) ===" -ForegroundColor Cyan
if (-not (Test-Port 3306)) {
    if (Test-Path "E:\xampp\mysql\bin\mysqld.exe") {
        Write-Host "Đang khởi động MySQL XAMPP..." -ForegroundColor Yellow
        Start-Process -FilePath "E:\xampp\mysql\bin\mysqld.exe" -ArgumentList "--defaults-file=E:\xampp\mysql\bin\my.ini", "--standalone" -WindowStyle Minimized
        Start-Sleep -Seconds 3
    } else {
        Write-Warning "Không tìm thấy MySQL tại E:\xampp. Hãy bật MySQL trong XAMPP thủ công."
    }
} else {
    Write-Host "MySQL đang chạy (port 3306)." -ForegroundColor Green
}

Write-Host "=== 2. Kiểm tra RabbitMQ (:5672) ===" -ForegroundColor Cyan
if (-not (Test-Port 5672)) {
    Write-Host "Đang khởi động RabbitMQ Server..." -ForegroundColor Yellow
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c D:\DevTools\rabbitmq\sbin\rabbitmq-server.bat" -WindowStyle Minimized
    Start-Sleep -Seconds 5
} else {
    Write-Host "RabbitMQ đang chạy (port 5672)." -ForegroundColor Green
}

Write-Host "=== 3. Khởi động 5 Backend Microservices ===" -ForegroundColor Cyan
$services = @(
    @{ Name = 'driver-service'; Port = 8081 },
    @{ Name = 'delivery-service'; Port = 8082 },
    @{ Name = 'assignment-service'; Port = 8083 },
    @{ Name = 'customer-service'; Port = 8084 },
    @{ Name = 'payment-service'; Port = 8085 }
)

foreach ($svc in $services) {
    if (Test-Port $svc.Port) {
        Write-Host "$($svc.Name) (:$($svc.Port)) đã chạy sẵn." -ForegroundColor Green
    } else {
        $svcPath = Join-Path $rootDir "backend\$($svc.Name)"
        $cmd = "`$host.UI.RawUI.WindowTitle = '$($svc.Name) :$($svc.Port)'; `$env:JAVA_HOME='D:\DevTools\jdk-21'; `$env:PATH='D:\DevTools\jdk-21\bin;D:\DevTools\maven\bin;' + `$env:PATH; Set-Location '$svcPath'; mvn spring-boot:run"
        Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $cmd -WindowStyle Minimized
        Write-Host "Đã mở $($svc.Name) (:$($svc.Port))" -ForegroundColor Yellow
    }
}

Write-Host "=== 4. Khởi động Frontend (React Vite :5173) ===" -ForegroundColor Cyan
if (Test-Port 5173) {
    Write-Host "Frontend (:5173) đã chạy sẵn." -ForegroundColor Green
} else {
    $fePath = Join-Path $rootDir "frontend"
    $feCmd = "`$host.UI.RawUI.WindowTitle = 'Frontend Vite :5173'; `$env:PATH='D:\DevTools\nodejs;' + `$env:PATH; Set-Location '$fePath'; npm run dev"
    Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $feCmd -WindowStyle Minimized
    Write-Host "Đã mở Frontend (:5173)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "XONG! Các cửa sổ service đang chạy thu nhỏ dưới taskbar." -ForegroundColor Green
Write-Host "  - Frontend: http://localhost:5173"
Write-Host "  - RabbitMQ UI: http://localhost:15672 (guest / guest)"
Write-Host "  - Dừng tất cả: npm run stop (hoặc chạy stop-all.ps1)"
