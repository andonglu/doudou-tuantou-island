# 用 Windows 自带的语音合成把汉字、拼音、字母读一遍，存成 mp3 供游戏离线播放。
# 拼音音节用同音汉字发音，英文用 Zira 读字母。
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$itemsFile = Join-Path $PSScriptRoot 'voice-items.json'
$outDir = Join-Path $root 'public\audio'
$tmpDir = Join-Path $root 'node_modules\.cache\voice-tmp'

if (-not (Test-Path $itemsFile)) { throw "缺少 voice-items.json，先跑 npm run voice:items" }
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) { throw '没有找到 ffmpeg，无法把 wav 转成 mp3' }

$json = [System.IO.File]::ReadAllText($itemsFile, [System.Text.Encoding]::UTF8)
$items = $json | ConvertFrom-Json

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = @{}
foreach ($v in $synth.GetInstalledVoices()) {
  if ($v.Enabled) { $voices[$v.VoiceInfo.Culture.Name] = $v.VoiceInfo.Name }
}
if (-not $voices.ContainsKey('zh-CN')) { throw '系统里没有中文语音（zh-CN）' }
if (-not $voices.ContainsKey('en-US')) { throw '系统里没有英文语音（en-US）' }
$zhVoice = $voices['zh-CN']
$enVoice = $voices['en-US']
Write-Output "中文语音: $zhVoice / 英文语音: $enVoice"

$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)

$ok = 0
$skip = 0
$fail = 0
foreach ($item in $items) {
  $target = Join-Path $outDir $item.file
  if ((Test-Path $target) -and ((Get-Item $target).Length -gt 200)) { $skip++; continue }
  $wav = Join-Path $tmpDir ($item.file -replace '\.mp3$', '.wav')
  try {
    if ($item.lang -eq 'zh-CN') { $synth.SelectVoice($zhVoice) } else { $synth.SelectVoice($enVoice) }
    $synth.Rate = 0
    $synth.Volume = 100
    $synth.SetOutputToWaveFile($wav, $format)
    $synth.Speak($item.say)
    $synth.SetOutputToNull()
  } catch {
    Write-Output ("合成失败: " + $item.text + " (" + $item.file + ") -> " + $_.Exception.Message)
    $fail++
    continue
  }
  if (-not (Test-Path $wav) -or (Get-Item $wav).Length -lt 200) {
    Write-Output ("语音为空: " + $item.text + " (" + $item.file + ")")
    $fail++
    continue
  }
  & $ffmpeg -hide_banner -loglevel error -y -i $wav -ac 1 -ar 22050 -codec:a libmp3lame -b:a 48k $target
  if ($LASTEXITCODE -ne 0) { Write-Output ("转码失败: " + $item.file); $fail++; continue }
  Remove-Item $wav -Force -ErrorAction SilentlyContinue
  $ok++
}
Remove-Item $tmpDir -Recurse -Force -ErrorAction SilentlyContinue
Write-Output "完成：新生成 $ok 条，已存在 $skip 条，失败 $fail 条"
if ($fail -gt 0) { exit 1 }
