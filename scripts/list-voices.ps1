
$ErrorActionPreference = 'Continue'
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
foreach ($v in $s.GetInstalledVoices()) {
  if ($v.Enabled) { Write-Output ("VOICE|" + $v.VoiceInfo.Name + "|" + $v.VoiceInfo.Culture) }
}
