$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot

$addresses = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
  Where-Object { $_.OperationalStatus -eq [System.Net.NetworkInformation.OperationalStatus]::Up } |
  ForEach-Object { $_.GetIPProperties().UnicastAddresses } |
  Where-Object { $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork } |
  ForEach-Object { $_.Address.IPAddressToString } |
  Where-Object { $_ -ne '127.0.0.1' -and -not $_.StartsWith('169.254.') }
$ipv4 = $addresses | Where-Object { $_ -match '^192\.168\.' -or $_ -match '^10\.' -or $_ -match '^172\.(1[6-9]|2[0-9]|3[01])\.' } | Select-Object -First 1
if (-not $ipv4) { $ipv4 = $addresses | Select-Object -First 1 }
if (-not $ipv4) {
  throw 'Não encontrei uma conexão de rede ativa com gateway. Conecte o computador ao Wi-Fi ou à rede cabeada e tente de novo.'
}
if (-not $ipv4 -or $ipv4.StartsWith('169.254.')) {
  throw 'A rede não forneceu um endereço IPv4 utilizável. Confira a conexão e tente de novo.'
}
$origin = "http://${ipv4}:5173"

function Set-EnvValue([string]$Path, [string]$Name, [string]$Value) {
  $lines = @()
  if (Test-Path -LiteralPath $Path) {
    $lines = @(Get-Content -LiteralPath $Path | Where-Object { $_ -notmatch "^\s*$([regex]::Escape($Name))=" })
  }
  $lines += "$Name=$Value"
  [System.IO.File]::WriteAllLines($Path, $lines, [System.Text.UTF8Encoding]::new($false))
}

$viteEnv = Join-Path $projectRoot '.env.local'
Set-EnvValue $viteEnv 'VITE_LOCAL_NETWORK_MODE' 'true'
Set-EnvValue $viteEnv 'VITE_LOCAL_OUTPUT_ORIGIN' $origin

$workerEnv = Join-Path $projectRoot '.dev.vars'
$existing = if (Test-Path -LiteralPath $workerEnv) { Get-Content -LiteralPath $workerEnv -Raw } else { '' }
if ($existing -notmatch '(?m)^LOCAL_NETWORK_MODE=') {
  Add-Content -LiteralPath $workerEnv -Value 'LOCAL_NETWORK_MODE=true' -Encoding utf8
}
if ($existing -notmatch '(?m)^INTEGRATION_ENCRYPTION_KEY=') {
  $bytes = [byte[]]::new(32)
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  $key = [Convert]::ToBase64String($bytes)
  Add-Content -LiteralPath $workerEnv -Value "INTEGRATION_ENCRYPTION_KEY=$key" -Encoding utf8
}

Write-Host ''
Write-Host 'Modo de rede local preparado.' -ForegroundColor Green
Write-Host "Endereço para capitães e OBS: $origin"
Write-Host 'O painel do organizador continua em http://localhost:5173.'
Write-Host 'Os arquivos .env.local e .dev.vars são privados e não devem ser compartilhados.'
