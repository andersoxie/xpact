# SEO check of the built site (dist/): one command instead of manual looking.
#   .\scripts\seo-check.ps1            (after npm run build)
# Checks per page: one <title> (<= 60 chars), meta description (70-160), canonical = its own URL,
# exactly one <h1>, real text in #root (prerendered), valid JSON-LD; plus robots.txt and sitemap.xml.
[CmdletBinding()]
param([string]$Dist = (Join-Path $PSScriptRoot "..\dist"), [string]$Site = "https://xpact.bsharp.se")

$ErrorActionPreference = "Stop"
$fail = 0
function Test-Rule([bool]$ok, [string]$what) {
	if ($ok) { Write-Host "  [x] $what" -ForegroundColor Green } else { Write-Host "  [ ] $what" -ForegroundColor Red; $script:fail++ }
}

$sitemap = [xml](Get-Content (Join-Path $Dist "sitemap.xml") -Raw)
$locs = $sitemap.urlset.url | ForEach-Object { $_.loc }
Write-Host "sitemap.xml: $($locs.Count) URLs"
Test-Rule ((Get-Content (Join-Path $Dist "robots.txt") -Raw) -match "Sitemap: $Site/sitemap.xml") "robots.txt names the sitemap"

foreach ($loc in $locs) {
	$path = $loc.Substring($Site.Length)
	$file = Join-Path $Dist (($path.TrimStart("/")) + "index.html")
	Write-Host "$path"
	$h = [IO.File]::ReadAllText($file)
	$titles = [regex]::Matches($h, "<title>([^<]*)</title>")
	Test-Rule ($titles.Count -eq 1 -and $titles[0].Groups[1].Value.Length -le 60) "one title, <= 60 chars ($($titles[0].Groups[1].Value.Length))"
	$desc = [regex]::Match($h, '<meta name="description" content="([^"]*)"').Groups[1].Value
	Test-Rule ($desc.Length -ge 70 -and $desc.Length -le 160) "description 70-160 chars ($($desc.Length))"
	Test-Rule ($h.Contains("<link rel=`"canonical`" href=`"$loc`"")) "canonical = $loc"
	Test-Rule ([regex]::Matches($h, "<h1[ >]").Count -eq 1) "exactly one h1"
	$root = [regex]::Match($h, '<div id="root">(.*)</div>\s*</body>', "Singleline").Groups[1].Value
	$text = ([regex]::Replace($root, "<[^>]+>", " ") -replace "\s+", " ").Trim()
	Test-Rule ($text.Length -gt 500) "prerendered text in the HTML ($($text.Length) chars)"
	$ld = [regex]::Matches($h, '<script type="application/ld\+json">(.*?)</script>')
	$okLd = $true
	foreach ($m in $ld) { try { $null = $m.Groups[1].Value | ConvertFrom-Json } catch { $okLd = $false } }
	Test-Rule ($ld.Count -ge 1 -and $okLd) "JSON-LD blocks parse ($($ld.Count))"
	Test-Rule ($h.Contains("google-site-verification")) "Search Console verification tag kept"
}
if ($fail) { Write-Host "$fail check(s) failed" -ForegroundColor Red; exit 1 } else { Write-Host "All SEO checks passed" -ForegroundColor Green }
