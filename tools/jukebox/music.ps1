<#
.SYNOPSIS
  Turns kitsuneislife's own song files into Starlit Records (D-470, D-474).
.DESCRIPTION
  Drop songs into music/ at the repo root (git and packwiz ignore it):
    <name>.ogg|.mp3|.wav|.flac|.m4a|.opus   the song (required)
    <name>.png                               a cover (optional: the disc label takes its colours)
    <name>.lrc                               synced lyrics (optional: shown above the jukebox)
  <name> is a disc id from tools/jukebox/discs.jsonc (caramelldansen,
  space_song, ...) or "Artist - Title". A song that matches no disc becomes a
  new disc in discs.jsonc (edit its line and colours there afterwards).

  The script then:
    1. converts each song to a mono Ogg Vorbis file (mono so the jukebox is
       heard from where it stands) and measures its length into discs.jsonc;
    2. turns each .lrc into local/starcrumbs/lyrics/<id>.json;
    3. builds the resource pack music/build/Starcrumbs Music (and a .zip of it
       for friends) with the sounds;
    4. installs the pack and the lyrics into the Prism instance (and the
       lyrics into run/server when it exists) and enables the pack;
    5. when discs.jsonc changed, runs tools/build-quests.ps1 and packwiz
       refresh so the disc items, names and textures follow.

  Converting needs ffmpeg. It is not installed by this script; when missing,
  it says how (winget, user scope). A file that is already a mono .ogg needs
  no ffmpeg. The audio, covers and lyrics are copyrighted: they never leave
  kitsuneislife's machine except in the zip he chooses to share, and never enter git.
.PARAMETER FetchLyrics
  For a song without an .lrc, ask LRCLIB (lrclib.net, the open lyrics
  database the Lyrics mod also uses) for synced lyrics by artist, title and
  length. Off by default: it sends the song names to that site.
.PARAMETER GameDir
  The game folders to install into (default: the Prism instance modpack-dev).
.EXAMPLE
  pwsh tools/jukebox/music.ps1
.EXAMPLE
  pwsh tools/jukebox/music.ps1 -FetchLyrics
