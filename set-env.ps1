# set-env.ps1 — Force l'usage du Node officiel pour ce projet
# Exécuter au début de chaque session PowerShell : . .\set-env.ps1

$nodeOfficiel = "C:\Program Files\nodejs"
if (-not (Test-Path "$nodeOfficiel\node.exe")) {
    Write-Host "ERREUR : Node officiel introuvable à $nodeOfficiel" -ForegroundColor Red
    return
}

# Forcer le Node officiel en tête du PATH pour cette session
$env:PATH = "$nodeOfficiel;" + ($env:PATH -split ';' | Where-Object {
    $_ -ne $nodeOfficiel -and $_ -ne "C:\Users\ASUS\AppData\Roaming\npm\nodejs"
}) -join ';'

Write-Host "Node actif : $((Get-Command node).Source)" -ForegroundColor Green
Write-Host "Version    : $(node --version)" -ForegroundColor Green
Write-Host "npm actif  : $((Get-Command npm).Source)" -ForegroundColor Green
Write-Host "Version    : $(npm --version)" -ForegroundColor Green
