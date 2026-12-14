<#
  The Littlestar album, dot-sourced by tools/build-quests.ps1 (it uses that
  script's Add-Text, $lang and $questIds). Reads tools/album/album.jsonc and:
    Get-AlbumChapter  builds the "album" chapter source: one invisible quest per
                      sticker (completed by the stage album_<key>), and images
                      for the page cards, empty slots and gold stickers.
    Write-AlbumData   writes kubejs/server_scripts/little_star/album_data.js
                      for the server (stickers, triggers with quest ids, lines).
  Layout: pages in two columns; each page a paper card, a ribbon with its icon,
  and 4 x 2 slots. Art: tools/art/album_art.py.
#>

$AlbumPageW = 9.0; $AlbumPageH = 6.0; $AlbumSlot = 1.75; $AlbumPerPage = 8

function Read-Album {
  $a = Get-Content (Join-Path $PSScriptRoot 'album.jsonc') -Raw | ConvertFrom-Json
  $pageKeys = @($a.pages | ForEach-Object { $_.key })
  $seen = @{}
  foreach ($s in $a.stickers) {
    if ($s.key -notmatch '^[a-z0-9_]+$') { throw "album: bad sticker key '$($s.key)'" }
    if ($seen.ContainsKey($s.key)) { throw "album: duplicate sticker key $($s.key)" }
    $seen[$s.key] = $true
    if ($pageKeys -notcontains $s.page) { throw "album: $($s.key) is on unknown page $($s.page)" }
    $t = $s.trigger
    if (-not $t -or -not ($t.stage -or $t.quest -or $t.quests -or $t.script)) { throw "album: $($s.key) has no trigger" }
    foreach ($f in 'title', 'hint', 'line') { if (-not $s.$f) { throw "album: $($s.key) is missing $f" } }
  }
  foreach ($p in $a.pages) {
    $n = @($a.stickers | Where-Object { $_.page -eq $p.key }).Count
    if ($n -gt $AlbumPerPage) { throw "album: page $($p.key) has $n stickers (max $AlbumPerPage); open a new page" }
  }
  return $a
}

function Get-AlbumSlot($pageIndex, $slotIndex) {
  $x0 = ($pageIndex % 2) * $AlbumPageW; $y0 = [math]::Floor($pageIndex / 2) * $AlbumPageH
  return @{
    x = $x0 + ($slotIndex % 4) * $AlbumSlot
    y = $y0 + 1.5 + [math]::Floor($slotIndex / 4) * $AlbumSlot
  }
}

function Get-AlbumChapter($album) {
  $tex = 'starcrumbs:textures/gui/album'
  $quests = @(); $images = @()
  for ($p = 0; $p -lt $album.pages.Count; $p++) {
    $page = $album.pages[$p]
    $x0 = ($p % 2) * $AlbumPageW; $y0 = [math]::Floor($p / 2) * $AlbumPageH
    $cx = $x0 + 1.5 * $AlbumSlot
    $titleKey = "starcrumbs.album.page.$($page.key)"
    [void](Add-Text $titleKey $page.title "album page $($page.key)")
    $images += [pscustomobject]@{ image = "$tex/page.png"; x = $cx; y = $y0 + 2.1; width = 7.6; height = 5.6; order = -5 }
    $images += [pscustomobject]@{ image = "$tex/ribbon.png"; x = $cx; y = $y0; width = 4.8; height = 1.2; order = -4; hover = $titleKey }
    $images += [pscustomobject]@{ image = "item:$($page.icon)"; x = $cx; y = $y0 - 0.05; width = 0.75; height = 0.75; order = -3; hover = $titleKey }
    $onPage = @($album.stickers | Where-Object { $_.page -eq $page.key })
    for ($i = 0; $i -lt $onPage.Count; $i++) {
      $s = $onPage[$i]; $pos = Get-AlbumSlot $p $i
      $hintKey = "starcrumbs.album.$($s.key).hint"
      [void](Add-Text $hintKey $s.hint "album $($s.key) hint")
      [void](Add-Text "starcrumbs.album.$($s.key).line" $s.line "album $($s.key) line" $false)
      [void](Add-Text "starcrumbs.album.$($s.key).title" $s.title "album $($s.key) title")
      $slot = if ($s.secret) { 'slot_secret' } else { 'slot' }
      $images += [pscustomobject]@{ image = "$tex/$slot.png"; x = $pos.x; y = $pos.y; width = 1.5; height = 1.5; order = -4; hover = $hintKey }
      $images += [pscustomobject]@{ image = "$tex/sticker.png"; x = $pos.x; y = $pos.y; width = 1.5; height = 1.5; order = -3; dependency = $s.key }
      $quests += [pscustomobject]@{
        key = $s.key; x = $pos.x; y = $pos.y; shape = 'none'; size = 1; icon = $s.icon; invisible = $true
        title = $s.title
        description = [pscustomobject]@{ en = @("&6$($s.line.en)"); pt = @("&6$($s.line.pt)") }
        tasks = @([pscustomobject]@{ type = 'gamestage'; stage = "album_$($s.key)" })
      }
    }
  }
  # The cover above the pages: red until the album is complete, then gold. The
  # stage album_complete is given by little_star/rewards.js at the last sticker.
  $coverX = $AlbumPageW / 2 + 1.5 * $AlbumSlot; $coverY = -1.9
  $images += [pscustomobject]@{ image = "$tex/cover.png"; x = $coverX; y = $coverY; width = 1.6; height = 2.0; order = -3; hover = 'starcrumbs.album.cover' }
  $images += [pscustomobject]@{ image = "$tex/cover_gold.png"; x = $coverX; y = $coverY; width = 1.6; height = 2.0; order = -2; hover = 'starcrumbs.album.cover.gold'; dependency = 'album_complete' }
  $quests += [pscustomobject]@{
    key = 'album_complete'; x = $coverX; y = $coverY; shape = 'none'; size = 1; icon = 'starcrumbs:fallen_star'; invisible = $true
    title = [pscustomobject]@{ en = 'The album, complete'; pt = 'O álbum completo' }
    description = [pscustomobject]@{ en = @('&6Every sticker. The cover turned gold.'); pt = @('&6Todas as figurinhas. A capa ficou dourada.') }
    tasks = @([pscustomobject]@{ type = 'gamestage'; stage = 'album_complete' })
  }
  foreach ($k in $album.lines.PSObject.Properties) { [void](Add-Text "starcrumbs.album.line.$($k.Name)" $k.Value "album line $($k.Name)" $false) }
  return [pscustomobject]@{
    key = 'album'; order = 0; icon = 'starcrumbs:fallen_star'; _file = 'album/album.jsonc'
    title = [pscustomobject]@{ en = 'Littlestar''s Album'; pt = 'Álbum da Estrelinha' }
    subtitle = [pscustomobject]@{ en = 'The moments our island lived'; pt = 'Os momentos que nossa ilha viveu' }
    hideLines = $true
    quests = $quests; images = $images
  }
}

function Write-AlbumData($album, $questIds, $root) {
  $stickers = foreach ($s in $album.stickers) {
    $t = [ordered]@{}
    if ($s.trigger.stage) { $t.stage = $s.trigger.stage }
    $qs = @(); if ($s.trigger.quest) { $qs += $s.trigger.quest }; if ($s.trigger.quests) { $qs += $s.trigger.quests }
    if ($qs.Count) {
      $t.quests = @(foreach ($q in $qs) {
        if (-not $questIds.ContainsKey($q)) { throw "album: $($s.key) triggers on unknown quest $q" }
        $questIds[$q]
      })
    }
    if ($s.trigger.script) { $t.script = $true }
    [ordered]@{ key = $s.key; page = $s.page; icon = $s.icon; secret = [bool]$s.secret; planned = [bool]$s.planned; trigger = $t }
  }
  $data = [ordered]@{
    chapter = Get-QuestId 'chapter/album'
    pages = @($album.pages | ForEach-Object { $_.key })
    stickers = @($stickers)
    milestones = @($album.milestones)
  }
  $json = $data | ConvertTo-Json -Depth 6 -Compress
  $js = "// priority: 100`n// Generated by tools/build-quests.ps1 from tools/album/album.jsonc. Do not edit.`nglobal.littleStarAlbumData = $json`n"
  $dir = Join-Path $root 'kubejs/server_scripts/little_star'
  New-Item -ItemType Directory -Force $dir | Out-Null
  [IO.File]::WriteAllText((Join-Path $dir 'album_data.js'), $js, [Text.UTF8Encoding]::new($false))
}
