# 启动试玩服务，并打印平板 / 手机应该打开的局域网地址。
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$httpPort = 4173
$httpsPort = 4174

function Get-LanIp {
  try {
    $iface = (Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction Stop | Sort-Object RouteMetric | Select-Object -First 1).InterfaceAlias
    if ($iface) {
      $ip = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias $iface -ErrorAction Stop | Where-Object { $_.IPAddress -notlike '169.254*' } | Select-Object -First 1).IPAddress
      if ($ip) { return $ip }
    }
    $ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' } | Select-Object -First 1).IPAddress
    if ($ip) { return $ip }
  } catch {
  }
  foreach ($l in (ipconfig | Select-String 'IPv4')) {
    if ($l.Line -match '(\d+\.\d+\.\d+\.\d+)') {
      $candidate = $Matches[1]
      if ($candidate -notlike '127.*' -and $candidate -notlike '169.254*') { return $candidate }
    }
  }
  return $null
}

function Test-Server($target) {
  try {
    $r = Invoke-WebRequest -Uri $target -UseBasicParsing -TimeoutSec 3
    return ($r.StatusCode -ge 200 -and $r.StatusCode -lt 400)
  } catch {
    return $false
  }
}

$ip = Get-LanIp
if (-not $ip) {
  Write-Host ''
  Write-Host '  没有找到局域网 IP，请确认电脑已经连上 Wi-Fi。' -ForegroundColor Red
  Write-Host ''
  Read-Host '按回车键关闭'
  exit 1
}
$httpUrl = 'http://{0}:{1}/' -f $ip, $httpPort
$localUrl = 'http://localhost:{0}/' -f $httpPort
$httpsUrl = 'https://{0}:{1}/' -f $ip, $httpsPort
$certPath = Join-Path $root 'certs\lgame-cert.pfx'
$hasCert = Test-Path $certPath
$certTrusted = $false
$certIpOk = $true
if ($hasCert) {
  try {
    $cerPath = Join-Path $root 'certs\lgame-cert.cer'
    if (Test-Path $cerPath) {
      $cx = New-Object System.Security.Cryptography.X509Certificates.X509Certificate2($cerPath)
      $sanExt = $cx.Extensions | Where-Object { $_.Oid.FriendlyName -eq 'Subject Alternative Name' }
      if ($sanExt) {
        $sanText = $sanExt.Format($false)
        if ($sanText -notmatch ([regex]::Escape($ip) + '(?!\d)')) { $certIpOk = $false }
      }
      $thumb = $cx.Thumbprint
      $cx.Dispose()
      $certTrusted = @(Get-ChildItem Cert:\CurrentUser\Root -ErrorAction SilentlyContinue | Where-Object { $_.Thumbprint -eq $thumb }).Count -gt 0
    }
  } catch {
  }
}

Write-Host ''
Write-Host '  正在启动豆豆与团团岛试玩服务...' -ForegroundColor Cyan

if (-not (Test-Server ('http://127.0.0.1:{0}/' -f $httpPort))) {
  $log = Join-Path $env:TEMP 'doudou-preview.log'
  $cmdLine = 'npm.cmd run preview -- --host 0.0.0.0 --port {0} --strictPort > "{1}" 2>&1' -f $httpPort, $log
  Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', $cmdLine -WorkingDirectory $root -WindowStyle Minimized | Out-Null
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Server ('http://127.0.0.1:{0}/' -f $httpPort)) { $ready = $true; break }
  }
  if (-not $ready) {
    Write-Host ''
    Write-Host '  服务没能启动，端口 4173 可能被占用。' -ForegroundColor Red
    if (Test-Path $log) { Write-Host (Get-Content $log -Raw) }
    Write-Host '  可以双击「停止试玩.bat」清掉残留服务后再试。' -ForegroundColor Yellow
    Write-Host ''
    Read-Host '按回车键关闭'
    exit 1
  }
}

# 有证书就顺便开一个 https，安全上下文下浏览器才允许离线缓存
$httpsUp = $false
if ($hasCert) {
  # 已经在跑就不要重复启动，免得第二个进程抢端口、还把日志冲掉
  if (Test-NetConnection -ComputerName 127.0.0.1 -Port $httpsPort -InformationLevel Quiet -WarningAction SilentlyContinue) {
    $httpsUp = $true
  } else {
    $httpsLog = Join-Path $env:TEMP 'doudou-https.log'
    $proxyCmd = 'node "{0}" > "{1}" 2>&1' -f (Join-Path $root 'scripts\https-proxy.mjs'), $httpsLog
    Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', $proxyCmd -WorkingDirectory $root -WindowStyle Minimized | Out-Null
    for ($i = 0; $i -lt 20; $i++) {
      Start-Sleep -Milliseconds 500
      if (Test-NetConnection -ComputerName 127.0.0.1 -Port $httpsPort -InformationLevel Quiet -WarningAction SilentlyContinue) { $httpsUp = $true; break }
    }
  }
}

