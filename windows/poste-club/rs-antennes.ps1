# rs-antennes.ps1 — assistant « commutateur d'antennes » de la Remote Station, sur le PC du club.
#
# Pour le commutateur d'antennes de la page Station (6 antennes au plus) quand il est sur le réseau du club :
# - Antenna Genius 4O3A (ou un clone qui en reprend le protocole) : liaison TCP (port 9007), commandes
#   « port get », « port set <A|B> auto=0 source=MANUAL rxant=n txant=n » et « antenna list » de son API publiée ;
# - carte relais réseau (Tasmota, ESP, carte Ethernet…) : adresse http:// appelée pour choisir l'antenne.
# Chrome ne peut pas ouvrir de liaison TCP, ni appeler une adresse http du réseau local depuis la page https : ce petit
# programme le fait à sa place. (La carte relais USB, elle, est pilotée par la page Station directement.)
# - Écoute seulement sur http://127.0.0.1:18097 (le PC lui-même ; rien n'est ouvert sur le réseau).
# - N'obéit qu'aux pages des sites listés dans $Origines (Chrome envoie toujours l'adresse du site appelant).
# - Ne joint que des adresses IPv4 du réseau local (10.x, 172.16 à 31.x, 192.168.x) ou de ce PC (127.x), écrites en
#   chiffres ; http:// seulement, sans nom ni mot de passe dans l'adresse, sans suivre de redirection.
# - Antenna Genius : changement refusé si l'Antenna Genius voit le TRX en émission (tx=1).
# - À part de l'assistant « carte son » (rs-carte-son.ps1) et du relais DX Commander : si un antivirus le bloque, le
#   reste continue de marcher.
# - Lancé au démarrage de Windows par la tâche planifiée « RemoteStation antennes » (voir installer-antennes.cmd).
# - Journal : rs-antennes.log, à côté de ce fichier.
param(
  [int]$Port = 18097,
  [string[]]$Origines = @('https://remote.op0p.be')
)
$ErrorActionPreference = 'Stop'
$Version = '1'
$Journal = Join-Path $PSScriptRoot 'rs-antennes.log'

function Ecrire([string]$t) {
  try {
    if ((Test-Path $Journal) -and (Get-Item $Journal).Length -gt 1MB) { Move-Item -Force $Journal ($Journal + '.ancien') }
    Add-Content -Path $Journal -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  ' + $t) -Encoding UTF8
  } catch { }
}

function Repondre($ctx, [int]$code, $obj) {
  $req = $ctx.Request
  $res = $ctx.Response
  $o = $req.Headers['Origin']
  if ($o -and ($Origines -contains $o)) {
    $res.AddHeader('Access-Control-Allow-Origin', $o)
    $res.AddHeader('Vary', 'Origin')
    $res.AddHeader('Access-Control-Allow-Methods', 'GET, POST')
    $res.AddHeader('Access-Control-Allow-Headers', 'Content-Type')
    $res.AddHeader('Access-Control-Allow-Private-Network', 'true')
    $res.AddHeader('Access-Control-Max-Age', '600')
  }
  $res.StatusCode = $code
  $b = [Text.Encoding]::UTF8.GetBytes((ConvertTo-Json -InputObject $obj -Compress -Depth 4))
  $res.ContentType = 'application/json; charset=utf-8'
  $res.ContentLength64 = $b.Length
  $res.OutputStream.Write($b, 0, $b.Length)
  $res.Close()
}

# Adresse permise : IPv4 du réseau local ou de ce PC, écrite en chiffres (pas de nom : rien d'autre ne peut être joint)
function AdresseLocale([string]$h) {
  if ($h -notmatch '^\d{1,3}(\.\d{1,3}){3}$') { return $false }
  $ip = $null
  if (-not [System.Net.IPAddress]::TryParse($h, [ref]$ip)) { return $false }
  $b = $ip.GetAddressBytes()
  if ($b.Length -ne 4) { return $false }
  return ($b[0] -eq 10) -or ($b[0] -eq 172 -and $b[1] -ge 16 -and $b[1] -le 31) -or ($b[0] -eq 192 -and $b[1] -eq 168) -or ($b[0] -eq 127)
}

