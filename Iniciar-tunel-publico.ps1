param(
  [int]$Port = 8787
)

$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$arenaPath = Join-Path $projectRoot 'kings-arena'
$envPath = Join-Path $arenaPath '.env.local'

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

function Ensure-WorkerEnv {
  $workerEnvPath = Join-Path $arenaPath '.dev.vars'
  Set-EnvValue $workerEnvPath 'LOCAL_NETWORK_MODE' 'true'
  Set-EnvValue $workerEnvPath 'PUBLIC_DEMO_MODE' 'true'

  $existingKey = if (Test-Path -LiteralPath $workerEnvPath) {
    Get-Content -LiteralPath $workerEnvPath | Where-Object { $_ -match '^INTEGRATION_ENCRYPTION_KEY=' } | Select-Object -First 1
  } else {
    $null
  }
  if (-not $existingKey) {
    $bytes = [byte[]]::new(32)
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    Set-EnvValue $workerEnvPath 'INTEGRATION_ENCRYPTION_KEY' ([Convert]::ToBase64String($bytes))
  }
}

function Set-UpLocalDatabase {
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
}

if (-not (Test-Path -LiteralPath (Join-Path $arenaPath 'package.json'))) {
  throw "Não encontrei kings-arena\package.json em $projectRoot"
}
if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw 'Instale Node.js 22.13 ou superior e execute este script novamente.'
}
if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
  throw 'Instale cloudflared (Cloudflare Tunnel) e confirme que o comando cloudflared funciona no PowerShell.'
}

$nodeVersionText = (& node --version).Trim().TrimStart('v')
if ([version]$nodeVersionText -lt [version]'22.13.0') {
  throw "Node.js 22.13 ou superior é necessário; encontrado: v$nodeVersionText"
}

$cloudflaredCommand = Get-Command cloudflared
$logBase = Join-Path ([IO.Path]::GetTempPath()) "kings-arena-tunnel-$PID"
$stdoutLog = "$logBase.out.log"
$stderrLog = "$logBase.err.log"
$tunnelProcess = $null

Push-Location $arenaPath
try {
  if (-not (Test-Path -LiteralPath 'node_modules')) {
    Write-Host 'Instalando as dependências do app...' -ForegroundColor Cyan
    Invoke-CheckedCommand 'npm' @('ci')
  }

  Write-Host "Solicitando um endereço público temporário para a porta local $Port..." -ForegroundColor Cyan
  $tunnelProcess = Start-Process -FilePath $cloudflaredCommand.Source `
    -ArgumentList @('tunnel', '--no-autoupdate', '--url', "http://127.0.0.1:$Port") `
    -PassThru -WindowStyle Hidden -RedirectStandardOutput $stdoutLog -RedirectStandardError $stderrLog

  $publicOrigin = $null
  $deadline = (Get-Date).AddSeconds(40)
  while ((Get-Date) -lt $deadline -and -not $publicOrigin) {
    if ($tunnelProcess.HasExited) {
      break
    }
    foreach ($logPath in @($stdoutLog, $stderrLog)) {
      if (Test-Path -LiteralPath $logPath) {
        $logText = Get-Content -LiteralPath $logPath -Raw -ErrorAction SilentlyContinue
        if ($logText -match 'https://[a-z0-9-]+\.trycloudflare\.com') {
          $publicOrigin = $Matches[0]
          break
        }
      }
    }
    if (-not $publicOrigin) {
      Start-Sleep -Milliseconds 500
    }
  }

  if (-not $publicOrigin) {
    $details = @($stdoutLog, $stderrLog) | Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object { Get-Content -LiteralPath $_ -Raw }
    throw "O Quick Tunnel não retornou um endereço em 40 segundos. Saída do cloudflared:`n$($details -join "`n")"
  }

  Write-Host "Endereço temporário: $publicOrigin" -ForegroundColor Green
  Write-Host 'Gravando o endereço no .env.local; esta alteração existe apenas nesta cópia.' -ForegroundColor Cyan
  Set-EnvValue $envPath 'VITE_LOCAL_NETWORK_MODE' 'true'
  Set-EnvValue $envPath 'VITE_LOCAL_OUTPUT_ORIGIN' $publicOrigin
  Ensure-WorkerEnv

  Write-Host 'Compilando o app para o endereço do túnel...' -ForegroundColor Cyan
  Invoke-CheckedCommand 'npm' @('run', 'build')

  Write-Host 'Preparando o banco local, sem apagar tabelas existentes...' -ForegroundColor Cyan
  Set-UpLocalDatabase

  # Wrangler resolves .dev.vars beside the selected config file. This app starts
  # with dist/server/wrangler.json, so copy the ignored local secrets there too.
  $builtVarsPath = Join-Path $arenaPath 'dist\server\.dev.vars'
  Copy-Item -LiteralPath (Join-Path $arenaPath '.dev.vars') -Destination $builtVarsPath -Force

  Write-Host ''
  Write-Host "Painel e endereço público: $publicOrigin" -ForegroundColor Green
  Write-Host 'Os links de sala e OBS gerados pelo app usarão esse endereço.' -ForegroundColor Green
  Write-Host 'Modo de demonstração público ativado: qualquer visitante pode administrar o campeonato.' -ForegroundColor Yellow
  Write-Host 'Mantenha este PowerShell aberto. Ctrl+C encerra o app; o túnel será encerrado junto.' -ForegroundColor Yellow
  Write-Host 'Qualquer pessoa que receber o endereço poderá tentar acessar o app.' -ForegroundColor Yellow
  Write-Host ''

  Invoke-CheckedCommand 'npm' @('run', 'start', '--', '--port', "$Port")
} finally {
  if ($tunnelProcess -and -not $tunnelProcess.HasExited) {
    Stop-Process -Id $tunnelProcess.Id -Force -ErrorAction SilentlyContinue
  }
  Remove-Item -LiteralPath $stdoutLog, $stderrLog -Force -ErrorAction SilentlyContinue
  Pop-Location
}