$lanOk = Test-Server $httpUrl
$httpsOk = $false
if ($httpsUp) {
  try {
    $code = (& curl.exe -k -s -o NUL -w '%{http_code}' $httpsUrl 2>$null)
    $httpsOk = ($code -eq '200')
  } catch {
    $httpsOk = $false
  }
}
$listen = netstat -ano | Select-String (':{0}' -f $httpPort) | Select-String 'LISTENING' | Select-Object -First 1

Write-Host ''
Write-Host '  ==========================================================' -ForegroundColor DarkCyan
Write-Host '   这台电脑（浏览器会自动打开）：' -ForegroundColor Green
Write-Host ('       ' + $localUrl) -ForegroundColor White
Write-Host '     localhost 本身就是安全上下文，离线缓存直接可用，不需要证书。' -ForegroundColor DarkGray
Write-Host ''
Write-Host '   平板 / 手机请打开这个地址：' -ForegroundColor Green
Write-Host ('       ' + $httpUrl) -ForegroundColor White
Write-Host '     首屏已经很轻（约 280KB），刷新不会再像以前那样卡很久。' -ForegroundColor DarkGray
if ($httpsUp) {
  Write-Host ''
  Write-Host ('   想在平板上用 https（端口 {0}）：' -f $httpsPort) -ForegroundColor DarkCyan
  Write-Host ('       ' + $httpsUrl) -ForegroundColor White
  Write-Host '     Chrome 不认自己装的证书，会直接拦下来；平板上要用 https 得装证书并用 Firefox。' -ForegroundColor DarkGray
  if (-not $certIpOk) {
    Write-Host ('     注意：证书里的 IP 不是当前 IP（{0}），https 会报证书错误。' -f $ip) -ForegroundColor Yellow
    Write-Host '     换 Wi-Fi 或 IP 变了的话，在项目目录运行 npm run cert 重新生成，' -ForegroundColor Yellow
    Write-Host '     然后双击「停止试玩.bat」再「启动试玩.bat」，新证书才会生效。' -ForegroundColor Yellow
  }
  if (-not $certTrusted) {
    Write-Host '     电脑上想免警告用 https：双击「信任证书.bat」，在弹窗点「是」。' -ForegroundColor Yellow
  }
}
Write-Host ''
Write-Host '   本机浏览器已经自动打开同一个地址。' -ForegroundColor Gray
Write-Host '   平板要和电脑连同一个 Wi-Fi；网页是 16:9，横过来玩更合适。' -ForegroundColor Gray
Write-Host '  ==========================================================' -ForegroundColor DarkCyan
if ($listen) { Write-Host ('  监听状态: ' + $listen.ToString().Trim()) -ForegroundColor DarkGray }
if ($lanOk) {
  Write-Host '  自检: 局域网 http 地址可以访问 OK' -ForegroundColor Green
  if ($httpsUp) {
    if ($httpsOk) {
      Write-Host '  自检: 局域网 https 地址可以访问 OK（证书本身仍需手动信任）' -ForegroundColor Green
    } else {
      Write-Host '  自检: 局域网 https 地址访问不通 FAIL' -ForegroundColor Red
    }
  }
} else {
  Write-Host '  自检: 局域网地址访问不通 FAIL' -ForegroundColor Red
  Write-Host '    可能是 Windows 防火墙拦住了。用管理员身份打开 PowerShell 执行：' -ForegroundColor Yellow
  Write-Host '      netsh advfirewall firewall add rule name "doudou-preview" dir=in action=allow protocol=TCP localport=4173' -ForegroundColor Yellow
  Write-Host '      netsh advfirewall firewall add rule name "doudou-preview-https" dir=in action=allow protocol=TCP localport=4174' -ForegroundColor Yellow
  Write-Host '    也要确认平板连的是同一个 Wi-Fi。' -ForegroundColor Yellow
}
Write-Host ''
Write-Host '  要停止服务：双击「停止试玩.bat」，或关掉最小化的 cmd 窗口。' -ForegroundColor DarkGray
Write-Host ''

Start-Process $localUrl | Out-Null
Read-Host '按回车键关闭这个窗口（服务会继续在后台运行）'