function LireCorps($req) {
  if ($req.ContentLength64 -gt 4096) { throw 'demande trop longue' }
  $lu = New-Object System.IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
  $t = $lu.ReadToEnd()
  $lu.Close()
  if ($t.Length -gt 4096) { throw 'demande trop longue' }
  return (ConvertFrom-Json $t)
}

# ---------------------------------------------------------------- Antenna Genius (TCP)
$Ag = $null       # liaison en cours (une seule demande à la fois)
$AgRecu = ''
$AgSeq = 0
$AgTampon = New-Object byte[] 4096
function AgFermer {
  try { if ($script:Ag) { $script:Ag.Close() } } catch { }
  $script:Ag = $null
  $script:AgRecu = ''
}
# Lit ce qui est arrivé (attente $us microsecondes au plus) ; faux si rien
function AgLire([int]$us) {
  $s = $script:Ag
  if (-not $s.Poll($us, [System.Net.Sockets.SelectMode]::SelectRead)) { return $false }
  if ($s.Available -eq 0) { throw 'liaison fermée par le commutateur' }
  $n = $s.Receive($script:AgTampon)
  $script:AgRecu += [Text.Encoding]::ASCII.GetString($script:AgTampon, 0, $n)
  if ($script:AgRecu.Length -gt 65536) { $script:AgRecu = '' }
  return $true
}
function AgLigne {
  $i = $script:AgRecu.IndexOfAny([char[]]"`r`n")
  if ($i -lt 0) { return $null }
  $l = $script:AgRecu.Substring(0, $i).Trim()
  $script:AgRecu = $script:AgRecu.Substring($i + 1)
  return $l
}
# Ouvre la liaison et lit le prologue « V4.0.22 AG » (un clone peut ne rien envoyer)
function AgOuvrir([string]$h, [int]$p) {
  if (-not (AdresseLocale $h)) { throw "adresse « $h » refusée : adresse IPv4 du réseau local, en chiffres (ex. 192.168.1.40)" }
  if ($p -lt 1 -or $p -gt 65535) { throw 'port TCP invalide' }
  AgFermer
  $s = New-Object System.Net.Sockets.Socket([System.Net.Sockets.AddressFamily]::InterNetwork, [System.Net.Sockets.SocketType]::Stream, [System.Net.Sockets.ProtocolType]::Tcp)
  $a = $s.BeginConnect($h, $p, $null, $null)
  if (-not $a.AsyncWaitHandle.WaitOne(2000)) { try { $s.Close() } catch { }; throw "pas de réponse de $h (port TCP $p) : allumé ? même réseau que ce PC ?" }
  try { $s.EndConnect($a) } catch { try { $s.Close() } catch { }; throw "$h refuse la liaison sur le port TCP $p" }
  $s.NoDelay = $true
  $script:Ag = $s
  $script:AgSeq = 0
  $pro = ''
  $t0 = [Environment]::TickCount
  while (-not $pro -and [Environment]::TickCount - $t0 -lt 700) {
    $null = AgLire 50000
    $l = AgLigne
    while ($l -ne $null) { if ($l -match '^V\d') { $pro = $l; break }; $l = AgLigne }
  }
  if ($pro -match '\bAUTH\b') { AgFermer; throw "l'Antenna Genius demande une authentification (accès à distance) : donnez son adresse sur le réseau local du club" }
  return $pro
}
# Une commande : réponses « R<n°>|<code hexa>|<message> » (plusieurs pour une liste) ; @{ code ; lignes }
function AgCmd([string]$c) {
  $script:AgSeq = ($script:AgSeq % 255) + 1
  $seq = $script:AgSeq
  $null = $script:Ag.Send([Text.Encoding]::ASCII.GetBytes("C$seq|$c`r"))
  $liste = $c -match ' list$'
  $lignes = New-Object System.Collections.ArrayList
  $code = $null
  $fin = $false
  $t0 = [Environment]::TickCount
  $calme = $t0
  while (-not $fin -and [Environment]::TickCount - $t0 -lt 2500) {
    if (AgLire 30000) { $calme = [Environment]::TickCount }
    elseif ($code -ne $null -and [Environment]::TickCount - $calme -gt 300) { $fin = $true }
    $l = AgLigne
    while ($l -ne $null -and -not $fin) {
      $m = [regex]::Match($l, "^[RC]$seq\|([0-9A-Fa-f]{1,8})\|(.*)$")
      if ($m.Success) {
        $code = [Convert]::ToInt64($m.Groups[1].Value, 16)
        $msg = $m.Groups[2].Value.Trim()
        if ($msg) { [void]$lignes.Add($msg) }
        if ($code -ne 0 -or -not $msg -or -not $liste) { $fin = $true }
      }
      if (-not $fin) { $l = AgLigne }
    }
  }
  if ($code -eq $null) { throw "pas de réponse à « $c »" }
  return @{ code = $code; lignes = @($lignes) }
}
# « port 1 auto=0 source=MANUAL band=3 rxant=1 txant=1 tx=0 inhibit=0 » → table des valeurs
function AgChamps([string]$l) {
  $t = @{}
  foreach ($m in [regex]::Matches($l, '(\w+)=(\S*)')) { $t[$m.Groups[1].Value] = $m.Groups[2].Value }
  return $t
}
function AgPort([int]$radio) {
  $r = AgCmd "port get $radio"
  if ($r.code -ne 0 -or -not $r.lignes.Count) { throw ("l'Antenna Genius ne donne pas l'état du port " + @('A', 'B')[$radio - 1] + ' (code 0x' + ('{0:X}' -f $r.code) + ')') }
  return (AgChamps $r.lignes[0])
}

