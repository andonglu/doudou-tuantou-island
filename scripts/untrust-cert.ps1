# 把自签证书从受信任根证书里删掉（随时可以还原）。
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$removed = 0
foreach ($store in @('Cert:\CurrentUser\Root', 'Cert:\LocalMachine\Root')) {
  Get-ChildItem $store | Where-Object { $_.Subject -like '*CN=豆豆与团团岛*' } | ForEach-Object {
    Remove-Item $_.PSPath -Force
    Write-Host ('  已删除 ' + $store + ' 里的证书')
    $removed++
  }
}
if ($removed -eq 0) { Write-Host '  证书本来就没装。' }
Write-Host ''
