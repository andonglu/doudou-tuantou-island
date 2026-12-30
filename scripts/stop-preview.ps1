# 关闭试玩服务（只关监听 4173 / 4174 端口的进程）。
$ErrorActionPreference = 'SilentlyContinue'
$any = $false
foreach ($port in @(4173, 4174)) {
  $conns = Get-NetTCPConnection -LocalPort $port -State Listen
  if ($conns) {
    $any = $true
    $conns | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
      Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
      Write-Host ('  已停止端口 ' + $port + ' 上的进程 ' + $_)
    }
  }
}
if (-not $any) {
  Write-Host ''
  Write-Host '  试玩服务本来就没在运行。' -ForegroundColor Yellow
} else {
  Write-Host ''
  Write-Host '  试玩服务已关闭，平板就访问不到了。' -ForegroundColor Green
}
Write-Host ''
Start-Sleep -Seconds 1
