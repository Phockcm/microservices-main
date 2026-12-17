# Khởi động toàn bộ hệ thống trong 1 terminal VS Code (nhấn Ctrl+C để dừng tất cả)
$ErrorActionPreference = 'Continue'
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$env:JAVA_HOME = 'D:\DevTools\jdk-21'
$env:MAVEN_HOME = 'D:\DevTools\maven'
$env:ERLANG_HOME = 'D:\DevTools\erlang'
$env:RABBITMQ_HOME = 'D:\DevTools\rabbitmq'
$env:PATH = "D:\DevTools\jdk-21\bin;D:\DevTools\maven\bin;D:\DevTools\nodejs;D:\DevTools\erlang\bin;D:\DevTools\rabbitmq\sbin;$env:PATH"

$startedPorts = New-Object System.Collections.Generic.List[int]

function Test-Port([int]$port) {
    return $null -ne (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

function Wait-Port([int]$port, [int]$maxSec = 15) {
    for ($i = 0; $i -lt $maxSec; $i++) {
        if (Test-Port $port) { return $true }
        Start-Sleep -Seconds 1
    }
    return $false
}

function Stop-ByPorts([int[]]$ports) {
    foreach ($p in $ports) {
        $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            try {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
            } catch {}
        }
    }
}

try {
    Write-Host ""
    Write-Host "=== A1 Express Logistics — Khởi động toàn hệ thống ===" -ForegroundColor Cyan

    # 1. MySQL (XAMPP)
    if (-not (Test-Port 3306)) {
        if (Test-Path "E:\xampp\mysql\bin\mysqld.exe") {
            Write-Host "[1/4] Đang bật MySQL XAMPP (:3306)..." -ForegroundColor Yellow
            Start-Process -FilePath "E:\xampp\mysql\bin\mysqld.exe" -ArgumentList "--defaults-file=E:\xampp\mysql\bin\my.ini", "--standalone" -WindowStyle Hidden
            [void](Wait-Port 3306 12)
        } else {
            Write-Warning "Không tìm thấy MySQL tại E:\xampp. Hãy bật MySQL thủ công."
        }
    } else {
        Write-Host "[1/4] MySQL XAMPP (:3306) đã sẵn sàng." -ForegroundColor Green
    }

    # Tự động nạp 5 database nếu chưa có driver_db
    if ((Test-Port 3306) -and (Test-Path "E:\xampp\mysql\bin\mysql.exe")) {
        $hasDb = & "E:\xampp\mysql\bin\mysql.exe" -h 127.0.0.1 -P 3306 -u root -N -s -e "SHOW DATABASES LIKE 'driver_db';" 2>$null
        if (-not $hasDb) {
            Write-Host "      Chưa có database, đang chạy migrate tự động..." -ForegroundColor Yellow
            & node (Join-Path $rootDir "database\mysql-xampp\migrate.mjs")
        }
    }

    # 2. RabbitMQ
    if (-not (Test-Port 5672)) {
        Write-Host "[2/4] Đang bật RabbitMQ Server (:5672 / :15672)..." -ForegroundColor Yellow
        Start-Process -FilePath "cmd.exe" -ArgumentList "/c D:\DevTools\rabbitmq\sbin\rabbitmq-server.bat" -WindowStyle Hidden
        [void](Wait-Port 5672 20)
        $startedPorts.Add(5672)
        $startedPorts.Add(15672)
    } else {
        Write-Host "[2/4] RabbitMQ (:5672) đã sẵn sàng." -ForegroundColor Green
    }

    # 3. 5 Backend Microservices
    Write-Host "[3/4] Đang khởi động 5 Microservices (8081-8085) ở chế độ nền..." -ForegroundColor Yellow
    $services = @(
        @{ Name = 'driver-service'; Port = 8081 },
        @{ Name = 'delivery-service'; Port = 8082 },
        @{ Name = 'assignment-service'; Port = 8083 },
        @{ Name = 'customer-service'; Port = 8084 },
        @{ Name = 'payment-service'; Port = 8085 }
    )

    foreach ($svc in $services) {
        if (-not (Test-Port $svc.Port)) {
            $svcPath = Join-Path $rootDir "backend\$($svc.Name)"
            $logDir = Join-Path $svcPath "logs"
            if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
            $outLog = Join-Path $logDir "console.log"
            $errLog = Join-Path $logDir "console-err.log"

            Start-Process -FilePath "D:\DevTools\maven\bin\mvn.cmd" `
                -ArgumentList "spring-boot:run" `
                -WorkingDirectory $svcPath `
                -RedirectStandardOutput $outLog `
                -RedirectStandardError $errLog `
                -WindowStyle Hidden

            $startedPorts.Add($svc.Port)
            Write-Host "      -> $($svc.Name) (:$($svc.Port))" -ForegroundColor DarkCyan
            Start-Sleep -Seconds 2
        } else {
            Write-Host "      -> $($svc.Name) (:$($svc.Port)) đã chạy sẵn." -ForegroundColor Green
        }
    }

    # 4. Frontend (chạy foreground để Ctrl+C dừng toàn bộ)
    Write-Host "[4/4] Đang khởi động Frontend Vite (:5173)..." -ForegroundColor Cyan
    Write-Host "      (Các Backend đang boot mất ~10-20s. Nhấn Ctrl+C để dừng toàn bộ hệ thống)" -ForegroundColor DarkGray
    Write-Host ""

    & "D:\DevTools\nodejs\npm.cmd" --prefix (Join-Path $rootDir "frontend") run dev
}
finally {
    Write-Host ""
    Write-Host "=== Đang dừng các Microservices & Frontend... ===" -ForegroundColor Yellow
    Stop-ByPorts @(5173, 8081, 8082, 8083, 8084, 8085)
    if ($startedPorts.Contains(5672)) {
        Stop-ByPorts @(5672, 15672)
    }
    Write-Host "Đã dừng sạch toàn bộ tiến trình." -ForegroundColor Green
}
