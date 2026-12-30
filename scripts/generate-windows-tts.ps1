Add-Type -AssemblyName System.Speech
$root = "C:\Users\kaana\.gemini\antigravity\scratch\roblox-remotion\roblox-remotion"
$storyPath = Join-Path $root "stories\fart-edition.json"
$outWav = Join-Path $root "public\audio\fart-edition.wav"
$outJson = Join-Path $root "src\data\fart-edition-cues.json"
$tmpDir = Join-Path $root "out\tts_tmp"
New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null
New-Item -ItemType Directory -Force -Path (Split-Path $outWav) | Out-Null
New-Item -ItemType Directory -Force -Path (Split-Path $outJson) | Out-Null

$story = Get-Content $storyPath -Raw | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.Rate = 0

$fps = 30
$sr = 24000
$gapSec = 0.075
$curSec = 0.16

$beatTimings = @()
$captions = @()
$concatList = @()

# Lead-in silence (0.16s)
$leadWav = Join-Path $tmpDir "lead.wav"
ffmpeg -y -f lavfi -i "anullsrc=r=${sr}:cl=mono" -t 0.16 -c:a pcm_s16le $leadWav 2>$null
$concatList += "file '$($leadWav -replace "'", "''")'"

$gapWav = Join-Path $tmpDir "gap.wav"
ffmpeg -y -f lavfi -i "anullsrc=r=${sr}:cl=mono" -t $gapSec -c:a pcm_s16le $gapWav 2>$null

function Split-CaptionChunks($text) {
    $words = ($text -replace "—", " ") -split "\s+" | Where-Object { $_ -ne "" }
    $chunks = @()
    $glue = @("in","the","a","an","to","of","on","at","for","my","his","her","and","but","not","or","is","are","was","were","if")
    $i = 0
    while ($i -lt $words.Count) {
        $w = $words[$i]
        $clean = $w -replace "[^A-Za-z]", ""
        if ($clean.Length -ge 2 -and $clean -ceq $clean.ToUpper()) {
            $chunks += $w
            $i++
            continue
        }
        if ($i + 1 -lt $words.Count) {
            $w2 = $words[$i + 1]
            $clean2 = $w2 -replace "[^A-Za-z]", ""
            if ($glue -contains $clean.ToLower() -and -not ($clean2.Length -ge 2 -and $clean2 -ceq $clean2.ToUpper())) {
                $chunks += "$w $w2"
                $i += 2
                continue
            }
        }
        $chunks += $w
        $i++
    }
    return $chunks
}

$idx = 0
foreach ($beat in $story.beats) {
    $idx++
    $rawWav = Join-Path $tmpDir ("raw_{0:D2}.wav" -f $idx)
    $fxWav = Join-Path $tmpDir ("fx_{0:D2}.wav" -f $idx)
    $synth.SetOutputToWaveFile($rawWav)
    $synth.Speak($beat.text)
    $synth.SetOutputToNull()

    # Trim silence & apply snappy helium pitch shift (1.25x) at 24kHz mono
    $pitch = 1.25
    if ($beat.pitchBoost) { $pitch = 1.25 * [double]$beat.pitchBoost }
    $rateTarget = [int][Math]::Round($sr * $pitch)
    ffmpeg -y -i $rawWav -af "silenceremove=start_periods=1:start_threshold=-38dB:stop_periods=-1:stop_threshold=-38dB,aresample=${sr},asetrate=${rateTarget},aresample=${sr},loudnorm=I=-15:TP=-1.5" -ar $sr -ac 1 -c:a pcm_s16le $fxWav 2>$null

    $durStr = ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $fxWav
    $dur = [double]$durStr

    $startSec = [Math]::Round($curSec, 3)
    $endSec = [Math]::Round($curSec + $dur, 3)
    $startFrame = [int][Math]::Round($startSec * $fps)
    $endFrame = [int][Math]::Round($endSec * $fps)

    $beatTimings += [ordered]@{
        id = $beat.id
        scene = $beat.scene
        speaker = $beat.speaker
        text = $beat.text
        startFrame = $startFrame
        endFrame = $endFrame
        startSec = $startSec
        endSec = $endSec
    }

    $chunks = Split-CaptionChunks $beat.text
    $nChunks = [Math]::Max(1, $chunks.Count)
    $chunkDur = $dur / $nChunks
    for ($ci = 0; $ci -lt $chunks.Count; $ci++) {
        $cs = $startSec + $ci * $chunkDur
        $ce = $startSec + ($ci + 1) * $chunkDur
        $cf0 = [int][Math]::Round($cs * $fps)
        $cf1 = [int][Math]::Round($ce * $fps)
        if ($cf1 -le $cf0) { $cf1 = $cf0 + 1 }
        $captions += [ordered]@{
            text = $chunks[$ci]
            startFrame = $cf0
            endFrame = $cf1
            speaker = $beat.speaker
        }
    }

    $concatList += "file '$($fxWav -replace "'", "''")'"
    $concatList += "file '$($gapWav -replace "'", "''")'"
    $curSec = $endSec + $gapSec
}

$tailWav = Join-Path $tmpDir "tail.wav"
ffmpeg -y -f lavfi -i "anullsrc=r=${sr}:cl=mono" -t 0.45 -c:a pcm_s16le $tailWav 2>$null
$concatList += "file '$($tailWav -replace "'", "''")'"
$curSec += 0.45

$listFile = Join-Path $tmpDir "concat.txt"
$concatList | Out-File -FilePath $listFile -Encoding ascii
ffmpeg -y -f concat -safe 0 -i $listFile -ar $sr -ac 1 -c:a pcm_s16le $outWav 2>$null

$totalDur = [Math]::Round($curSec, 3)
$totalFrames = [int][Math]::Ceiling($totalDur * $fps)

$cuesObj = [ordered]@{
    fps = $fps
    sampleRate = $sr
    durationInSeconds = $totalDur
    durationInFrames = $totalFrames
    voice = "system_helium_1.25"
    baseSpeed = 1.02
    pitchSpeedFactor = 1.25
    beatTimings = $beatTimings
    captions = $captions
}
$cuesObj | ConvertTo-Json -Depth 6 | Out-File -FilePath $outJson -Encoding utf8
Write-Output "Generated $outWav and $outJson | duration=${totalDur}s (${totalFrames} frames)"
