# installer-antennes.ps1 — installe (ou retire avec -Retirer) l'assistant « commutateur d'antennes » sur le PC du club.
# Copie rs-antennes.ps1 dans C:\ProgramData\RemoteStation et le fait démarrer avec Windows (tâche planifiée,
# compte SYSTEM, sans limite de durée, relancée si elle s'arrête). Seulement pour un commutateur d'antennes réseau
# (Antenna Genius 4O3A ou clone, carte relais réseau) ; la carte relais USB n'en a pas besoin.
param([switch]$Retirer)
$ErrorActionPreference = 'Stop'
$Nom = 'RemoteStation antennes'
$Dest = Join-Path $env:ProgramData 'RemoteStation'
$Script = Join-Path $Dest 'rs-antennes.ps1'

$t = Get-ScheduledTask -TaskName $Nom -ErrorAction SilentlyContinue
if ($t) {
  Stop-ScheduledTask -TaskName $Nom -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $Nom -Confirm:$false
}
if ($Retirer) {
  Remove-Item -Force $Script -ErrorAction SilentlyContinue
  Write-Host 'Assistant antennes retiré.'
  exit 0
}
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
try { Copy-Item -Force (Join-Path $PSScriptRoot 'rs-antennes.ps1') $Script }
catch {
  Write-Host "Copie impossible vers $Script : $($_.Exception.Message)"
  Write-Host "Un antivirus bloque sans doute ce fichier : ajoutez une exception pour le dossier $Dest et pour ce dossier-ci, puis recommencez."
  exit 1
}
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $Script + '"')
$quand = New-ScheduledTaskTrigger -AtStartup
$qui = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$regl = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -Priority 6 # priorité un peu basse : quelques changements d'antenne par jour
Register-ScheduledTask -TaskName $Nom -Action $action -Trigger $quand -Principal $qui -Settings $regl `
  -Description 'Remote Station : assistant du commutateur d''antennes (Antenna Genius, carte relais réseau) pour la page Station (http://127.0.0.1:18097)' | Out-Null
Start-ScheduledTask -TaskName $Nom
$r = $null
for ($i = 0; $i -lt 10 -and -not $r; $i++) {
  Start-Sleep -Seconds 2
  try { $r = Invoke-RestMethod -Uri 'http://127.0.0.1:18097/etat' -TimeoutSec 3 } catch { $r = $null }
}
if ($r -and $r.ok) { Write-Host "Assistant antennes installé et en marche (version $($r.version))." }
else { Write-Host "Installé, mais l'assistant ne répond pas. Un antivirus le bloque peut-être. Journal : $Dest\rs-antennes.log" }
