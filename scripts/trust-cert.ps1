# 把自签证书装进「当前用户」的受信任根证书，这样电脑上用 https 打开就不再有证书警告，
# Service Worker 也能正常注册（可以离线打开）。
# 只影响当前这个 Windows 用户，随时可以再运行 untrust-cert.ps1 删掉。
param(
  [switch]$Machine
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$cer = Join-Path $root 'certs\lgame-cert.cer'
if (-not (Test-Path $cer)) { throw '还没有证书，先运行 npm run cert' }

if ($Machine) {
  $id = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($id)
  if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host ''
    Write-Host '  装到「本机」需要用管理员身份打开 PowerShell 再运行。' -ForegroundColor Red
    Write-Host ''
    exit 1
  }
  $store = 'Cert:\LocalMachine\Root'
} else {
  $store = 'Cert:\CurrentUser\Root'
}

# 先删掉旧的同名证书
Get-ChildItem $store -ErrorAction SilentlyContinue | Where-Object { $_.Subject -like '*CN=豆豆与团团岛*' } | ForEach-Object {
  Remove-Item $_.PSPath -Force -ErrorAction SilentlyContinue
}
Import-Certificate -FilePath $cer -CertStoreLocation $store | Out-Null

Write-Host ''
Write-Host ('  证书已装进 ' + $store + '，https 打开不会再有警告。') -ForegroundColor Green
Write-Host '  想删掉：运行 npm run cert:untrust' -ForegroundColor DarkGray
Write-Host ''