#>
param(
  [string]$MusicDir,
  [string[]]$GameDir,
  [switch]$FetchLyrics,
  [switch]$NoInstall,
  [switch]$NoBuild
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
if (-not $MusicDir) { $MusicDir = Join-Path $root 'music' }
if (-not $GameDir) { $GameDir = @(Join-Path $env:APPDATA 'PrismLauncher/instances/modpack-dev/minecraft') }
$discsPath = Join-Path $PSScriptRoot 'discs.jsonc'
$marker = '// ---- discs added by music.ps1 go above this line ----'
$packName = 'Starcrumbs Music'
$audioExt = @('.ogg', '.mp3', '.wav', '.flac', '.m4a', '.opus')
$inv = [Globalization.CultureInfo]::InvariantCulture

. (Join-Path $PSScriptRoot 'jukebox.ps1')

if (-not (Test-Path $MusicDir)) {
  New-Item -ItemType Directory $MusicDir | Out-Null
  Write-Host "Created $MusicDir. Put your songs there (see the top of this script), then run it again."
  exit 0
}

# ---------------------------------------------------------------- helpers

function Get-Slug([string]$s) {
  $n = $s.Normalize([Text.NormalizationForm]::FormD)
  $plain = -join ($n.ToCharArray() | Where-Object { [Globalization.CharUnicodeInfo]::GetUnicodeCategory($_) -ne 'NonSpacingMark' })
  $slug = ($plain.ToLowerInvariant() -replace '[^a-z0-9]+', '_').Trim('_')
  if ($slug.Length -gt 40) { $slug = $slug.Substring(0, 40).TrimEnd('_') }
  return $slug
}

# Channels, sample rate and length of an Ogg Vorbis file, read from its
# identification header and the last page's granule position (no ffprobe).
function Get-OggInfo([string]$path) {
  $bytes = [IO.File]::ReadAllBytes($path)
  if ($bytes.Length -lt 64 -or [Text.Encoding]::ASCII.GetString($bytes, 0, 4) -ne 'OggS') { return $null }
  $segments = $bytes[26]
  $p = 27 + $segments
  if ($bytes[$p] -ne 1 -or [Text.Encoding]::ASCII.GetString($bytes, $p + 1, 6) -ne 'vorbis') { return $null }
  $channels = $bytes[$p + 11]
  $rate = [BitConverter]::ToUInt32($bytes, $p + 12)
  $granule = 0
  for ($i = $bytes.Length - 27; $i -ge 0; $i--) {
    if ($bytes[$i] -eq 0x4F -and $bytes[$i + 1] -eq 0x67 -and $bytes[$i + 2] -eq 0x67 -and $bytes[$i + 3] -eq 0x53) {
      $granule = [BitConverter]::ToInt64($bytes, $i + 6)
      if ($granule -ge 0) { break }
    }
  }
  if ($rate -eq 0) { return $null }
  return [pscustomobject]@{ Channels = [int]$channels; Rate = [int]$rate; Seconds = [int][Math]::Ceiling($granule / $rate) }
}

# Three label colours from a cover: the most common colour, a darker ring
# and the brightest accent, from a 12x12 downscale with coarse buckets.
function Get-CoverColors([string]$path) {
  Add-Type -AssemblyName System.Drawing
  $src = [System.Drawing.Image]::FromFile($path)
  try {
    $bmp = [System.Drawing.Bitmap]::new($src, 12, 12)
    $counts = @{}
    for ($x = 0; $x -lt 12; $x++) {
      for ($y = 0; $y -lt 12; $y++) {
        $c = $bmp.GetPixel($x, $y)
        $k = '{0:X2}{1:X2}{2:X2}' -f ($c.R -band 0xF0), ($c.G -band 0xF0), ($c.B -band 0xF0)
        $counts[$k] = 1 + [int]$counts[$k]
      }
    }
    $bmp.Dispose()
  } finally { $src.Dispose() }
  $lum = { param($h) $r = [Convert]::ToInt32($h.Substring(0, 2), 16); $g = [Convert]::ToInt32($h.Substring(2, 2), 16); $b = [Convert]::ToInt32($h.Substring(4, 2), 16); 0.3 * $r + 0.59 * $g + 0.11 * $b }
  $top = @($counts.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 6 | ForEach-Object Key)
  $main = $top[0]
  $byLum = @($top | Sort-Object { & $lum $_ })
  $ring = $byLum[0]; $accent = $byLum[-1]
  if ($ring -eq $main) { $ring = if ($byLum.Count -gt 1) { $byLum[1] } else { '3B2A4A' } }
  if ($accent -eq $main) { $accent = 'FFD966' }
  return @("#$main", "#$ring", "#$accent")
}

# A palette and motif for a new disc without a cover, picked by its id.
function Get-HashStyle([string]$id) {
  $sets = @(
    @('#FFB3C1', '#E9A23B', '#FFF6E0'), @('#8FD3F4', '#2B2F5E', '#FFD966'), @('#B8A1E3', '#3B2A4A', '#FFF6E0'),
    @('#8BC867', '#A9714F', '#FFD966'), @('#FFD966', '#E9A23B', '#3B2A4A'), @('#FFF6E0', '#8B78C9', '#FFB3C1'))
  $motifs = @('star', 'heart', 'note', 'moon', 'wave', 'sparkle')
  $h = 0; foreach ($ch in $id.ToCharArray()) { $h = ($h * 31 + [int]$ch) % 100003 }
  return [pscustomobject]@{ Colors = $sets[$h % $sets.Count]; Motif = $motifs[[int][Math]::Floor($h / 7) % $motifs.Count] }
}

$genericLines = @(
  @{ en = 'A new song! Let me find the rhythm.'; pt = 'Música nova! Deixa eu achar o ritmo.' },
  @{ en = 'Ooh, I like this one. Spin, spin!'; pt = 'Ooh, gostei dessa. Gira, gira!' },
  @{ en = 'The sky hums along. So do I.'; pt = 'O céu cantarola junto. Eu também.' }
)

# [mm:ss.xx]text, several stamps per line allowed, [offset:+/-ms] honoured.
function ConvertFrom-Lrc([string]$text) {
  $offset = 0
  $lines = [Collections.Generic.List[object]]::new()
  foreach ($raw in ($text -split "`r?`n")) {
    if ($raw -match '^\s*\[offset:\s*([+-]?\d+)\s*\]') { $offset = [int]$Matches[1]; continue }
    $stamps = [regex]::Matches($raw, '\[(\d+):(\d+(?:[.:]\d+)?)\]')
    if ($stamps.Count -eq 0) { continue }
    $lyric = ($raw -replace '\[\d+:\d+(?:[.:]\d+)?\]', '' -replace '<\d+:\d+(?:\.\d+)?>', '').Trim()
    foreach ($s in $stamps) {
      $sec = [double]::Parse($s.Groups[2].Value.Replace(':', '.'), $inv)
      $ms = [int](([int]$s.Groups[1].Value * 60 + $sec) * 1000)
      # A positive LRC offset shows lines earlier.
      $lines.Add(@([Math]::Max(0, $ms - $offset), $lyric))
    }
  }
  # The comma keeps a one-line song an array of lines.
  return ,@($lines | Sort-Object { $_[0] })
}

function Find-Ffmpeg {
  $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  return $null
}

# ---------------------------------------------------------------- read

$data = Read-Discs
$byKey = @{}
foreach ($d in $data.discs) {
  $byKey[$d.id] = $d
  $byKey[(Get-Slug "$($d.artist) - $($d.title)")] = $d
  $byKey[(Get-Slug $d.title)] = $d
}

$build = Join-Path $MusicDir 'build'
$packDir = Join-Path $build $packName
$soundDir = Join-Path $packDir 'assets/starcrumbs/sounds/music'
$lyricsOut = Join-Path $build 'lyrics'
New-Item -ItemType Directory -Force $soundDir, $lyricsOut | Out-Null

$songs = @(Get-ChildItem -LiteralPath $MusicDir -File | Where-Object { $audioExt -contains $_.Extension.ToLowerInvariant() } | Sort-Object Name)
if ($songs.Count -eq 0) { Write-Host "No songs in $MusicDir yet (.ogg .mp3 .wav .flac .m4a .opus)."; exit 0 }

$ffmpeg = Find-Ffmpeg
$jsonc = Get-Content $discsPath -Raw
$jsoncChanged = $false
$problems = 0
$newDiscs = @()

foreach ($song in $songs) {
  $base = [IO.Path]::GetFileNameWithoutExtension($song.Name)
  $disc = $byKey[(Get-Slug $base)]
  if ($null -eq $disc) {
    # A new disc: "Artist - Title" or just a title.
    $artist = 'Unknown Artist'; $title = $base
    if ($base -match '^(.+?)\s+-\s+(.+)$') { $artist = $Matches[1].Trim(); $title = $Matches[2].Trim() }
    $id = Get-Slug $title
    if (-not $id) { $id = 'song' }
    $n = 2; $stem = $id
    while ($byKey.ContainsKey($id) -and $byKey[$id].id -eq $id) { $id = "${stem}_$n"; $n++ }
    $style = Get-HashStyle $id
    $cover = Join-Path $MusicDir "$base.png"
    $colors = if (Test-Path -LiteralPath $cover) { Get-CoverColors $cover } else { $style.Colors }
    $line = $genericLines[$newDiscs.Count % $genericLines.Count]
    $disc = [pscustomobject]@{ id = $id; title = $title; artist = $artist; seconds = 180; colors = $colors; motif = $style.Motif }
    $entry = "    { `"id`": `"$id`", `"title`": $($title | ConvertTo-Json), `"artist`": $($artist | ConvertTo-Json), `"seconds`": 180,`n" +
      "      `"colors`": [`"$($colors[0])`", `"$($colors[1])`", `"$($colors[2])`"], `"motif`": `"$($style.Motif)`",`n" +
      "      `"line`": { `"en`": $($line.en | ConvertTo-Json), `"pt`": $($line.pt | ConvertTo-Json) } }"
    $at = $jsonc.IndexOf($marker)
    if ($at -lt 0) { throw "discs.jsonc lost its marker line: $marker" }
    $before = $jsonc.Substring(0, $at).TrimEnd()
    if (-not $before.EndsWith(',')) { $before += ',' }
    $jsonc = $before + "`n" + $entry + "`n    " + $jsonc.Substring($at)
    $jsoncChanged = $true
    $byKey[$id] = $disc
    $byKey[(Get-Slug $base)] = $disc
    $newDiscs += $id
    Write-Host "New disc $id ($artist - $title): edit its line in tools/jukebox/discs.jsonc."
  } elseif (Test-Path -LiteralPath (Join-Path $MusicDir "$base.png")) {
    # A cover recolours a known disc's label.
    $colors = Get-CoverColors (Join-Path $MusicDir "$base.png")
    $pattern = '("id": "' + [regex]::Escape($disc.id) + '"[\s\S]*?"colors": )\[[^\]]*\]'
    $next = [regex]::new($pattern).Replace($jsonc, "`${1}[`"$($colors[0])`", `"$($colors[1])`", `"$($colors[2])`"]", 1)
    if ($next -ne $jsonc) { $jsonc = $next; $jsoncChanged = $true }
  }

  # 1. Audio: a mono Ogg Vorbis file in the pack.
  $out = Join-Path $soundDir "$($disc.id).ogg"
  $info = if ($song.Extension -ieq '.ogg') { Get-OggInfo $song.FullName } else { $null }
  if ($info -and $info.Channels -eq 1) {
    Copy-Item -LiteralPath $song.FullName $out -Force
  } elseif ($ffmpeg) {
    & $ffmpeg -y -v error -i $song.FullName -vn -map_metadata -1 -ac 1 -ar 44100 -c:a libvorbis -q:a 5 $out
    if ($LASTEXITCODE -ne 0) { Write-Warning "ffmpeg failed on $($song.Name)"; $problems++; continue }
    $info = Get-OggInfo $out
  } else {
    Write-Warning "$($song.Name) needs converting and ffmpeg is not installed. Install it (user scope, no admin) with:`n    winget install --id Gyan.FFmpeg -e`nthen open a new terminal and run this script again."
    $problems++
    continue
  }
  if (-not $info) { Write-Warning "$($song.Name): could not read the converted file"; $problems++; continue }

  # The real length, so the jukebox knows when the song ends.
  $pattern = '("id": "' + [regex]::Escape($disc.id) + '"[^\n]*?"seconds": )\d+'
  $next = [regex]::new($pattern).Replace($jsonc, "`${1}$($info.Seconds)", 1)
  if ($next -ne $jsonc) { $jsonc = $next; $jsoncChanged = $true }

  # 2. Lyrics: the .lrc next to the song, or LRCLIB when asked.
  $lrcPath = Join-Path $MusicDir "$base.lrc"
  $lrc = if (Test-Path -LiteralPath $lrcPath) { Get-Content -LiteralPath $lrcPath -Raw -Encoding utf8 } else { $null }
  if (-not $lrc -and $FetchLyrics) {
    try {
      $q = "artist_name=$([uri]::EscapeDataString($disc.artist))&track_name=$([uri]::EscapeDataString($disc.title))&duration=$($info.Seconds)"
      $hit = Invoke-RestMethod "https://lrclib.net/api/get?$q" -Headers @{ 'User-Agent' = 'starcrumbs-music-tool' } -TimeoutSec 20
      if ($hit.syncedLyrics) {
        $lrc = [string]$hit.syncedLyrics
        Set-Content -LiteralPath $lrcPath $lrc -Encoding utf8
        Write-Host "Lyrics for $($disc.id) from LRCLIB, saved as $base.lrc."
      } else { Write-Host "LRCLIB has no synced lyrics for $($disc.artist) - $($disc.title)." }
    } catch { Write-Host "LRCLIB found nothing for $($disc.artist) - $($disc.title)." }
  }
  if ($lrc) {
    $lines = ConvertFrom-Lrc $lrc
    if ($lines.Count) {
      $json = [ordered]@{ version = 1; lines = $lines } | ConvertTo-Json -Depth 4 -Compress
      Set-Content -LiteralPath (Join-Path $lyricsOut "$($disc.id).json") $json -Encoding utf8NoBOM
    }
  }
  Write-Host ("{0,-22} {1,4} s  {2}" -f $disc.id, $info.Seconds, $(if ($lrc) { 'with lyrics' } else { 'no lyrics' }))
}

# ---------------------------------------------------------------- pack

# Only the songs built this run and earlier ones still in music/build.
$ids = @(Get-ChildItem $soundDir -Filter *.ogg | ForEach-Object BaseName | Sort-Object)
$sounds = [ordered]@{}
foreach ($id in $ids) { $sounds["music.$id"] = @{ sounds = @(@{ name = "starcrumbs:music/$id"; stream = $true }) } }
Set-Content (Join-Path $packDir 'assets/starcrumbs/sounds.json') ($sounds | ConvertTo-Json -Depth 6) -Encoding utf8NoBOM
$mcmeta = @{ pack = @{ pack_format = 15; description = 'Starcrumbs: songs for the Magic Jukebox' } } | ConvertTo-Json -Depth 3
Set-Content (Join-Path $packDir 'pack.mcmeta') $mcmeta -Encoding utf8NoBOM
$icon = Join-Path $root 'kubejs/assets/starcrumbs/textures/block/magic_jukebox_side.png'
if (Test-Path $icon) { Copy-Item $icon (Join-Path $packDir 'pack.png') -Force }
$zip = Join-Path $build "$packName.zip"
Remove-Item -LiteralPath $zip -ErrorAction SilentlyContinue
Compress-Archive -Path (Join-Path $packDir '*') -DestinationPath $zip
Write-Host "Resource pack: $packDir ($($ids.Count) songs; zip for friends: $zip)"

# ---------------------------------------------------------------- discs.jsonc

if ($jsoncChanged) {
  Set-Content $discsPath $jsonc.TrimEnd() -Encoding utf8NoBOM -NoNewline
  Add-Content $discsPath ''
  [void](Read-Discs)   # still valid
  if (-not $NoBuild) {
    & pwsh -NoProfile -File (Join-Path $root 'tools/build-quests.ps1')
    if ($LASTEXITCODE -ne 0) { throw 'tools/build-quests.ps1 failed' }
    $packwiz = Get-Command packwiz -ErrorAction SilentlyContinue
    if ($packwiz) { Push-Location $root; & $packwiz.Source refresh; Pop-Location }
    else { Write-Warning 'packwiz is not on PATH: run `packwiz refresh` yourself.' }
    Write-Host 'discs.jsonc changed: restart the game (disc items load at startup).'
  }
}

# ---------------------------------------------------------------- install

if (-not $NoInstall) {
  $targets = @($GameDir)
  $server = Join-Path $root 'run/server'
  foreach ($g in $targets) {
    if (-not (Test-Path $g)) { Write-Host "Game folder not found, skipped: $g"; continue }
    $rp = Join-Path $g "resourcepacks/$packName"
    if (Test-Path $rp) { Remove-Item -Recurse -Force $rp }
    New-Item -ItemType Directory -Force (Split-Path $rp) | Out-Null
    Copy-Item -Recurse $packDir $rp
    $lyr = Join-Path $g 'local/starcrumbs/lyrics'
    New-Item -ItemType Directory -Force $lyr | Out-Null
    Copy-Item (Join-Path $lyricsOut '*.json') $lyr -Force -ErrorAction SilentlyContinue
    $options = Join-Path $g 'options.txt'
    $entry = "`"file/$packName`""
    if ((Test-Path $options) -and -not (Select-String -LiteralPath $options -SimpleMatch $entry -Quiet)) {
      if (Get-Process javaw -ErrorAction SilentlyContinue) {
        Write-Host "Minecraft is open: enable '$packName' in Options > Resource Packs."
      } else {
        $text = Get-Content $options -Raw
        $text = [regex]::new('(?m)^(resourcePacks:\[.*?)\]').Replace($text, "`${1},$entry]", 1)
        Set-Content $options $text -NoNewline -Encoding utf8NoBOM
        Write-Host "Enabled '$packName' in $options"
      }
    }
    Write-Host "Installed into $g"
  }
  # Lyrics are read by the server (the jukebox floats them), so a local test
  # server gets them too; on a dedicated server copy music/build/lyrics there
  # into <server>/local/starcrumbs/lyrics.
  if (Test-Path $server) {
    $lyr = Join-Path $server 'local/starcrumbs/lyrics'
    New-Item -ItemType Directory -Force $lyr | Out-Null
    Copy-Item (Join-Path $lyricsOut '*.json') $lyr -Force -ErrorAction SilentlyContinue
  }
}

if ($problems) { Write-Warning "$problems song(s) were skipped (see above)."; exit 1 }
