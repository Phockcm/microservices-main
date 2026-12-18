$services = @(
    @{ Name = 'discovery-server'; Port = 8761 },
    @{ Name = 'config-server'; Port = 8888 },
    @{ Name = 'driver-service'; Port = 8081 },
    @{ Name = 'delivery-service'; Port = 8082 },
    @{ Name = 'assignment-service'; Port = 8083 },
    @{ Name = 'customer-service'; Port = 8084 },
    @{ Name = 'payment-service'; Port = 8085 },
    @{ Name = 'api-gateway'; Port = 8080 }
)

function Wait-LabInfrastructure {
    $deadline = (Get-Date).AddMinutes(3)
    foreach ($url in 'http://localhost:8761/eureka/apps', 'http://localhost:8888/driver-service/default') {
        while ($true) {
            try {
                Invoke-RestMethod -Uri $url -TimeoutSec 3 -ErrorAction Stop | Out-Null
                break
            } catch {
                if ((Get-Date) -gt $deadline) { throw "Service unavailable: $url" }
                Start-Sleep -Seconds 2
            }
        }
    }
}
