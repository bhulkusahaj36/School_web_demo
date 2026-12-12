# Windows equivalent of build/parts/build.sh. Usage: powershell -File build\build.ps1 [-Out path]
# Joins the parts into <repo>\index.html, inlining the EN dictionary. No node syntax check (run `node --check` yourself if wanted).
param([string]$Out)
$ErrorActionPreference = 'Stop'
$P = Join-Path $PSScriptRoot 'parts'
if (-not $Out) { $Out = Join-Path (Split-Path $PSScriptRoot -Parent) 'index.html' }
$enc = New-Object System.Text.UTF8Encoding($false)
$head = [IO.File]::ReadAllText((Join-Path $P '01-head.html'), $enc)
$dict = [IO.File]::ReadAllText((Join-Path $P 'i18n-en.dict.js'), $enc)
$marker = "<script>try{if(JSON.parse(localStorage.getItem('anandvan.session')"
$i = $head.IndexOf($marker); if ($i -lt 0) { throw 'dictionary marker not found in 01-head.html' }
$j = $head.IndexOf('</script>', $i) + 9
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append($head.Substring(0, $i) + '<script>' + $dict + '</script>' + $head.Substring($j))
[void]$sb.Append([IO.File]::ReadAllText((Join-Path $P 'body.html'), $enc))
# C-locale (ordinal) filename order, same as build.sh
$files = Get-ChildItem $P -Filter '*.js' | Where-Object { $_.Name -match '^[0-9][0-9]' -and $_.Name -notlike '01-*' } | Sort-Object { $_.Name } -Culture ([cultureinfo]::InvariantCulture) | ForEach-Object { $_.Name }
$files = [string[]]$files; [Array]::Sort($files, [StringComparer]::Ordinal)
foreach ($f in $files) { [void]$sb.Append([IO.File]::ReadAllText((Join-Path $P $f), $enc)) }
[void]$sb.Append("</script>`n</body>`n</html>`n")
[IO.File]::WriteAllText($Out, $sb.ToString(), $enc)
Write-Host ("parts: " + ($files -join ' '))
Write-Host ("{0} bytes -> {1}" -f (Get-Item $Out).Length, $Out)
