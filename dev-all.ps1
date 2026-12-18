# Khởi động toàn bộ hệ thống trong 1 terminal VS Code (nhấn Ctrl+C để dừng tất cả)
$ErrorActionPreference = 'Continue'
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$env:JAVA_HOME = 'D:\DevTools\jdk-21'
$env:MAVEN_HOME = 'D:\DevTools\maven'
$env:ERLANG_HOME = 'D:\DevTools\erlang'
$env:RABBITMQ_HOME = 'D:\DevTools\rabbitmq'
$env:PATH = "D:\DevTools\jdk-21\bin;D:\DevTools\maven\bin;D:\DevTools\nodejs;D:\DevTools\erlang\bin;D:\DevTools\rabbitmq\sbin;$env:PATH"

$startedApps = New-Object System.Collections.Generic.List[System.Diagnostics.Process]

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

    # Spring Boot creates missing schemas. Never import the sample dataset on startup.

    # 2. RabbitMQ
    if (-not (Test-Port 5672)) {
        Write-Host "[2/4] Đang bật RabbitMQ Server (:5672 / :15672)..." -ForegroundColor Yellow
        Start-Process -FilePath "cmd.exe" -ArgumentList "/c D:\DevTools\rabbitmq\sbin\rabbitmq-server.bat" -WindowStyle Hidden
        [void](Wait-Port 5672 20)
        # Leave shared RabbitMQ running when the UI exits.
    } else {
        Write-Host "[2/4] RabbitMQ (:5672) đã sẵn sàng." -ForegroundColor Green
    }

    . (Join-Path $rootDir "backend\services.ps1")
    foreach ($port in @($services.Port) + 5173) {
        if (Test-Port $port) { throw "Port $port already in use. Stop the previous instance first." }
    }
    if (!(Test-Port 3306) -or !(Test-Port 5672)) { throw 'MySQL or RabbitMQ unavailable' }
    if (!(Test-Path "$rootDir\frontend\node_modules")) {
        & npm.cmd --prefix "$rootDir\frontend" ci
        if ($LASTEXITCODE) { throw 'npm ci failed' }
    }
    & mvn.cmd -q -f "$rootDir\backend\pom.xml" package
    if ($LASTEXITCODE) { throw 'Maven build failed' }
    $credential = Join-Path $env:LOCALAPPDATA 'A1Express\admin.txt'
    if (!$env:A1_ADMIN_PASSWORD -and !(Test-Path $credential)) {
        New-Item -ItemType Directory -Force (Split-Path $credential) | Out-Null
        [IO.File]::WriteAllText($credential, [guid]::NewGuid().ToString('N'))
    }
    Write-Host "[3/4] Đang khởi động 8 Spring Boot services (8761, 8888, 8081-8085, 8080) ở chế độ nền..." -ForegroundColor Yellow

    foreach ($svc in $services) {
        if (-not (Test-Port $svc.Port)) {
            $svcPath = Join-Path $rootDir "backend\$($svc.Name)"
            $logDir = Join-Path $svcPath "logs"
            if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
            $outLog = Join-Path $logDir "console.log"
            $errLog = Join-Path $logDir "console-err.log"

            $initialPassword = $env:A1_ADMIN_PASSWORD
            if ($svc.Name -eq 'api-gateway' -and !$initialPassword) {
                $env:A1_ADMIN_PASSWORD = [IO.File]::ReadAllText($credential).Trim()
                Write-Host "Admin: admin (initial password: $credential)"
            }
            $app = Start-Process -FilePath "java.exe" -PassThru -ErrorAction Stop `
                -ArgumentList "-Xmx256m -XX:ActiveProcessorCount=2 -jar target/$($svc.Name)-0.0.1-SNAPSHOT.jar" `
                -WorkingDirectory $svcPath `
                -RedirectStandardOutput $outLog `
                -RedirectStandardError $errLog `
                -WindowStyle Hidden

            $env:A1_ADMIN_PASSWORD = $initialPassword
            $startedApps.Add($app)
            Write-Host "      -> $($svc.Name) (:$($svc.Port))" -ForegroundColor DarkCyan
            Start-Sleep -Milliseconds 350
        } else {
            Write-Host "      -> $($svc.Name) (:$($svc.Port)) đã chạy sẵn." -ForegroundColor Green
        }
        if ($svc.Name -eq 'config-server') { Wait-LabInfrastructure }
    }

    foreach ($svc in $services) {
        if (!(Wait-Port $svc.Port 90)) { throw "Check backend/$($svc.Name)/logs/console.log" }
    }
    $ready = $false
    for ($i = 0; $i -lt 45; $i++) {
        try {
            $apps = (Invoke-RestMethod http://127.0.0.1:8761/eureka/apps -Headers @{Accept='application/json'} -TimeoutSec 3).applications.application
            $missing = $services | Where-Object { $_.Port -in 8081..8085 -and $_.Name -notin $apps.name }
            if (!$missing) {
                Invoke-RestMethod http://127.0.0.1:8080/api/test/driver -TimeoutSec 4 -ErrorAction Stop | Out-Null
                $ready = $true
                break
            }
        } catch {}
        Start-Sleep 2
    }
    if (!$ready) { throw 'Gateway or Eureka not ready. Check backend logs.' }
    # 4. Frontend (chạy foreground để Ctrl+C dừng toàn bộ)
    Write-Host "[4/4] Đang khởi động Frontend Vite (:5173)..." -ForegroundColor Cyan
    Write-Host ""

    & "D:\DevTools\nodejs\npm.cmd" --prefix (Join-Path $rootDir "frontend") run dev
}
finally {
    Write-Host ""
    Write-Host "=== Đang dừng các Microservices & Frontend... ===" -ForegroundColor Yellow
    foreach ($app in $startedApps) {
        if (!$app.HasExited) { Stop-Process -Id $app.Id -ErrorAction SilentlyContinue }
    }
    Write-Host "Đã dừng ứng dụng. MySQL và RabbitMQ vẫn sẵn sàng." -ForegroundColor Green
}
