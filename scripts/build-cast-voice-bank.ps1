# 用本机 Windows 语音合成给角色配音，存成 mp3 供游戏离线播放。
# 豆豆用「Microsoft Yaoyao」（小女孩的声音），旁白用「Microsoft Huihui」（成年女声）。
# 团团的叫声没有动物嗓子可用：用童声念「汪」，再用 ffmpeg 变调 + 均衡 + 压缩拟出狗叫声。
# 这一步完全在本机跑，不联网。
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$itemsFile = Join-Path $PSScriptRoot 'cast-voice-items.json'
$outDir = Join-Path $root 'public\audio\cast'
$tmpDir = Join-Path $root 'node_modules\.cache\cast-voice-tmp'

if (-not (Test-Path $itemsFile)) { throw "缺少 cast-voice-items.json，先跑 npm run cast:items" }
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) { throw '没有找到 ffmpeg，无法把 wav 转成 mp3' }

$json = [System.IO.File]::ReadAllText($itemsFile, [System.Text.Encoding]::UTF8)
$items = $json | ConvertFrom-Json

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer

# 台词用哪把嗓子：豆豆是小女孩，旁白是成年女声。
$speechVoice = @{
  'doudou'   = @{ name = 'Microsoft Yaoyao'; rate = 1 }
  'narrator' = @{ name = 'Microsoft Huihui'; rate = 0 }
}

# 团团的叫声：用哪把嗓子念「汪」，再怎么处理。
# pitch 是 ffmpeg rubberband 的变调倍数，trim 是掐掉尾巴的秒数。
$barkRecipe = @{
  'happy'   = @{ voice = 'Microsoft Kangkang'; rate = 2; say = '汪';   trim = 0.34; pitch = 1.35; eq = 3200; eqGain = 7; vol = 1.0 }
  'excited' = @{ voice = 'Microsoft Huihui';   rate = 4; say = '汪汪'; trim = 0.38; pitch = 1.28; eq = 3000; eqGain = 6; vol = 1.0 }
  'soft'    = @{ voice = 'Microsoft Kangkang'; rate = 1; say = '汪';   trim = 0.32; pitch = 1.26; eq = 3100; eqGain = 7; vol = 0.72 }
}

$installed = @{}
foreach ($v in $synth.GetInstalledVoices()) {
  if ($v.Enabled) { $installed[$v.VoiceInfo.Name] = $true }
}
function Resolve-Voice([string]$wanted, [string]$fallback) {
  if ($installed.ContainsKey($wanted)) { return $wanted }
  return $fallback
}

$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)

function Speak-Wav([string]$voiceName, [int]$rate, [string]$say, [string]$wav) {
  $synth.SelectVoice($voiceName)
  $synth.Rate = $rate
  $synth.Volume = 100
  $synth.SetOutputToWaveFile($wav, $format)
  $synth.Speak($say)
  $synth.SetOutputToNull()
}

$ok = 0
$skip = 0
$fail = 0

foreach ($item in $items) {
  $target = Join-Path $outDir $item.file

  if ($item.kind -eq 'speech') {
    # 台词文件名由文本决定，文本没变就可以跳过。
    if ((Test-Path $target) -and ((Get-Item $target).Length -gt 200)) { $skip++; continue }
    $voiceCfg = $speechVoice[$item.speaker]
    $voice = Resolve-Voice $voiceCfg.name 'Microsoft Huihui'
    $wav = Join-Path $tmpDir ($item.file -replace '\.mp3$', '.wav')
    try {
      Speak-Wav $voice $voiceCfg.rate $item.text $wav
    } catch {
      Write-Output ("合成失败: " + $item.text + " -> " + $_.Exception.Message)
      $fail++
      continue
    }
    if (-not (Test-Path $wav) -or (Get-Item $wav).Length -lt 200) {
      Write-Output ("语音为空: " + $item.text)
      $fail++
      continue
    }
    # 豆豆的声音稍微提一点音高，听起来更像小朋友。
    $filter = 'aresample=22050'
    if ($item.speaker -eq 'doudou') { $filter = 'rubberband=pitch=1.06:formant=preserved,aresample=22050' }
    & $ffmpeg -hide_banner -loglevel error -y -i $wav -af $filter -ac 1 -ar 22050 -codec:a libmp3lame -b:a 48k $target
    if ($LASTEXITCODE -ne 0) { Write-Output ("转码失败: " + $item.file); $fail++; continue }
    Remove-Item $wav -Force -ErrorAction SilentlyContinue
    $ok++
    continue
  }

  # 团团的叫声：每次都重新生成，处理参数改了才能立刻生效。
  $recipe = $barkRecipe[$item.bark]
  if (-not $recipe) { Write-Output ("没有这个叫声配方: " + $item.bark); $fail++; continue }
  $voice = Resolve-Voice $recipe.voice 'Microsoft Kangkang'
  $wav = Join-Path $tmpDir ($item.file -replace '\.mp3$', '.wav')
  try {
    Speak-Wav $voice $recipe.rate $recipe.say $wav
  } catch {
    Write-Output ("叫声合成失败: " + $item.bark + " -> " + $_.Exception.Message)
    $fail++
    continue
  }
  if (-not (Test-Path $wav) -or (Get-Item $wav).Length -lt 200) {
    Write-Output ("叫声为空: " + $item.bark)
    $fail++
    continue
  }
  # 掐掉头尾的静音，把「汪」收紧，再变调 + 提亮 + 压缩，出来就是狗叫。
  $filter = "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,atrim=start=0:end=$($recipe.trim),areverse,highpass=f=270,rubberband=pitch=$($recipe.pitch):formant=preserved,equalizer=f=$($recipe.eq):t=q:w=1.2:g=$($recipe.eqGain),acompressor=threshold=-18dB:ratio=4,volume=$($recipe.vol),afade=t=out:st=$([math]::Round($recipe.trim * 0.4, 2)):d=0.2,aresample=22050"
  & $ffmpeg -hide_banner -loglevel error -y -i $wav -af $filter -ac 1 -ar 22050 -codec:a libmp3lame -b:a 64k $target
  if ($LASTEXITCODE -ne 0) { Write-Output ("叫声转码失败: " + $item.file); $fail++; continue }
  Remove-Item $wav -Force -ErrorAction SilentlyContinue
  $ok++
}

Remove-Item $tmpDir -Recurse -Force -ErrorAction SilentlyContinue
Write-Output "角色配音完成：新生成 $ok 条，已存在 $skip 条，失败 $fail 条"
if ($fail -gt 0) { exit 1 }
