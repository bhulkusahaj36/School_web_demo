# Windows equivalent of build/parts/build.sh. Usage: powershell -File build\build.ps1 [-Out path]
# Joins the parts into <repo>\index.html and applies the shared compactor. Requires Node and npm ci --prefix build.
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
# Keep the existing output untouched if compaction or syntax validation fails.
$Out = [IO.Path]::GetFullPath($Out)
$tmp = Join-Path (Split-Path $Out -Parent) ('.school-build-' + [IO.Path]::GetRandomFileName())
try {
    [IO.File]::WriteAllText($tmp, $sb.ToString(), $enc)
    & node (Join-Path $PSScriptRoot 'compact-app.cjs') $tmp
    if ($LASTEXITCODE -ne 0) { throw 'Application compaction failed' }
    # Same-directory replacement, only after successful parser validation.
    if ([IO.File]::Exists($Out)) { [IO.File]::Replace($tmp, $Out, [NullString]::Value) }
    else { [IO.File]::Move($tmp, $Out) }
} finally {
    if ([IO.File]::Exists($tmp)) { [IO.File]::Delete($tmp) }
}
Write-Host ("parts: " + ($files -join ' '))
Write-Host ("{0} bytes -> {1}" -f (Get-Item $Out).Length, $Out)
