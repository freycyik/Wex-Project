param([ValidateSet('ascii','poly')][string]$Style = 'ascii', [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$port = if ($env:WEX_DEMO_PORT) { [int]$env:WEX_DEMO_PORT } else { 4194 }
$origin = "http://127.0.0.1:$port"
function Test-WexPreview {
    try {
        $response = Invoke-WebRequest -Uri "$origin/ready" -Method Get -UseBasicParsing -TimeoutSec 2
        return ($response.Content -eq 'WEX-STUDIO')
    } catch { return $false }
}
if (-not (Test-WexPreview)) {
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    $work = Start-Process -FilePath $node -WorkingDirectory $root -ArgumentList 'server.cjs' -WindowStyle Hidden -PassThru
    $ok = $false
    for ($i=0; $i -lt 25; $i++) {
        Start-Sleep -Milliseconds 200
        if (Test-WexPreview) { $ok = $true; break }
        if ($work.HasExited) { break }
    }
    if (-not $ok) { throw "Wex could not start on port $port. Run node server.cjs to see details." }
    Set-Content -LiteralPath (Join-Path $root '.wex-preview.pid') -Value $work.Id -Encoding ascii
}
$url = "$origin/?style=$Style"
Write-Output $url
if (-not $NoBrowser) { Start-Process -FilePath $url }