# ---------------------------------------------------------------- carte relais réseau (HTTP)
function HttpAppel([string]$u) {
  $m = [regex]::Match($u, '^http://(\d{1,3}(?:\.\d{1,3}){3})(:(\d{1,5}))?(/[\x21-\x7e]*)?$')
  if (-not $m.Success) { throw 'adresse refusée : http://<adresse IP du réseau local>/… (sans nom ni mot de passe)' }
  $h = $m.Groups[1].Value
  if (-not (AdresseLocale $h)) { throw "adresse $h refusée : réseau local seulement" }
  if ($m.Groups[3].Success -and ([int]$m.Groups[3].Value -lt 1 -or [int]$m.Groups[3].Value -gt 65535)) { throw 'port invalide' }
  $q = [System.Net.HttpWebRequest]::Create($u)
  $q.Method = 'GET'
  $q.Timeout = 3000
  $q.ReadWriteTimeout = 3000
  $q.AllowAutoRedirect = $false
  $q.KeepAlive = $false
  $q.Proxy = $null
  $code = 0
  try {
    $r = $q.GetResponse()
    $code = [int]$r.StatusCode
    $r.Close()
  } catch [System.Net.WebException] {
    if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode; try { $_.Exception.Response.Close() } catch { } }
    else { throw "$h ne répond pas (allumée ? même réseau que ce PC ?)" }
  }
  if ($code -lt 200 -or $code -ge 300) { throw "$h répond HTTP $code" }
  return $h
}

$ecoute = New-Object System.Net.HttpListener
$ecoute.Prefixes.Add("http://127.0.0.1:$Port/")
try { $ecoute.Start() } catch { Ecrire "impossible d'écouter sur le port $Port : $($_.Exception.Message)"; exit 1 }
Ecrire "démarré (version $Version, port $Port, sites autorisés : $($Origines -join ', '))"

