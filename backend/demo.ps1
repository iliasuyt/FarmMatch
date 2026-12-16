param([ValidateRange(1, 65535)][int]$Port = 8080)

$ErrorActionPreference = 'Stop'
$api = "http://127.0.0.1:$Port/api"
$run = [guid]::NewGuid().ToString('N').Substring(0, 8)
$demoPassword = 'Demo-' + [guid]::NewGuid().ToString('N')
$accounts = @(
    @{ name = 'Demo A'; animal = 'Bruno'; breed = 'Belgisch witblauw'; photo = 'belgian-blue'; sex = 'Mannelijk'; location = 'Bertem'; email = "demo-a-$run@example.test" },
    @{ name = 'Demo B'; animal = 'Bella'; breed = 'Holstein'; photo = 'holstein'; sex = 'Vrouwelijk'; location = 'Leuven'; email = "demo-b-$run@example.test" }
)

function Send-DemoJson($path, $body, $headers = @{}) {
    $json = ConvertTo-Json -InputObject $body -Depth 4
    Invoke-RestMethod -Uri "$api$path" -Method Post -Headers $headers -ContentType 'application/json; charset=utf-8' -Body $json
}

foreach ($account in $accounts) {
    $profile = @{
        email = $account.email; name = $account.name; farmName = "Hoeve $($account.name) $run"
        location = $account.location; region = 'Vlaams-Brabant'; searchRegion = $null
    }
    Send-DemoJson '/auth/register' @{ profile = $profile; password = $demoPassword } | Out-Null
    $session = Send-DemoJson '/auth/login' @{ email = $account.email; password = $demoPassword }
    $headers = @{ Authorization = "Bearer $($session.token)" }
    Send-DemoJson '/animals' @{
        name = "$($account.animal) $run"; breed = $account.breed; sex = $account.sex
        age = 3; weight = 720; health = 'Goed'; vaccinated = $true; photo = $account.photo
        purpose = 'Fokkerij'; status = 'active'; description = 'Fictief dier voor de lokale FarmMatch-demonstratie.'
    } $headers | Out-Null
    Invoke-RestMethod -Uri "$api/auth/logout" -Method Post -Headers $headers | Out-Null
    Write-Output "$($account.name)  $($account.email)  $($account.animal) $run"
}
Write-Output "Tijdelijk wachtwoord voor beide fictieve accounts: $demoPassword"
