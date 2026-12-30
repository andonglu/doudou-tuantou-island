# 生成局域网用的自签证书（https 用）。
# 证书里会写上本机当前的局域网 IP，所以换 Wi-Fi 变了 IP 就要重新跑一次。
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$certDir = Join-Path $root 'certs'
New-Item -ItemType Directory -Force -Path $certDir | Out-Null

$ip = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' } | Select-Object -First 1).IPAddress
if (-not $ip) { throw '没有找到局域网 IP' }

$pfx = Join-Path $certDir 'lgame-cert.pfx'
$cer = Join-Path $certDir 'lgame-cert.cer'

# 删掉上一张同名证书，避免重复堆积
Get-ChildItem Cert:\CurrentUser\My -ErrorAction SilentlyContinue | Where-Object { $_.Subject -like '*CN=豆豆与团团岛*' } | ForEach-Object { Remove-Item $_.PSPath -Force -ErrorAction SilentlyContinue }

$san = '2.5.29.17={text}IPAddress=' + $ip + '&IPAddress=127.0.0.1&DNS=localhost&DNS=doudou.local'
$ext = @($san, '2.5.29.37={text}1.3.6.1.5.5.7.3.1', '2.5.29.19={text}CA=true')
$cert = New-SelfSignedCertificate -Subject 'CN=豆豆与团团岛' -Type Custom -KeyUsage DigitalSignature,KeyEncipherment -KeyAlgorithm RSA -KeyLength 2048 -HashAlgorithm SHA256 -CertStoreLocation Cert:\CurrentUser\My -NotAfter (Get-Date).AddYears(5) -TextExtension $ext

$password = ConvertTo-SecureString -String 'lgame' -Force -AsPlainText
Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $password | Out-Null
Export-Certificate -Cert $cert -FilePath $cer | Out-Null

Write-Host ''
Write-Host '  证书已生成：' -ForegroundColor Green
Write-Host ('    ' + $pfx)
Write-Host ('    ' + $cer)
Write-Host ''
Write-Host '  证书里的地址：' -ForegroundColor Cyan
Write-Host ('    https://' + $ip + ':4174/')
Write-Host '    https://localhost:4174/'
Write-Host ''
Write-Host '  平板第一次打开会提示"证书不受信任"，选择继续访问即可。' -ForegroundColor Yellow
Write-Host '  想让电脑这边也完全信任（这样能离线缓存），用管理员身份运行：' -ForegroundColor Yellow
Write-Host ('    powershell -ExecutionPolicy Bypass -File "' + (Join-Path $PSScriptRoot 'trust-cert.ps1') + '"')
Write-Host ''
