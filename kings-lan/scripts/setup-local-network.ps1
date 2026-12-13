param([string]$VpnIp)
$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try { if ($VpnIp) { node scripts/setup-local-network.mjs $VpnIp } else { node scripts/setup-local-network.mjs }; if ($LASTEXITCODE -ne 0) { throw 'Falha na configuração local.' } } finally { Pop-Location }
