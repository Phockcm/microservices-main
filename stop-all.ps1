# Script dừng toàn bộ Microservices, Frontend, RabbitMQ và MySQL
$ports = @(5173, 8761, 8888, 8080, 8081, 8082, 8083, 8084, 8085, 5672, 15672)

foreach ($p in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        try {
            Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
            Write-Host "Đã dừng tiến trình trên port $p (PID $($c.OwningProcess))" -ForegroundColor Yellow
        } catch {}
    }
}

Write-Host "Đã dừng toàn bộ các service." -ForegroundColor Green