while ($ecoute.IsListening) {
  $ctx = $ecoute.GetContext()
  try {
    $req = $ctx.Request
    $o = $req.Headers['Origin']
    $chemin = $req.Url.AbsolutePath.ToLower()
    if ($req.HttpMethod -eq 'OPTIONS') {
      Repondre $ctx 200 @{ ok = $true }
    } elseif ($o -and -not ($Origines -contains $o)) {
      Ecrire "refusé : $($req.HttpMethod) $chemin depuis $o"
      Repondre $ctx 403 @{ ok = $false; msg = 'site non autorisé' }
    } elseif ($chemin -eq '/etat') {
      Repondre $ctx 200 @{ ok = $true; version = $Version }
    } elseif (-not $o -or $req.HttpMethod -ne 'POST') {
      Repondre $ctx 404 @{ ok = $false; msg = 'inconnu' }
    } elseif ($chemin -eq '/ag' -or $chemin -eq '/ag/lire') {
      $d = LireCorps $req
      $h = [string]$d.hote
      $p = 9007
      try { if ($d.port) { $p = [int]$d.port } } catch { $p = 0 }
      $radio = 1
      if ([int]$d.radio -eq 2) { $radio = 2 }
      $nomPort = @('A', 'B')[$radio - 1]
      $rep = @{ ok = $false }
      try {
        $pro = AgOuvrir $h $p
        $rep.prologue = $pro
        $e = AgPort $radio
        $rep.txant = [int]$e['txant']; $rep.rxant = [int]$e['rxant']; $rep.tx = [int]$e['tx']; $rep.auto = [int]$e['auto']
        if ($chemin -eq '/ag/lire') {
          if ($d.noms) {
            $l = AgCmd 'antenna list'
            $noms = @()
            foreach ($x in $l.lignes) {
              $m = [regex]::Match($x, '^antenna\s+(\d+)\s.*?\bname=(\S*)')
              if ($m.Success) { $noms += @{ n = [int]$m.Groups[1].Value; nom = ($m.Groups[2].Value -replace '_', ' ').Trim() } }
            }
            $rep.noms = $noms
          }
          $rep.ok = $true
        } else {
          $n = [int]$d.ant
          if ($n -lt 1 -or $n -gt 32) { throw "antenne $n inconnue" }
          if ($rep.tx -eq 1) { throw "l'Antenna Genius voit le TRX en émission (port $nomPort) : changement refusé" }
          $r = AgCmd "port set $radio auto=0 source=MANUAL rxant=$n txant=$n"
          if ($r.code -ne 0) {
            $t = ($r.lignes -join ' ')
            throw ("l'Antenna Genius refuse l'antenne $n sur le port $nomPort (code 0x" + ('{0:X}' -f $r.code) + $(if ($t) { ' : ' + $t } else { '' }) + ') — déjà prise par l''autre port, ou pas permise sur cette bande ?')
          }
          $e = AgPort $radio
          $rep.txant = [int]$e['txant']; $rep.rxant = [int]$e['rxant']; $rep.tx = [int]$e['tx']; $rep.auto = [int]$e['auto']
          if ($rep.txant -ne $n) { throw ("l'Antenna Genius est resté sur l'antenne " + $rep.txant + " (port $nomPort)") }
          $rep.ok = $true
          Ecrire "Antenna Genius $h : antenne $n sur le port $nomPort"
        }
      } catch {
        $rep.msg = $_.Exception.Message
        if ($chemin -eq '/ag') { Ecrire "Antenna Genius $h : $($rep.msg)" }
      }
      AgFermer
      Repondre $ctx 200 $rep
    } elseif ($chemin -eq '/http') {
      $d = LireCorps $req
      $urls = @($d.urls | Where-Object { $_ } | ForEach-Object { [string]$_ })
      if ($urls.Count -lt 1 -or $urls.Count -gt 3) {
        Repondre $ctx 400 @{ ok = $false; msg = '1 à 3 adresses' }
      } else {
        $rep = @{ ok = $false }
        $h = ''
        try {
          foreach ($u in $urls) { $h = HttpAppel $u; Start-Sleep -Milliseconds 80 }
          $rep.ok = $true
          Ecrire "carte relais réseau $h : $($urls.Count) appel(s) réussi(s)"
        } catch {
          $rep.msg = 'carte relais réseau : ' + $_.Exception.Message
          Ecrire $rep.msg
        }
        Repondre $ctx 200 $rep
      }
    } else {
      Repondre $ctx 404 @{ ok = $false; msg = 'inconnu' }
    }
  } catch {
    Ecrire "erreur : $($_.Exception.Message)"
    try { Repondre $ctx 500 @{ ok = $false; msg = $_.Exception.Message } } catch { }
  }
}
