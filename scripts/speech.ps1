param([string]$Request, [switch]$ListVoices)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesisStream,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$asTask=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {$_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetGenericArguments().Count -eq 1 -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1'} | Select-Object -First 1
function Wait-SpeechOp($op,$t) {
  $task=$asTask.MakeGenericMethod($t).Invoke($null,@($op))
  if(!$task.Wait(30000)){throw 'Speech timed out'}
  return $task.Result
}
$all=@([Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object {$_.Language -eq 'zh-CN'})
if($ListVoices){ $all | ForEach-Object { [Console]::WriteLine($_.DisplayName) }; exit 0 }
$job=Get-Content -Raw -LiteralPath $Request -Encoding UTF8 | ConvertFrom-Json
$v=$all | Where-Object {$_.DisplayName -eq $job.voice} | Select-Object -First 1
if(!$v -and !$job.explicit){if($ListVoices){ $all | ForEach-Object { [Console]::WriteLine($_.DisplayName) }; exit 0 }
$job=Get-Content -Raw -LiteralPath $Request -Encoding UTF8 | ConvertFrom-Json
$v=$all | Select-Object -First 1}
if(!$v){throw 'No matching Mandarin voice. Install a zh-CN voice or supply voice/001.wav etc.'}
$s=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
try {
  $s.Voice=$v
  $s.Options.SpeakingRate=[double]$job.rate
  $s.Options.AudioPitch=1.02
  foreach($row in $job.lines) {
    $stream=Wait-SpeechOp ($s.SynthesizeTextToStreamAsync([string]$row.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
    $reader=[Windows.Storage.Streams.DataReader]::new($stream.GetInputStreamAt(0))
    try {
      $count=Wait-SpeechOp ($reader.LoadAsync([uint32]$stream.Size)) ([uint32])
      $bytes=New-Object byte[] $count
      $reader.ReadBytes($bytes)
      [IO.File]::WriteAllBytes($row.path,$bytes)
    } finally {$reader.Dispose();$stream.Dispose()}
  }
  [Console]::WriteLine($v.DisplayName)
} finally {$s.Dispose()}
