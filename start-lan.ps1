param(
  [ValidateRange(1, 65535)]
  [int]$Port = 3001
)

$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
$nodeExecutable = if ($nodeCommand) { $nodeCommand.Source } else { $null }

if (-not $nodeExecutable) {
  $codexNode = Join-Path $env:USERPROFILE ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
  if (Test-Path -LiteralPath $codexNode) {
    $nodeExecutable = $codexNode
  }
}

if (-not $nodeExecutable) {
  Write-Error "未找到 Node.js。请先安装 Node.js 20 或更高版本，再重新运行本脚本。"
  exit 1
}

& $nodeExecutable "$PSScriptRoot\tools\serve-lan.mjs" $Port
