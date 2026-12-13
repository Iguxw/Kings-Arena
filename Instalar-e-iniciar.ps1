param(
  [string]$InstallDirectory = (Join-Path $HOME 'Kings-Lendeas')
)

$ErrorActionPreference = 'Stop'
$repositoryUrl = 'https://github.com/Iguxw/kings-lendeas-draft.git'
$repositoryBranch = 'release/local-vpn-guide'

function Invoke-CheckedCommand([string]$Command, [string[]]$Arguments) {
  & $Command @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "O comando falhou: $Command $($Arguments -join ' ')"
  }
}

function Set-EnvValue([string]$Path, [string]$Name, [string]$Value) {
  $lines = @()
  if (Test-Path -LiteralPath $Path) {
    $lines = @(Get-Content -LiteralPath $Path | Where-Object {
      $_ -notmatch "^\s*$([regex]::Escape($Name))="
    })
  }
  $lines += "$Name=$Value"
  [IO.File]::WriteAllLines($Path, $lines, [Text.UTF8Encoding]::new($false))
}

function Test-D1Table([string]$TableName) {
  $query = "SELECT name FROM sqlite_master WHERE type='table' AND name='$TableName'"
  $output = & npx wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --command $query --json
  if ($LASTEXITCODE -ne 0) {
    throw "Não consegui verificar a tabela $TableName no banco local."
  }
  $response = ($output -join [Environment]::NewLine) | ConvertFrom-Json
  return @($response | ForEach-Object { $_.results } | Where-Object { $_.name -eq $TableName }).Count -gt 0
}

# Use the checkout containing this script when available; otherwise clone it.
$projectRoot = $PSScriptRoot
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'kings-arena\package.json'))) {
  if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Instale o Git for Windows e execute este script novamente.'
  }

  if (Test-Path -LiteralPath $InstallDirectory) {
    if (-not (Test-Path -LiteralPath (Join-Path $InstallDirectory '.git'))) {
      throw "A pasta de destino já existe e não parece ser um clone Git: $InstallDirectory"
    }
    $projectRoot = $InstallDirectory
  } else {
    Invoke-CheckedCommand 'git' @('clone', '--branch', $repositoryBranch, $repositoryUrl, $InstallDirectory)
    $projectRoot = $InstallDirectory
  }
}

$arenaPath = Join-Path $projectRoot 'kings-arena'
if (-not (Test-Path -LiteralPath (Join-Path $arenaPath 'package.json'))) {
  throw "Não encontrei kings-arena\package.json em $projectRoot"
}

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw 'Node.js não encontrado. Instale Node.js 22.13 ou superior, feche e reabra o PowerShell e execute o script novamente.'
}

$nodeVersionText = (& node --version).Trim().TrimStart('v')
$nodeVersion = [version]$nodeVersionText
if ($nodeVersion -lt [version]'22.13.0') {
  throw "O projeto exige Node.js 22.13 ou superior; encontrado: v$nodeVersionText"
}

Push-Location $arenaPath
try {
  Write-Host 'Instalando dependências...' -ForegroundColor Cyan
  Invoke-CheckedCommand 'npm' @('ci')

  Write-Host 'Preparando a aplicação...' -ForegroundColor Cyan
  Invoke-CheckedCommand 'npm' @('run', 'build')

  Write-Host 'Preparando o banco local...' -ForegroundColor Cyan
  foreach ($migration in @(
    @{ Table = 'arena_state'; File = 'drizzle/0000_moaning_thunderbolts.sql' },
    @{ Table = 'integration_secrets'; File = 'drizzle/0001_glorious_thor_girl.sql' }
  )) {
    if (Test-D1Table $migration.Table) {
      Write-Host "Tabela $($migration.Table) já existe; preservada." -ForegroundColor DarkGray
    } else {
      Invoke-CheckedCommand 'npx' @('wrangler', 'd1', 'execute', 'DB', '--config', 'dist/server/wrangler.json', '--local', '--persist-to', '.wrangler/state', '--file', $migration.File)
      Write-Host "Tabela $($migration.Table) criada." -ForegroundColor Green
    }
  }

  Write-Host 'Detectando interfaces de rede...' -ForegroundColor Cyan
  Invoke-CheckedCommand 'powershell' @('-ExecutionPolicy', 'Bypass', '-File', '.\scripts\setup-local-network.ps1')

  $vpnIp = Read-Host 'Digite o IPv4 que os participantes alcançam (IP da VPN ou da rede local)'
  $parsedIp = $null
  if (-not [System.Net.IPAddress]::TryParse($vpnIp, [ref]$parsedIp) -or
      $parsedIp.AddressFamily -ne [System.Net.Sockets.AddressFamily]::InterNetwork) {
    throw 'Informe um endereço IPv4 válido, sem http:// e sem a porta.'
  }

  $envPath = Join-Path $arenaPath '.env.local'
  Set-EnvValue $envPath 'VITE_LOCAL_NETWORK_MODE' 'true'
  Set-EnvValue $envPath 'VITE_LOCAL_OUTPUT_ORIGIN' "http://${vpnIp}:5173"

  Write-Host ''
  Write-Host "Painel do organizador: http://localhost:5173" -ForegroundColor Green
  Write-Host "Endereço para capitães e OBS: http://${vpnIp}:5173" -ForegroundColor Green
  Write-Host 'Mantenha este terminal e o computador ligados durante o campeonato.' -ForegroundColor Yellow
  Write-Host ''

  Invoke-CheckedCommand 'npm' @('run', 'dev:lan')
} finally {
  Pop-Location
}
