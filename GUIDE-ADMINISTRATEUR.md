# ULTIMATE REMOTE — guide des administrateurs

*Français · [English](ADMIN-GUIDE.md) · [Nederlands](BEHEERDERSGIDS.md) · [Deutsch](ADMINISTRATOR-HANDBUCH.md)*

Ce guide s'adresse aux personnes qui gèrent Ultimate Remote : le serveur (VPS), le PC du club et les comptes des membres.
Les membres, eux, ont le **manuel d'utilisation** ([MANUEL.md](MANUEL.md), aussi dans le dashboard, bouton **HELP**).

**Version décrite : 0.44.81.** L'historique complet est dans [CHANGELOG.md](CHANGELOG.md).

---

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Rôles et droits](#2-rôles-et-droits)
3. [Mettre à jour le serveur](#3-mettre-à-jour-le-serveur)
4. [Gérer les membres](#4-gérer-les-membres)
5. [Réglages du serveur (config.json)](#5-réglages-du-serveur-configjson)
6. [Le PC du club et la page Station](#6-le-pc-du-club-et-la-page-station)
7. [Jeton de la station](#7-jeton-de-la-station)
8. [Émission : autorisation et sécurités](#8-émission--autorisation-et-sécurités)
9. [Phonie à distance et égaliseurs](#9-phonie-à-distance-et-égaliseurs)
10. [MODE AUTO et bande latérale](#10-mode-auto-et-bande-latérale)
11. [Carnet de trafic et logs en ligne](#11-carnet-de-trafic-et-logs-en-ligne)
12. [Statistiques d'utilisation](#12-statistiques-dutilisation)
13. [Surveiller le serveur](#13-surveiller-le-serveur)
14. [Sauvegarder et restaurer](#14-sauvegarder-et-restaurer)
15. [Fichiers secrets](#15-fichiers-secrets)
16. [Problèmes fréquents](#16-problèmes-fréquents)
17. [Installation complète d'un nouveau serveur](#17-installation-complète-dun-nouveau-serveur)

---

## 1. Vue d'ensemble

```
 TRX ──USB──► PC du club (Chrome, page /station) ──internet──► VPS remote.op0p.be ◄── membres (navigateur)
```

| Élément | Où | Rôle |
|---|---|---|
| **Serveur** | VPS VEX `57.131.159.97`, dossier `/opt/remote-station`, service `remote-station` (port local 9000, derrière nginx) | Comptes, main, PTT et sécurités, décodage des modes numériques, carnet, statistiques |
| **Page Station** | PC du club, https://remote.op0p.be/station dans Chrome ou Edge | Pilote le TRX par le port USB (Web Serial), envoie la BF au serveur, joue les signaux d'émission et la voix des opérateurs vers le TRX |
| **Dashboard** | https://remote.op0p.be, navigateur de chaque membre | Face avant du TRX, écoute, modes numériques, phonie à distance, carnet |

- Le PC du club **se connecte vers** le VPS : aucun port à ouvrir au club (le CGNAT de Starlink ne gêne pas).
- Le serveur n'utilise **aucun paquet npm** : seulement Node.js.
- TRX pris en charge : **Yaesu FTX-1**, **FTDX10**, **FT-710** (en essai), **FTDX101D / MP**, **FTDX5000** (en essai), **Icom IC-7300**, **Icom IC-7760** (en essai). Un seul est en service à la fois, mais plusieurs peuvent rester branchés au PC du club.

---

## 2. Rôles et droits

| Rôle | Qui | Ce qu'il peut faire en plus |
|---|---|---|
| **Membre** | toute personne disposant d’un indicatif radioamateur, de n’importe quel pays, avec un compte créé par un administrateur | Piloter quand il a la main, écouter, émettre conformément à la licence de son pays, carnet (ses QSO) |
| **Membre sans émission** | compte créé avec `--no-tx` | Écoute et réglages seulement |
| **Écouteur** | indicatif ONL… | Jamais d'émission, ni TUNE, ni réglage de puissance |
| **Administrateur** | compte créé avec `--admin` | Page Station (PC du club), reprise de la main, changement de TRX à distance, rechargement de la page Station, lecture CAT, synchronisation des carnets en ligne, réglage du club de l'égaliseur du TRX, menus du FTX-1 (RADIO / CW / OPERATION / DISPLAY / EXTENSION / APRS SETTING, APRS BEACON), mise à l'heure du FTX-1, statistiques (/stats) |
| **Responsable de la station** | `stationEditors` (ON6DP, ON4LUC) | Modifier le jeton, la vitesse et les bits de stop de la page Station ; relancer la carte son du TRX à distance |

**Limites de licence** : chaque opérateur émet conformément à la licence de son pays, et le responsable de la station s’en assure en créant les comptes. Le serveur applique en plus des limites automatiques par préfixe, réglables dans `config.json` (`powerRules`, `licenceBands`, `rxOnlyPrefixes`) ; elles sont prêtes pour les licences belges : ON2 100 W, ON3 25 W et bandes de la licence de base (80, 40, 30, 20, 15, 10 m, 2 m, 70 cm), ONL jamais en émission.

---

## 3. Mettre à jour le serveur

### Depuis le dashboard : bouton « 🔔 Mise à jour » (à partir de la 0.39.15)

Le serveur regarde toutes les 30 minutes sur GitHub (github.com/on6dp/Ultimate-Remote, dépôt public) si une version plus récente est publiée. Si oui, **les administrateurs** voient en haut à droite du dashboard un bouton jaune **🔔 Mise à jour X.Y.Z** : la cloche bouge et sonne (un « ding-dong ») à son apparition — si le navigateur bloque le son avant le premier clic, elle sonne au premier clic dans la page.

1. Clic sur le bouton : version en service → nouvelle version, et la liste des nouveautés.
2. **Installer maintenant** → confirmer. Le VPS télécharge le paquet officiel sur GitHub, **vérifie son empreinte SHA-256**, le décompresse dans `/opt` et lance `install.sh` (comme à la main). La station est coupée **environ une minute** ; tous les membres connectés sont prévenus.
3. Pendant l'installation, le bouton passe en bleu ⏳ avec l'étape en cours ; en cas d'échec, rouge ⚠ avec la raison (bouton **Réessayer**).
4. À la reconnexion, le dashboard affiche « ✓ Ultimate Remote X.Y.Z installée : rechargez la page (Ctrl+F5) ».

- **La toute première fois**, il faut faire la mise à jour **à la main** (ci-dessous) : c'est `install.sh` qui met en place le programme de mise à jour. Tant qu'il n'est pas en place, le volet du bouton montre les commandes à taper.
- Sécurité : le serveur Ultimate Remote (utilisateur `remotestation`) ne fait qu'écrire le numéro de version voulu dans `/opt/remote-station/update/request`. C'est un service de root séparé (`remote-station-update.path` / `.service`, programme `/usr/local/sbin/remote-station-update`, que le service ne peut pas modifier) qui télécharge depuis l'adresse GitHub fixée dans ce programme, vérifie et installe. Le serveur n'a aucun droit d'administrateur du VPS.
- Journal de chaque mise à jour : `sudo tail -40 /var/log/remote-station-update.log`.
- Couper la vérification : `"updateCheck": false` dans `config.json`.
- Accès internet du serveur utilisés : raw.githubusercontent.com (versions), www.hamqsl.com (propagation, toutes les 30 min, cadre Propagation de la page SSB).
- L'instance de test (test.op0p.be) est mise à la même version par `install.sh`, comme avant.

### À la main

Chaque version est livrée sous forme d'archive `remote-station-X.Y.Z.tar.gz` (dossier [releases/](releases/README.md) du dépôt GitHub, avec ses empreintes SHA-256).

1. Copier l'archive dans `/home/on6dp` avec **WinSCP** (supprimer les anciennes archives pour ne pas se tromper).
2. Dans **PuTTY**, une commande à la fois :

```bash
sudo tar -xzf /home/on6dp/remote-station-X.Y.Z.tar.gz -C /opt
```
```bash
sudo chown -R remotestation:remotestation /opt/remote-station
```
```bash
sudo systemctl restart remote-station
```
```bash
grep '"version"' /opt/remote-station/package.json
```

**Ou, en une seule commande après la décompression** (à partir de la 0.28.0) : `install.sh` refait les droits, met à jour le service si besoin, redémarre et vérifie que le serveur répond :

```bash
sudo bash /opt/remote-station/deploy/install.sh
```

3. **Ctrl+F5** sur le dashboard. La page Station du club se recharge **toute seule** quand le serveur a changé de version (sauf pendant une émission) ; sinon, un administrateur clique le voyant **STATION** du dashboard → « ↻ Recharger la page Station ».

- Le `chown` est **obligatoire** après chaque décompression, sinon `adduser.js` répond « permission denied ».
- La mise à jour garde les comptes, la configuration, le carnet, les journaux, les macros, les profils de micro et les images SSTV.
- Si l'ancien design s'affiche encore après une mise à jour : supprimer d'abord `public` et `lib`, puis refaire la décompression :
  `sudo rm -rf /opt/remote-station/public /opt/remote-station/lib`.

---

### Instance de test (test.op0p.be)

Un 2ᵉ serveur sur le même VPS, indépendant de celui du club : dossier `/opt/remote-station-test`, service `remote-station-test`, port 9001, son propre site. On y essaie un TRX (bouton « Tester sans radio (simulation) » de sa page Station, ou le vrai TRX d'un beta-testeur branché chez lui) **sans toucher à la station du club**.

1. Chez l'hébergeur du domaine (op0p.be) : enregistrement **A** `test` → adresse IP du VPS (la même que `remote`).
2. Sur le VPS, une fois le DNS en place :
   ```
   sudo bash /opt/remote-station/deploy/install-test.sh --domaine test.op0p.be --email votre@adresse
   ```
3. Ensuite, chaque mise à jour du serveur du club (`install.sh`) met aussi l'instance de test à la même version (ses données gardées).

- Repris du serveur du club **une seule fois**, à la création : `config.json` (nom « TEST · … », port 9001, **jeton de station neuf**) et `users.json` (mêmes comptes et mots de passe). Rien ne repart vers le serveur du club.
- Sur l'instance de test : carnet de test séparé, pas de logs en ligne, **pas de PSK Reporter**, **pas de spot envoyé au DX cluster** (`clusterSpot: false` ; les spots sont lus sous l’indicatif de la station suivi de -8, pour ne pas gêner la liaison -7 du serveur principal).
- Essai sans TRX : `https://test.op0p.be/station` → choisir le TRX (ex. Yaesu FTDX5000) → **Tester sans radio (simulation)** ; puis `https://test.op0p.be/ftdx5000` ou le dashboard dans un autre onglet.
- Beta-testeur avec son TRX : il ouvre `https://test.op0p.be/station` chez lui (compte administrateur nécessaire pour la page Station), choisit son TRX et son port.
- Journal : `sudo journalctl -u remote-station-test -f` · arrêt et retrait du service : `sudo bash /opt/remote-station/deploy/install-test.sh --retirer` (le dossier reste).

## 4. Gérer les membres

Les commandes se lancent dans PuTTY avec `sudo`. Le chemin complet permet de les taper depuis n'importe quel dossier.

| Action | Commande |
|---|---|
| Ajouter un membre (ou changer son mot de passe) | `sudo -u remotestation node /opt/remote-station/adduser.js ON4XXX` |
| Ajouter un administrateur | `sudo -u remotestation node /opt/remote-station/adduser.js ON4XXX --admin` |
| Membre sans émission | `sudo -u remotestation node /opt/remote-station/adduser.js ON4XXX --no-tx` |
| Supprimer un membre | `sudo -u remotestation node /opt/remote-station/adduser.js --del ON4XXX` |
| Lister les membres (droits, désactivés, dates de fin) | `sudo -u remotestation node /opt/remote-station/adduser.js --list` |
| Autres indicatifs personnels d’un membre (ON6DP peut aussi émettre sous OP0P) | `sudo -u remotestation node /opt/remote-station/adduser.js --indicatifs ON6DP OP0P` (sans indicatif après le sien : retirés) ; le membre se reconnecte (F5) |
| **Désactiver** un membre (affiliation non renouvelée) | `sudo -u remotestation node /opt/remote-station/adduser.js --disable ON4XXX` |
| Le **réactiver** | `sudo -u remotestation node /opt/remote-station/adduser.js --enable ON4XXX` |
| Accès **jusqu'à une date** incluse | `sudo -u remotestation node /opt/remote-station/adduser.js --until ON4XXX 2027-03-31` |
| Retirer la date de fin | `sudo -u remotestation node /opt/remote-station/adduser.js --until ON4XXX` |
| Même date de fin pour **tous** (sauf administrateurs) | `sudo -u remotestation node /opt/remote-station/adduser.js --until-all 2027-03-31` |

- Le mot de passe est **demandé deux fois** et ne s'affiche pas pendant la frappe (normal). 8 caractères au moins.
- Le compte est actif tout de suite, sans redémarrage. Relancer la commande sur un compte existant **remplace son mot de passe**.
- Remettre le mot de passe au membre **en privé** (de vive voix, message personnel), jamais dans un groupe.

**Affiliation à la section LGE.** Un membre qui ne renouvelle pas est **désactivé** (`--disable`) plutôt que supprimé : son compte, ses QSO et ses statistiques restent, et `--enable` le rétablit. Avec une **date de fin** (`--until`, ou `--until-all` en début d'année), l'accès s'arrête tout seul le lendemain ; il suffit de reporter la date au renouvellement. Le membre voit « Compte … désactivé / expiré le … » (seulement avec le bon mot de passe), et une session ouverte est fermée dans les 30 secondes.

**Créer plusieurs comptes d'un coup** (un indicatif par ligne dans `membres.txt`, copié dans `/home/on6dp`) :

```bash
sudo install -m 644 /home/on6dp/membres.txt /tmp/membres.txt
```
```bash
cd /opt/remote-station && sudo -u remotestation node importusers.js /tmp/membres.txt
```
```bash
sudo mv /opt/remote-station/comptes-*.csv /home/on6dp/ && sudo chown on6dp: /home/on6dp/comptes-*.csv
```

Le fichier `comptes-AAAA-MM-JJ.csv` contient les mots de passe générés : les remettre aux membres, puis **supprimer le fichier** du VPS et de votre PC. Les comptes existants ne sont pas modifiés (option `--reset` pour leur donner un nouveau mot de passe).

**Un même compte sur deux PC** : la nouvelle connexion remplace l'ancienne (la première est coupée). Chacun doit avoir son propre compte.

---

## 5. Réglages du serveur (config.json)

Fichier `/opt/remote-station/config.json`. Le modifier avec `sudo nano /opt/remote-station/config.json`, puis :

```bash
sudo systemctl restart remote-station
```

| Réglage | Par défaut | Rôle |
|---|---|---|
| `clubName`, `stationCall` | — | Titre de la page (ex. « Mon radio-club », « ON4ABC / OR4ABC ») |
| `digiCall`, `stationGrid` | ex. ON4ABC, JO20 | Indicatif et locator des modes numériques |
| `clubCalls` | ex. ON4ABC, OR4ABC | Indicatifs du club proposés dans « TX call » |
| `allowTx` | `false` | Autorise l'émission (section 8) |
| `txRanges` | Région 1 IARU | Plages d'émission autorisées (Hz) |
| `maxTxSeconds` | 120 | Durée maximale d'une émission |
| `remoteVoice` | `true` | Phonie à distance (section 9). `false` : le PTT garde le micro du club |
| `bandPlan` | `true` | MODE AUTO, plan de bande IARU Région 1 (section 10) |
| `refData` | `true` | Téléchargement des listes IOTA / WWFF / POTA / BOTA / LLOTA / SOTA pour le carnet (section 11). `false` : pas de téléchargement, les cases de référence restent utilisables à la main |
| `sdrAnt` | 2 | Antenne du TRX (ANT n) qui est aussi celle du RX888 : la page SDR passe toute seule sur le RX888 quand le récepteur choisi est sur cette antenne (section 6, « Page SDR et agent SDR ») |
| `autoSideband` | `true` | LSB sous 10 MHz, USB au-dessus, au changement de bande (section 10) |
| `controlIdleMinutes` / `sessionIdleMinutes` | 15 / 15 | Main libérée / membre déconnecté après ce temps sans action |
| `idleExempt` | ON6DP, ON4LUC et l’indicatif de la station | Jamais déconnectés pour inactivité (la main est quand même libérée) |
| `rememberDays` | 7 | Jours pendant lesquels un navigateur reste connecté |
| `controlMaxMinutes`, `controlWarnSeconds`, `controlAskMinutes` | 45 min, 120 s, 15 min | Équité : la main passe au membre qui l'a demandée après 45 min (avertissement 2 min avant, jamais pendant une émission) ; 0 = sans limite |
| `licenceBands` | ON3 : 80, 40, 30, 20, 15, 10 m, 2 m, 70 cm | Bandes permises en émission par début d'indicatif |
| `powerRules`, `defaultMaxWatts` | ON2 100 W, ON3 25 W, sinon 1500 W | Puissance maximale selon l'indicatif |
| `rxOnlyPrefixes` | ONL | Indicatifs en écoute seule |
| `onlyPrefixes` | (vide) | Connexion : vide = tout indicatif radioamateur du monde (format UIT et préfixe d'un pays DXCC de `cty.dat`) et les écouteurs belges ONL… ; une liste (ex. `["ON","OO","OP","OQ","OR","OS","OT"]`) restreint de nouveau à ces préfixes. L'ancien `allowedPrefixes` n'est plus lu (0.44.49) |
| `allowedCalls` | (vide) | Exceptions : indicatifs spéciaux hors format admis nommément (`node adduser.js XX1XX --exception`, puis redémarrer le service) ; un identifiant sans chiffre (BONJOUR, ADMIN…) reste refusé |
| `maxSwr`, `swrHoldMs` | 2,5, 700 ms | Coupure de l'émission sur ROS élevé (0 = pas de protection) |
| `tunerAuto` | `true` | Tuner remis en service à chaque changement de bande HF / 6 m |
| `txSilenceSeconds`, `txHardMaxSeconds` | 120, 300 | Chien de garde de la page Station (TRX en émission sans modulation / en continu) ; en modes numériques (DATA, RTTY, PSK), 20 s sans modulation au plus (`txSilenceDigiMs`) |
| `digiAlcMax` | 10 | Limiteur d'ALC en émission numérique (% de la zone ALC du TRX ; Icom : 0 à 120 en CI-V = 100 %) ; 0 = sans |
| `ftxWatchdogMinutes` | 6 | Arrêt d'une séquence FT8 / FT4 / FT2 sans réponse |
| `stationEditors` | ON6DP, ON4LUC | Responsables de la station (section 2) |
| `stationTz` | Europe/Brussels | Fuseau des statistiques |
| `clusterHost`, `clusterPort`, `clusterCall`, `clusterCmds` | op0p.be, 8000 | DX cluster de la carte de bande ; `clusterHost` vide = sans cluster. Les spots des opérateurs (case « Spot cluster » au log) passent par une courte liaison au même cluster sous l'indicatif de leur compte (pas `clusterCall` ni le TX call) ; journal `spot` |
| `updateCheck` | `true` | Vérifie toutes les 30 min sur GitHub si une nouvelle version existe : bouton « 🔔 Mise à jour » au dashboard des administrateurs (voir §3) ; `false` = pas de vérification |
| `pskReporter`, `pskAntenna` | `true`, vide | Stations FT8 / FT4 / FT2 décodées envoyées à PSK Reporter (pskreporter.info) toutes les 5 min sous `digiCall` et `stationGrid`, comme WSJT-X (UDP vers report.pskreporter.info:4739) ; `false` = arrêt ; `pskAntenna` : texte d'antenne affiché sur la carte |
| `qsyOrigins` | dx.op0p.be, cluster.op0p.be | Sites de DX cluster autorisés à caler le TRX sur un spot |
| `ftx1SubCat`, `ftx1SubSingle` | `true`, `false` | FTX-1 : MAIN / SUB par le dashboard (en réception simple : refusé, sauf essais) |
| `qo100If` | 144,5 / 432,5 / 1296,5 | FI des convertisseurs QO-100 |

Changer le titre sans éditeur :

```bash
sudo sed -i 's|"clubName": *"[^"]*"|"clubName": "Mon radio-club"|' /opt/remote-station/config.json
```

---

## 6. Le PC du club et la page Station

> **La page Station doit rester ouverte en permanence** sur le PC du club : elle relie le TRX au serveur (CAT série / USB, audio dans les deux sens, coupure du PTT si la liaison se perd). Fermée, la remote station est hors ligne pour tout le monde ; le carnet, les synchronisations, les confirmations et le cluster continuent sur le VPS. L'installateur la lance au démarrage de Windows (le jeton n'est demandé qu'une fois) ; PC sans mise en veille (Windows, écran, USB) ; après une mise à jour qui le demande, Ctrl+F5 dans la page sans la fermer ; réservée aux administrateurs.

### Installation (Windows 10 / 11)

Lancer `RemoteStation-Setup-X.Y.Z.exe` (dossier [releases/](releases/README.md)) et garder la partie **PC du club** cochée :
raccourci « Remote Station - Page Station » (Chrome avec les bons réglages, son sans clic préalable, pas de mise en pause), lancement au démarrage de Windows, pas de mise en veille. Détails : [windows/LISEZMOI-WINDOWS.md](windows/LISEZMOI-WINDOWS.md).

**Navigateur** : **Chrome ou Edge** obligatoirement (Firefox et Safari n'ont pas le Web Serial ; la page l'indique par un bandeau rouge).

### Première mise en route

1. Brancher le TRX en USB (pilote « Virtual COM Port » de Yaesu ; pilote Silicon Labs CP210x pour l'IC-7300 ; pilote USB Icom pour l'IC-7760).
2. Ouvrir la page Station et se connecter avec l'indicatif et le mot de passe d'un **administrateur** (le PC reste autorisé un an).
3. Le **jeton de la station** est repris tout seul du serveur : rien à recopier (section 7).
4. **Réglages** : choisir le **modèle du TRX** (la page se recharge avec son pilote), puis « **Choisir le port du TRX** ». Le journal doit afficher « … répond ».
5. **Audio du TRX** : « Activer l'audio », puis l'**entrée son** du TRX (« USB Audio CODEC »… jamais « Par défaut » ni « Communications »). La barre de niveau doit bouger.
6. **Sortie son vers le TRX** : la carte son USB du TRX (« Haut-parleurs (USB Audio CODEC) »), jamais les haut-parleurs du PC. Elle sert aux émissions numériques **et** à la phonie à distance.
7. Régler **Niveau d'émission** (numérique) et **Niveau phonie à distance** pour que l'ALC reste faible (section 9).
8. Chrome → Paramètres → Performances : « Toujours garder ces sites actifs » → ajouter `remote.op0p.be` ; désactiver l'économiseur d'énergie. Windows : mise en veille sur **Jamais**.
9. Garder la page Station **seule dans sa fenêtre** ; pour piloter depuis le PC du club, bouton « Ouvrir le dashboard dans une autre fenêtre ». **Une seule page Station à la fois**, quel que soit le PC.

### Assistant carte son (PC du club)

Petit programme Windows (PowerShell, tâche planifiée « RemoteStation carte son », compte SYSTEM) qui :
- relance la carte son USB du TRX quand elle se fige (à la demande de la page Station ou du dashboard, seule après 45 s de silence) et la répare si Windows la met en erreur ;
- coupe la mise en veille USB de Windows (cause fréquente d'une carte son figée) ;
- met l'horloge de Windows à l'heure à la milliseconde, comme NetTime (au démarrage, toutes les heures, et bouton « ⟳ Mettre à l'heure » de l'onglet Synchro) — désinstaller NetTime.

Installation ou mise à jour : sur la page Station (administrateur connecté), lien **« Télécharger l'assistant carte son »** (affiché tant que l'assistant manque ou n'est pas à la dernière version) → décompresser (remplacer l'ancien dossier) → double-clic sur `installer-poste-club.cmd` (tout le PC du club : VSPE — conseillé pour partager le port du TRX —, DX Commander, OmniRig, assistant, relais DX Commander, démarrage avec Windows, menu Démarrer ; déjà installé → P passer / E écraser) ou sur `installer-carte-son.cmd` (l'assistant seul) → « … en marche (version 8) ». **Version 5** : priorité basse et surveillance de la carte son une fois par minute (requête limitée à la carte son du TRX), plus légère pour le PC du club. Retrait : `retirer-carte-son.cmd`. Journal : `C:\ProgramData\RemoteStation\rs-carte-son.log`.

**Membres** : pour écouter et piloter, **Chrome ou Edge** aussi. Sous Firefox, l'écoute du TRX peut être hachée.

### Commutateur d'antennes (0.44.80)

Commutateur externe de **6 antennes au plus**, réglé sur la page Station (carte « Commutateur d'antennes ») ; au dashboard, un bouton par antenne dans le cadre **Antenne** pour celui qui a la main.
- **Types** : carte relais USB « LCUS » (CH340, 9600 bps, trame `A0 n° état somme`), pilotée par la page Station en Web Serial (1 relais par antenne, ou code binaire sur les relais 1 à 3) ; carte relais réseau (adresse http:// avec `{n}` ou `{i}`) et Antenna Genius 4O3A ou clone (TCP 9007, `port set <1|2> auto=0 source=MANUAL rxant=n txant=n`), par l'**assistant antennes** `rs-antennes.ps1` (`http://127.0.0.1:18097`, tâche planifiée « RemoteStation antennes », compte SYSTEM ; `installer-poste-club.cmd` étape 6 ou `installer-antennes.cmd`). L'assistant ne joint que des adresses IPv4 privées écrites en chiffres, en http:// sans identifiants ni redirection.
- **Réglages** gardés dans le navigateur du PC du club (comme le port du TRX), réglables par tout administrateur de la page Station, jeton STATION compris (pas de verrou depuis 0.44.81) ; la page les redit au serveur à chaque connexion (`antsw_cfg`). Rien dans `config.json`.
- **Sécurités** (serveur) : changement réservé à celui qui a la main, refusé pendant une émission (PTT, CW, TXW, TX lu sur le TRX) ou moins de 4 s avant une émission FT programmée ; un seul changement à la fois. L'émission est bloquée (`txBlockReason`) pendant le changement, après un changement raté ou sans réponse de la page Station en 9 s (position incertaine, jusqu'au prochain choix réussi), et sur une antenne « réception seule ». La page Station refuse aussi le changement si elle voit le TRX en émission ; l'assistant le refuse si l'Antenna Genius voit le port en émission (`tx=1`).
- **Journal** : événement `antenna` (visible des membres : qui, quelle antenne) et `antenna_fail`.
- Antenna Genius manœuvré sur place ou en mode automatique : relu toutes les 25 à 30 s, le dashboard suit.
- Pas encore : le rotor (azimut).

### Réglages des TRX

| TRX | Menu du TRX | Port à choisir | Vitesse |
|---|---|---|---|
| **FTX-1** (firmware MAIN 1.08 ou plus) | Operation setting → General : CAT-1 RATE 38400, CAT-1 CAT-3 STOP BIT 1 bit, RPTT SELECT OFF, PC KEYING OFF | Enhanced COM Port (CAT-1) | 38400 |
| **FTDX10** | Operation setting → General : CAT RATE 38400, **CAT RTS OFF**, RPTT SELECT OFF | Enhanced COM Port | 38400 |
| **FT-710** (en essai) | OPERATION SETTING → GENERAL : CAT-1 RATE 38400 ; RPTT SELECT OFF dans les menus des modes ; PC KEYING OFF (mis sur DTR par la station pour la CW au manipulateur, si choisi) | Enhanced COM Port | 38400 |
| **FTDX101D / MP** | OPERATION SETTING → GENERAL : CAT RATE 38400, **CAT RTS OFF**, CAT TOT 100 ms, RPTT SELECT OFF | Enhanced COM Port (le Standard sert à la manipulation DTR) | 38400 |
| **IC-7300** | MENU → SET → Connectors → CI-V : USB Baud Rate 115200, Address 94h, USB Echo Back OFF ; USB SEND et USB Keying OFF | port USB de l'IC-7300 | 115200 |
| **FTDX5000** (pas de port USB) | Menu 032 CAT RATE 38400, 033 CAT TIME OUT TIMER 100 ms, **034 CAT RTS DISABLE** ; son : interface USB (RigExpert TI-5000, SignaLink…) sur la prise DATA, 069 DATA IN SELECT = DATA | adaptateur USB ↔ RS-232 (FTDI) sur la prise CAT | 38400, **2 bits de stop** (1 si le TRX ne répond pas) |
| **IC-7760** | Câble USB sur le port **[USB B] de la tête de commande** (pas le bloc RF) ; MENU → SET → Connectors → CI-V : adresse B2h, « CI-V USB (A) Echo Back » OFF ; USB SEND / USB Keying OFF ; USB AF/IF Output → Output Select = AF ; MOD Input → DATA1 MOD = USB | 1er des deux ports COM du port [USB B] (USB (A)) | 115200 (port USB virtuel) |

- **FTDX10 / FTDX101 : CAT RTS doit être sur OFF**, sinon la liaison CAT tombe toutes les 2 secondes (voyant vert puis orange).
- Aucun autre logiciel (WSJT-X, logbook…) ne doit utiliser le port CAT en même temps.
- **FTDX5000 (en essai)** : pilote écrit d'après le manuel CAT (FA / FB sur 8 chiffres, SPLIT par FT2 / FT3, FR 0–3, menus EX sur 3 chiffres). À vérifier au premier essai : puissance lue / réglée en watts (PC005–PC200), TUNE (`AC002;`), largeurs SH, double réception (FR2). Pas encore : CONTOUR / APF, macros CW (mémoire KM du TRX), double décodage (une seule voie son).
- **IC-7760 (en essai)** : pilote écrit d'après le guide CI-V Icom (octobre 2024) : MAIN = VFO A, SUB = VFO B ; réglages de chaque récepteur par la commande 29 (29 00 MAIN, 29 01 SUB) ; 25 / 26 fréquence et mode de chaque côté ; 07 D0 / D1 côté sélectionné, 07 C0 / C1 DUAL WATCH, 07 B0 échange, 07 B1 égalise ; phonie à distance : DATA OFF MOD (1A 05 01 29) mis sur USB le temps de l'émission. À vérifier au premier essai : puissance 14 0A en watts (0–255 ↔ 0–200 W supposé), son USB (une voie, ou MAIN | SUB en stéréo), port COM (USB (A)). Simulation : page Station → Icom IC-7760 → Tester sans radio.
- **CW par DTR** (facultatif, plus réactif) : page Station → « Port de manipulation CW (DTR)… » → le 2ᵉ port USB du TRX (Standard COM Port). Le menu PC KEYING du TRX est mis sur DTR tout seul pendant l'émission.
- **Clé CW à distance** (palettes ou pioche des opérateurs, depuis la 0.37.174) : elle passe **obligatoirement** par ce port DTR. Sans lui, la page Station refuse (« 2e port USB du TRX (manipulation DTR) non ouvert »). Après la mise à jour, **recharger la page Station** (Ctrl+F5) : une ancienne page refuse la clé à distance. Premiers essais **sur charge fictive**, en présence d'un membre au club.
- **Clé des opérateurs chez eux** : rien à installer au club ni chez eux. Chaque opérateur relie sa clé à **son** PC par une interface USB, jamais par la carte son : adaptateur **USB → RS-232 DB9 mâle** (CH340 / PL2303 / FTDI) avec une prise **DB9 femelle à bornier** : commun de la clé → **broche 4 (DTR)**, point → **6 (DSR)**, trait → **8 (CTS)** (le commun ne va **pas** sur la broche 5 GND), puis « Câble USB-série (DSR / CTS) » dans la page **TRX CW** (onglet CW → 🎛 TRX CW). Autres solutions : adaptateur VBand / Vail, ou Arduino Pro Micro (masse → GND, point → A2, trait → A3). Les câbles USB « TTL » (4 ou 6 fils) et les câbles console USB → jack ne conviennent pas pour une double palette. Détails, essai au trombone et liste du matériel : aide, section 12.6 « Brancher une double palette ».

### Changer de TRX

- **Au club** : page Station → Réglages → « Modèle du TRX ». La première fois pour un modèle, choisir son port ; il est ensuite mémorisé par modèle.
- **À distance** (administrateurs) : dashboard → clic sur le voyant **STATION** en haut à gauche → choisir le TRX. Possible seulement si ce TRX est branché au PC du club et que son port a déjà été choisi une fois, et jamais pendant une émission. La main est conservée.
- **Plusieurs TRX branchés au même PC** (chacun sur son port USB) : la page Station retient pour **chaque modèle** son port CAT (identité USB du câble) et sa carte son (entrée et sortie). Préparation au club, une fois par TRX : sélectionner le modèle, « Choisir le port du TRX », choisir l'entrée et la sortie son, « Enregistrer et reconnecter ». Ensuite la commutation à distance prend quelques secondes.
- À la mise à jour vers la 0.27.0, la carte son déjà réglée est reprise pour le TRX en service à ce moment-là ; pour les autres modèles, choisir leur carte son une fois après la première commutation.

### Face avant (page /ftdx101)

- `https://remote.op0p.be/ftdx101` : la photo de la face avant du FTDX101MP (prise par ON6DP), avec une zone cliquable par touche et par bouton rotatif. Mêmes comptes, même main, mêmes sécurités que le dashboard ; le dashboard ne change pas.
- Fichiers : `public/face.html`, `public/js/face.js` (fonctionnement), `public/css/face.css`, `public/faces/ftdx101.webp` (photo, voyants allumés effacés) et `public/faces/ftdx101.js` (position et fonction de chaque touche, en pixels de la photo).
- **Vérifier ou corriger les zones** : `https://remote.op0p.be/ftdx101?zones=1` montre les contours et la position de la souris ; corriger les nombres dans `faces/ftdx101.js`.
- **Autre modèle** (ex. FTDX10) : une photo `faces/ftdx10.webp`, une description `faces/ftdx10.js` sur le même modèle, la route `'/ftdx10': '/face.html'` dans `server.js` et la ligne `<script src="/faces/ftdx10.js">` dans `face.html`.
- **FTDX5000** (`/ftdx5000`, en essai) : `faces/ftdx5000.webp` = face avant du logiciel Yaesu PCC-5000 (2× 1100 × 684 : voyants et chiffres de l'afficheur éteints) + réplique de l'afficheur (disposée comme celle du TRX : VFO-A en haut, S-mètre du SUB au milieu, VFO-B en bas ; toutes les valeurs dessinées éteintes, rallumées par `glows` aux zones `VR` relevées par le script de dessin) et cadre de l'écran dessous ; `faces/ftdx5000.js` (zones relevées sur l'image 1018 × 318 puis × 1100/1018 ; `glows` : voyants rallumés en color-dodge ; `texts` : chiffres en direct). Touches sans commande CAT dans le manuel (VRF, CONT/APF, R.FLT, TXW, mémoires) : message d'explication. Touches ANT (AN 0 / AN 1) / ATT / IPO / R.FLT / AGC « sided » (côté de vfoSel). CONT/APF : CO P1 0 P3 (000 OFF, 001 CONTOUR, 002 APF), CO P1 1 P3 (fréquence 01 – 40 = 100 – 4000 Hz) ; nombre de chiffres de P3 repris de la réponse du TRX (`coDig`, `coFDig`) car le manuel est ambigu. R.FLT : RF P1 P2 (réglage 0 AUTO, 1 15k, 2 6k, 3 3k, 4 600, 5 300) ; réponse P3 1 – A (4 – 6, 9, A = AUTO) → `roof` / `roofAuto` (et B).
- **IC-7760** (`/ic7760`, en essai) : `faces/ic7760.webp` = photo Icom de la tête de commande (1634 × 581, coins blancs retirés, écran et petit écran noircis, voyants TX/RX éteints) ; `faces/ic7760.js` : positions relevées sur la photo puis × 570/740 pour que l'écran de la page ait la taille de celui du FTDX101 (`dualIcom` : écran Icom — colonne de touches ANT / P.AMP / ATT / DIGI-SEL / IP+ / AGC / COMP, en-têtes ANT · BW · SFT, galvanomètres réduits, « VFO [mode] [FIL] », fréquence en police Icom, scope à droite de la colonne (`lay.scopeX`), rangée <MENU1> · SPAN/EDGE · HOLD · CENT/FIX · MAIN/SUB · DUAL · EXPD/SET en touches bleues, texte Arial 900 blanc 11 px, touche SPAN nommée EDGE quand le scope du récepteur sélectionné est en FIX (grand écran : S-mètre / Po et SWR en barres de même largeur (SWR 1 → 0, 3 → 0,6, ∞ → 1), police Arial pour tout l'écran (`#face[data-model='ic7760'] .lcd text`, pas de zéro barré), fréquence à y 80, case TX 22 × 13 en gras (`.lcd text.i76-txt`) sur le VFO qui émet, DUAL-W au-dessus de SPLIT entre les deux VFO (x 285, y 24 / 43, 11 px gras), fréquence du MAIN finissant avec ses barres (x0 + 194), bloc du VFO-B (en-tête, barres, ligne VFO) décalé de 56 et aligné à droite sur sa fréquence, en-tête ANT · BW · SFT en blanc gras 9 px, `lay` lowY 96 / scopeY 108 / scopeH 184 ; petit écran `FACE.subMeter` : galvanomètre Icom S / Po / SWR / COMP du récepteur sélectionné + date, SUB DISP (`L.subDisp`) ⇄ filtre ; tableau AGC (appui long sur AGC) : CI-V 29 0x 1A 04 = constante du mode et du FAST/MID/SLOW en cours (00 OFF, 01 – 13), cases pas encore lues = valeurs d'usine ; chiffres Arial 900 blancs `.lcd text.i76agc-v` ; 1/4 en CW/RTTY/PSK = pas du grand bouton ÷ 4 sur la page (pas de commande CI-V) ; SIDETONE = 1A 05 02 86 ; accord DIGI-SEL = `dsShift` (14 13 29, appui long sur DIGI-SEL → colonne MULTI) ; clic sur la case MULTI déjà choisie = ON/OFF (digiSel, proc, moni) ; fenêtres `L.i76pop` (ant / bw / sft / band / finp) : ANT = 12 0n rr (29), RX ANT = contrôle `rxAnt`, largeur = `filWi` (1A 03 29 : SSB/CW/PSK 0 – 40, RTTY 0 – 31, AM 0 – 49, pas en FM), SFT = pbtIn + pbtOut ensemble (~50 Hz par cran), forme SHARP/SOFT = `filShape` (16 56 29) ; BAND STACKING tenu par la page (localStorage `rs.face.i76bstk`, par récepteur et par bande ; le registre 1A 01 du TRX n'est pas utilisé) ; « RFG » quand rf / rfB < 250 (en-tête en DUAL, sous MET Po en SINGLE) ; voyants POWER (bleu, `connected`), TUNER / NB / NR / APF / NOTCH (blancs) et VOX/BK-IN (bleu) en chemins `circ()` dans FACE.leds ; repère ▼ de chiffre (`L.digit`, `i76DigitAt` par getExtentOfChar : MHz = BAND STACKING au clic, ▼ MHz par appui long ; kHz / Hz = ▼ ; grand bouton et molette sur la fréquence = pas de ce chiffre) ; écran MENU (`buildGrid(…, 3)` : 3 rangées de 5, icône ANTENNA ; MEMORY / SCAN / MPAD / RECORD à faire) ; colonnes NB (nbLvl, DEPTH 1A 05 03 63, WIDTH 1A 05 03 64) et NR (nrLvl) comme la colonne NOTCH (`L.mmKind = 'notch'`, ouverte quand le notch manuel du récepteur sélectionné passe en service ; position 14 0D ≈ 300 – 2700 Hz pour le repère N du filtre) ; MULTI-FUNCTION METER (`L.i76meter`, MENU → METER, même place que FUNCTION ; Po 15 11, ALC 15 13, COMP 15 14, SWR 15 12, Id 15 16, Vd 15 15 ; pas de TEMP en CI-V) ; FUNCTION (`I76_FUNC` : 9 touches sous le scope raccourci par `placeScope`, I76_FTOP = 186 ; DPD = 16 67) ; TWIN-PBT (IC-7760) : bague = BW (les deux PBT en sens contraire), bouton = SFT (les deux ensemble), `pbtTurn76` / `pbt76` (valeurs envoyées en priorité, BW par 50 Hz, SFT par 25 Hz, mêmes valeurs dans l'en-tête, le petit écran et le cadre #icPbt, placé à gauche pour le MAIN et à droite pour le SUB), voyant blanc quand un PBT n'est pas au milieu ; petit écran : 3e galvanomètre `LCD.mS` (copie de l'aiguille en RX, mesure `L.metSel` en TX), barres Multi-function `L.metMulti`, SUB DISP sans exception en un seul scope ; Others → Information → Version : tableau `I76_VER` de face.js (relevé à la main, aucune commande CI-V ; à mettre à jour après une mise à jour du firmware ; MAC et n° de série volontairement pas dans le dépôt) ; fenêtre MODE : mode choisi affiché tout de suite (`L.popModeAt`, 2,5 s) et 26 00 / 26 01 relu au cycle suivant (`_readBack` dans station-core.js) ; bandeau du scope (`LCD.i76hdr`) : 27 1A / 1F / 1D / 19 relus dans la boucle lente, Max Hold et Scope during Tx (1A 05 02 09 / 02 08) lus une fois ; SCOPE SET : 1A 05 02 08 … 02 23, Fixed Edges 02 24 … 02 71 (contrôle `exEdge`) ; <MENU2> : 27 19 (REF), 27 1A (SPEED), 27 1F (RBW), 27 1D (VBW) ; SET → Display : 1A 05 01 84 … 01 99 (pct = 2 octets 0000 – 0255, rgb = 3 × 2 octets écrits par le contrôle `exRgb` ; 01 98 / 01 99 lecture seule), fenêtre de liste `L.exList` ; MENU → ANTENNA : 1A 05 03 44 … 03 48 (TYPE, lecture seule), 03 49 … 03 60 (ANTENNA MEMORY, 2 octets : ANT 00 – 03, RX-ANT 00/01), 03 61 (TEMP-M), 03 62 ([ANT] SW) — écriture refusée par le serveur aux non-administrateurs (`EX[n].wAdmin`) ; M.SCOPE (IC-7760) : `L.i76meter` → `L.i76mtOnly` → scope ; petit écran filtre : waterfall du son reçu (canvas dans un foreignObject), touches FIL / SHARP / MN au toucher ; DPD Adjustment : liste affichée, rien d’envoyé ; SET → Network : 1A 05 01 61 … 01 71, 01 76 (Network Name), Different Segment Settings 01 72 … 01 75 en lecture seule (rw false, exSet refusé), exRead refusé par le serveur aux non-administrateurs (`EX[n].admin`), IP = 4 × 2 octets BCD ; Display → Meter Type 1A 05 01 88 (Standard / Edgewise / Bar) pas encore utilisé ; SET (`buildI76Set`, 2 × 6 rubriques) avec arborescence du pilote (`EX_TREE` dossiers, `EX_MENUS` réglages, `EX_PARENT` pour ↩) ; Tone Control/TBW = 1A 05 00 01 … 00 22 (types hl, tone, tbw6 : bord bas 100/120/150/200/300/500, bord haut 2500/2700/2800/2900), réglés par la fenêtre `L.hlDlg` (+ / −, grand bouton) et envoyés à ↩ / EXIT par exSet, relus par exRead ; F-INP au clavier (repère orange « F-INP » à droite de FIL sur le VFO concerné pendant la saisie) ; SUB DISP 0 galvanomètre / 1 filtre / 2 bandes ; régions du scope selon `scDual` (0 → tout de suite le seul scope du récepteur sélectionné, sans attendre 1,5 s la fin des trames de l'autre) ; disposition selon `scDual` (`i76Layout` : SINGLE = galvanomètres en haut × 0,9, décalages I76_SINGLE, scope descendu de 72 par `placeScope`, petit écran sur le filtre ; DUAL = barres) ; DUAL-W (`local: i76dualW`) envoie aussi 27 13 ; fenêtre MODE (`modeKey`, SSB = LSB < 10 MHz sinon USB, DATA = USB-D1 à toute fréquence, affiché « USB-D1 ») ; loupe du scope (`ZM`, canevas `.fc-zoom`, 10 % de la largeur affichés sur 30 %) et glisser = accord continu (`tuneTo`) ; colonne MULTI selon le mode (`i76MultiItems` : SSB RF POWER/MIC GAIN/COMP/DIGI-SEL/MONITOR, CW avec KEY SPEED/CW PITCH/SIDETONE, RTTY/PSK RF POWER/DIGI-SEL/MONITOR, cases vides sans réglette) ; chiffres des galvanomètres en Arial gras droit via `#face[data-model='ic7760'] .mtr-num` ; grande fréquence à y 129, voyants à y 140 ; colonne de gauche : barrette `.i76-kon` cyan si en service, `.off` grise ; dégradés `i76btn` / `i76btnOn`, classes `.lcd-bot.i76b`), EXPD/SET masquée et six touches resserrées sous le scope quand la colonne MULTI est ouverte (↩ dans la colonne), appui long sur CENT/FIX = SCROLL-C / SCROLL-F (27 14 02/03), écran FUNCTION et menu MULTI Icom ; filtre du récepteur sélectionné dans le petit écran (`subLcd`) ; touches et TWIN PBT `sided` = récepteur sélectionné). Page SSB : 2e carte de bande (VFO-B) à droite pour les TRX à deux récepteurs. Scope du TRX : `27 00` du MAIN et du SUB (octet 1 = 00 / 01), assemblés à part par la page Station (`s: 1` pour le SUB), relayés par le serveur ; réglages 27 12 (MAIN/SUB), 27 13 (DUAL), 27 14 – 27 17 (CENTER/FIX, SPAN, EDGE, HOLD de chaque scope).
- Le FTDX101 a trois réglages en plus pour cette page : AF du récepteur SUB (`AG1`), BREAK-IN (`BI`) KEYER (`KR`), fonction de la bague MPVD (`SF0;` : grande touche VC TUNE = 2, arrêt = 3 SUB), fréquences CONTOUR / APF (`CO01;` `CO11;` `CO03;` `CO13;`) et VC TUNE (`VT0;` / `VT1;` : marche, position 000-255, installé ou non ; réglage `VT01+1;` / `VT01-1;` par la bague du grand bouton après la grande touche VC TUNE, à vérifier sur le vrai TRX), lus avec les autres ; ils n'apparaissent pas dans le dashboard. SYNC est géré par la page (les deux VFO accordés ensemble), pas par le TRX.
- Lectures « chaudes » (page Station, `station-core.js`) : une lecture lente dont la valeur vient de changer (bouton tourné sur le TRX) est relue à chaque cycle pendant 4 s (3 au plus à la fois) ; pas pour les mesures (S-mètre, PO, SWR…).
- Fenêtres séparées : ⧉ des onglets des modes numériques (→ `digi.html`, raccrochée à la face avant par `window.opener.RSHOST`, comme pour le dashboard) et ⧉ de la carte de bande (la colonne `#fcBm` est déplacée telle quelle dans une fenêtre ; mémorisée dans le navigateur sous `rs.face.bmwin`).

### Face avant du FTX-1 (page /ftx1) : menus du TRX

- Les menus **RADIO / CW / OPERATION / DISPLAY / EXTENSION / APRS SETTING** (écran FUNC, page 3, rangée du bas) et **APRS BEACON** (case APRS BEACON, en FM) sont réservés aux **administrateurs** (ON6DP, ON4LUC). Le serveur refuse `menu_read` / `menu_write` / `menu_dt` aux autres (`MENU.admin` dans `public/js/ftx1.js`).
- Table des menus : `MENU` dans `public/js/ftx1.js`, d'après le manuel CAT du FTX-1 (2508-C, Table 3 : commande `EX P1P2P3` + valeur), avec les libellés de l'écran du TRX quand ils diffèrent du manuel (RF/SQL VR : AUTO ; TUN/LIN PORT SELECT : OPTION, BAND DATA, CAT-3, GPO ; TUNER SELECT : OPTION, ATAS). Vérifié au club : puissances de la tête Field en dixièmes de watt (`060` = 6.0W, `100` = 10.0W), RPT SFT FREQ 144 / 430 MHz par pas de 50 kHz (`0152` = 7.60MHz ; le « 0100 » maximum du manuel est faux).
- Lecture : à l'ouverture d'un sous-menu puis toutes les 8 s tant que l'écran est ouvert ; pendant une lecture de menus, la page Station suspend ses lectures en rafale (sinon les réponses arrivent trop tard), 1,2 s d'attente par réglage.
- **Bloqués même pour les administrateurs** (`LOCK`) : CAT-1 / CAT-3 (vitesse, délai, bits d'arrêt : couperait la station), MOD SOURCE, USB MOD GAIN et RPTT SELECT (phonie à distance), PC KEYING et CW MEMORY 5 (CW à distance), PRMTRC EQ (profils EQUALIZER TRX, bouton « Ouvrir EQUALIZER TRX »), AUTO POWER OFF (le TRX ne se rallumerait pas). CAT-2 est réglable (la station n'utilise que CAT-1).
- Réglables par un administrateur : puissances maximales, QRP MODE, VOX SELECT, TX INHIBIT, EMERGENCY FREQ TX, REF FREQ ADJ, tuner / antennes, GPS, APRS (dont BEACON TYPE : en AUTO ou SMART, le TRX émet tout seul !), TIME ZONE…
- **DATE&TIME** : commande `DT0` (date aaaammjj) / `DT1` (heure locale hhmmss) ; bouton « Mettre à l'heure de votre PC » (main prise).
- Textes (MY CALL, CALLSIGN APRS, messages, statuts, groupes, symbole USER) : relus seulement. WIRES-X, DAY… : absents du manuel CAT, rien n'est envoyé (« au TRX »).
- **DTMF** (FUNC page 3) : mémoires 1 à 10 = `EX010328` à `EX010337` (0-9, A-D, *, #, « - » pour l'espace), lues par tous, écrites par l'opérateur qui a la main ; aucune tonalité n'est émise.
- **SPAN** du scope : `SS05` lu et écrit (2 = 5 kHz … 9 = 1 MHz). Le spectre de la page reste celui du son reçu.
- **ATT / IPO du SUB** : `RA0` / `PA` n'agissent que sur le côté en service ; la page les lit quand le SUB est actif et les garde, et refuse de les régler (ils changeaient le MAIN). Pas de commutation MAIN / SUB automatique (VS1 avait mis le TRX en émission).

### Commandes à distance (menu du voyant STATION, administrateurs)

| Commande | Effet |
|---|---|
| Nom d'un TRX | Passe sur ce TRX (la station redémarre quelques secondes) |
| ↻ Recharger la page Station | Recharge la page du PC du club (nouvelle version, page bloquée) |
| 🔊 Relancer la carte son du TRX | Responsables seulement : redémarre la carte son USB du TRX quand la BF ne passe plus (assistant carte son installé sur le PC du club) |
| ⌨ Lecture CAT… | Diagnostic : lit des valeurs brutes du TRX (lecture seulement) |

### Page SDR et agent SDR (RX888 MkII, 0.44.58)

La page **/sdr** (bouton **📡 SDR**) montre la bande comme SmartSDR (Flex) : panadapter, cascade, un drapeau par récepteur, bande passante grisée (bords à tirer sur le spectre ou la cascade : TWIN PBT des Icom, WIDTH + IF SHIFT des Yaesu), un panorama par VFO sur les TRX à deux récepteurs (RX888), clic ou glisser pour accorder, spots du cluster. Deux sources :

- **le scope du TRX** (IC-7300, IC-7760 : courbe CI-V 27 00 relayée par la page Station, comme pour les faces avant) ;
- **le RX888 de la station**, par **SDR++** et l'**agent SDR** (`agent/agent-sdr.js`, Node.js 22, sans dépendance) : 0 à 60 MHz.

**AUTO** : RX888 quand le récepteur choisi est sur l'antenne `sdrAnt` (2 par défaut, config.json), sinon scope du TRX ; sans scope (Yaesu), RX888 avec un bandeau. Le membre peut forcer la source (bouton SRC).

**Chemin des données.** SDR++ pilote le RX888 (firmware, débit, gain). Son module **IQ Exporter** (mode *Baseband*, *TCP (Server)*, 127.0.0.1:1234, *Int16*) envoie l'IQ brut (I et Q sur 16 bits, sans en-tête) à l'agent, sur le même PC.

L'agent :
- lit l'IQ seulement quand une page SDR est ouverte (sans page, il coupe la liaison avec SDR++ après 15 s) ;
- mesure le débit (4, 8, 16, 32 ou 64 MS/s) ;
- calcule une FFT de 2^12 à 2^20 points, assez fine pour la vue la plus zoomée : fenêtre de Blackman-Harris, FFT « quatre étapes » dans un fil d'exécution à part, puissance moyennée ;
- envoie, pour chaque **vue** demandée par une page (bas, haut, nombre de points ; deux vues par page quand elle montre un panorama par VFO, 0.44.62), une ligne de valeurs 0–255 en dBFS (−160 dBFS + 0,625 dB par pas ; 0 = pas de donnée), 10 fois par seconde.

Le serveur regroupe les vues identiques (16 au plus), les transmet à l'agent (`sdr_views`) et relaie chaque ligne (`sdr_line`) aux pages qui ont cette vue. Une ligne de 1500 points pèse environ 2 ko.

**Appairage** (administrateurs) : page SDR → SRC → ⚙ Agent SDR → code de 8 caractères (15 minutes, une fois). Ensuite, sur le PC de la station :

```
node agent-sdr.js --serveur https://votre-serveur --appairer ABCD-EFGH
agent-sdr.cmd            (boucle : relance l'agent s'il s'arrête, par exemple après sa mise à jour automatique)
node agent-sdr.js --etat (réglages, liaison avec SDR++, débit mesuré)
```

Le serveur ne garde que l'empreinte SHA-256 du jeton de l'agent (`logs/sdr-agents.json`, jamais publié). Le jeton est dans `agent-sdr.json`, à côté de l'agent, sur le PC de la station seulement. L'agent ne peut qu'envoyer son état et des lignes de spectre : il ne commande ni le TRX ni le serveur.

Réglages de l'agent (gardés dans `agent-sdr.json`) :
- `--iq 127.0.0.1:1234` : adresse de l'IQ Exporter ;
- `--centre 32` : fréquence centrale de SDR++ en MHz (défaut : la moitié du débit) ;
- `--debit 64` : débit en MS/s (défaut : mesuré) ;
- `--bande 0-60` : plage montrée, en MHz ;
- `--ips 10` : images par seconde ;
- `--fft-max 20` : 2^20 points au plus ; 21 si le PC suit.

Charge mesurée sur une machine de test à 2 cœurs : FFT de 2^20 points en 90 ms environ (2^19 : 40 ms) ; un PC de bureau récent fait mieux. Le gros du travail reste la lecture des 256 Mo/s de l'IQ par SDR++.

Antenne : le RX888 est sur une **antenne de réception séparée**. Son entrée doit rester protégée pendant les émissions de la station.

---

## 7. Jeton de la station

Le jeton autorise la page Station à se brancher sur le serveur. **Ne jamais le publier** (ni dans un message, ni sur GitHub, ni dans le programme).

- Il est dans `config.json` sur le VPS, et seulement là.
- La page Station le **reçoit toute seule** du serveur quand un administrateur y est connecté : changer de PC, redémarrer le PC ou le TRX ne demande rien. Un nouveau jeton est repris automatiquement.
- Le voir (sur le VPS uniquement) :

```bash
sudo grep stationToken /opt/remote-station/config.json
```

- Le changer (si on craint qu'il ait été vu) :

```bash
sudo sed -i "s/\"stationToken\": *\"[^\"]*\"/\"stationToken\": \"$(openssl rand -hex 24)\"/" /opt/remote-station/config.json
```
```bash
sudo systemctl restart remote-station
```

---

## 8. Émission : autorisation et sécurités

**Autoriser l'émission** (après les essais sur charge fictive, en présence d'un membre au club) :

```bash
sudo sed -i 's/"allowTx": *false/"allowTx": true/' /opt/remote-station/config.json
```
```bash
sudo systemctl restart remote-station
```

Pour tout couper : même commande avec `true` et `false` inversés.

**Sécurités** (aucune à régler, sauf mention) :

| Situation | Réaction |
|---|---|
| Le membre ne maintient plus le PTT (réseau coupé, onglet fermé) | Retour en réception après 1,5 s |
| Émission trop longue | Coupure après `maxTxSeconds` ; il faut relâcher puis réappuyer |
| Le PC du club perd le VPS pendant l'émission | Retour en réception après 2 s (côté club) |
| TRX en émission sans modulation 2 min (20 s en DATA / RTTY / PSK), ou en continu 5 min (PTT ou micro bloqué au club…) | Retour en réception par la page Station, même sans liaison avec le VPS |
| Fréquence d'émission hors des plages ou de la licence | PTT refusé, ou coupé si on sort de bande (fréquence réellement émise : VFO B en SPLIT, XIT compris) |
| Puissance au-delà de la licence | PTT refusé ou coupé, puissance ramenée à la limite |
| ROS au-delà de 2,5:1 pendant 0,7 s | Coupure ; PTT refusé sur ±25 kHz jusqu'à un TUNE réussi |
| TRX en émission sans demande (ex. après un réglage) | Retour en réception immédiat |
| VOX | Peut être coupé à distance, jamais activé ; PTT refusé tant qu'il est actif |
| Clé CW à distance : les données de l'opérateur n'arrivent plus | Clé relâchée par la page Station après 0,3 s ; émission terminée après 3 à 4 s |
| Clé CW à distance enfoncée plus de 5 s (clé bloquée, adaptateur en panne) | Clé relâchée, émission coupée |
| Clé CW à distance : manipulation sans pause plus de `maxTxSeconds` | Coupure ; reprise possible après une pause |

Conseil : régler aussi le **temporisateur d'émission (TOT)** dans le menu du TRX, dernière sécurité si le PC du club plante.

**Ampli linéaire** : la limite de puissance porte sur le TRX ; un ampli externe doit être hors circuit quand un ON3 opère.

**FT8 en HOUND (DXpédition FOX / SuperFox)** : choisi dans l'onglet FT8 (« Activité ») par celui qui a la main, pour toute la station ; noté dans le journal (`hound`, `v` : 0 normale, 1 FOX, 2 SuperFox). En HOUND, le serveur n'autorise que Tx1, Tx3 et Tx5, en 2e période ; arrêt sans RR73 du FOX après 11 périodes. Le décodeur SuperFox est dans le moteur WSJT-X fourni (`lib/bin/wsjtxd`, `wsjtxd.exe`) : rien à installer. Pensez à remettre « Normale » après une DXpédition.

---

## 9. Phonie à distance et égaliseurs

### Ce qui se passe à l'émission

Le membre active son micro dans le cadre TX (**SSB CONFIGURATION → Configuration micro**). Pendant l'appui sur PTT, sa voix part du navigateur vers le serveur, puis vers la page Station, qui la joue sur la **sortie son vers le TRX**. Juste avant l'émission, la page Station relit le menu « source de modulation » du mode et le met sur USB :

| TRX | Menu mis sur USB pendant la phonie à distance |
|---|---|
| FTX-1 | MOD SOURCE : EX010113 (SSB), EX010213 (AM), EX010312 (FM) → USB |
| FTDX10 | SSB MOD SOURCE EX010113 → REAR, REAR SELECT EX010114 → USB |
| FT-710 | MOD SOURCE : EX010114 (SSB), EX010214 (AM), EX010313 (FM) → USB |
| FTDX101D / MP | SSB MOD SOURCE EX010111 → REAR, REAR SELECT EX010112 → USB |
| FTDX5000 | SSB MIC SELECT EX103 → DATA (prise de l'interface son) |
| IC-7300 | DATA OFF MOD (CI-V 1A 05 00 66) → USB |
| IC-7760 | DATA OFF MOD (CI-V 1A 05 01 29) → USB |

- La valeur d'origine est **remise** 20 s après la dernière émission en phonie, ou dès que l'opérateur rend la main ou coupe son micro : **le micro du club refonctionne**.
- Aucun menu n'est changé pendant une émission. Si le menu ne peut pas être relu, **rien n'est émis** et l'opérateur est prévenu.
- Réglage du niveau : page Station → **Niveau phonie à distance**. Faire un essai sur charge fictive : l'ALC doit à peine bouger en SSB.
- Pour revenir au seul micro du club pour tout le monde : `"remoteVoice": false`.

### Égaliseur du micro (navigateur)

Chaque membre règle l'égaliseur de **son** micro (**MICRO EQ**) : coupe-bas, 3 bandes, coupe-haut, gain, réduction de bruit. Le type de micro est reconnu d'après le nom de l'entrée son. Les réglages sont gardés **par membre et par micro** dans `profiles.json` sur le serveur. Rien à faire pour l'administrateur.

### Égaliseur du TRX (Yaesu : menus PRMTRC)

**Equalizer TRX** règle les menus PRMTRC EQ1 à EQ3 du TRX (PROC coupé et PROC en service) :
FTX-1 EX030402 à 19, FTDX10 et FT-710 EX030302 à 19, FTDX101 EX030303 à 20.

- Chaque membre peut enregistrer **son profil** : il est mis au TRX quand il prend la main.
- Le **réglage du club** est remis quand il rend la main. La première fois qu'un profil est mis au TRX, le réglage en place est relu et gardé comme réglage du club.
- Un **administrateur** peut le redéfinir : Equalizer TRX → régler (ou « Lire le TRX ») → **Enregistrer comme réglage du club**.
- FTDX10 / FTDX101 : l'égaliseur n'agit que si **MIC EQ** est en service (bouton du cadre TX ; la fenêtre prévient s'il est coupé).
- À vérifier à l'écoute : l'égaliseur PRMTRC agit sûrement sur le micro du club ; sur la voix arrivant par l'USB, cela dépend du TRX.

### Phonie et contests (TRX SSB)

- Onglet **SSB** de la ligne des onglets du dashboard, ou bouton **SSB** de la ligne MODES de la face avant : page **/ssb** (TRX SSB) raccrochée à la page qui l'ouvre, comme le TRX CW, avec le PTT et la ligne SSB CONFIGURATION (micro, égaliseurs, entrée / sortie son). Rien à régler sur le serveur.
- Indicatifs probables : le serveur télécharge **MASTER.SCP** (supercheckpartial.com) au démarrage s'il manque, puis chaque semaine, dans `refdata/` (jamais sur GitHub). Sans accès à ce site, seuls les indicatifs du log du contest et les spots sont proposés.
- Score : estimation d'après le règlement de chaque contest (fonctions RULES de `public/js/ssbpage.js`) ; le score officiel reste celui du comité après contrôle des logs.
- Dashboard : le cadre SSB CONFIGURATION (micro, égaliseurs) n'est plus dans le cadre TX ; un bouton bleu « 🎙 Phonie : page TRX SSB » le remplace. Les faces avant n'ont pas ce bouton : le bouton SSB de leur ligne MODES ouvre la page TRX SSB.
- CW par DTR (FTX-1) : la page Station met PC KEYING sur DTR et BK-IN au premier message, attend 0,5 s que le TRX les applique (sinon les premiers signes partaient avant l'émission), puis les garde 90 s après le dernier message ou la dernière manipulation (macros enchaînées sans délai) avant de remettre PC KEYING sur OFF (tout de suite après un arrêt de sécurité). Après la mise à jour, Ctrl+F5 sur la page Station du club.
- Phonie à distance et mémoires vocales : la page Station du club rééchantillonne elle-même la voix (12 kHz → carte son du TRX) d'une trame à l'autre ; laissé au navigateur trame par trame, chaque raccord faisait un clic 50 fois par seconde (voix « robotique » sur l'air). Après la mise à jour, Ctrl+F5 sur la page Station du club.
- Voix naturelles (Piper, beaucoup plus humaines qu'espeak-ng) : `sudo bash /opt/remote-station/deploy/install-voix.sh` télécharge une fois Piper (MIT, GitHub) et 8 voix (huggingface.co, piper-voices ; français : Tom, Pierre et Jessica (upmc), Siwis ; anglais : Kristin, Amy, Jenny, Ryan, Joe ; ~60 à 110 Mo chacune) dans `/opt/remote-station/tts` (gardé par les mises à jour, jamais sur GitHub), fait un essai et redémarre le service ; elles apparaissent en tête de la liste Voix. Une voix de plus : `install-voix.sh en_GB-cori-high` (nom piper-voices) ; en retirer une : `install-voix.sh --retirer fr-gilles-low`.
- Voix **Kokoro** (les plus réalistes, modèle libre hexgrad/Kokoro-82M, Apache 2.0) : `sudo bash /opt/remote-station/deploy/install-kokoro.sh` crée un environnement Python dans `/opt/remote-station/tts/kokoro` (paquet PyPI `kokoro-onnx`, Python 3.10 à 3.13, `python3-venv` installé si besoin), télécharge le modèle (`kokoro-v1.0.onnx` et `voices-v1.0.bin`, GitHub thewh1teagle/kokoro-onnx, ~340 Mo), fait un essai et redémarre le service. Groupe « Voix Kokoro » en tête de la liste Voix (anglais US / GB : Heart, Bella, Nicole, Michael, Fenrir, Puck, Emma, Isabella, George, Fable ; français : Siwis), choisi d'office. Sur le processeur du VPS : quelques secondes par message. Retirer : `sudo rm -rf /opt/remote-station/tts/kokoro`.
- Messages vocaux en anglais ou en français (TRX SSB) : seules les voix naturelles (Kokoro, Piper) sont proposées ; espeak-ng (`sudo apt install espeak-ng`, déjà présent) n'est plus proposé ; voix lancées par le serveur sans shell ; mémoires dans `voicemem/` (textes dans `<INDICATIF>-tts.json`), refaites quand le TX call de l'opérateur change.
- Sans contest, le TRX SSB montre la fiche du carnet (même saisie que Logbooks) ; ses QSO portent le repère « ssbpage » : seule cette page reçoit la réponse (enregistré, doublon).
- Dans le dashboard, chaque onglet de mode ouvre sa page : TRX SSB, TRX CW (/cw), ou TRX DIGI (/digi, page des modes numériques) sur ce mode. Page TRX CW ouverte : le décodage CW est demandé tout seul pour sa fenêtre de réception.
- Liste des contests SSB (`public/js/contests.js`) avec l'échange d'une station belge et les catégories d'inscription ; pour la station du club, UBA DX et ON Contest donnent la section **LGE**. Les contests marqués « * » ont des catégories génériques : à vérifier dans le règlement de l'année, et à corriger dans `contests.js` si besoin.
- Les QSO vont dans le carnet général avec le contest et les échanges ; le bouton CABRILLO écrit l'en-tête avec la catégorie choisie (CATEGORY-OPERATOR, -POWER, -BAND, -ASSISTED, -MODE, -TRANSMITTER, -OVERLAY, -TIME).
- Touches F1 à F8 : mémoires vocales T1 à T8 de l'opérateur (VOICE TX, gardées sur le serveur dans `voicemem/`), mêmes contrôles que le PTT.

---

## 10. MODE AUTO et bande latérale

**MODE AUTO** (`bandPlan`) : quand le VFO entre dans une autre portion de bande (touche de bande, molette, flèches), le TRX prend une fois le mode du **plan de bande IARU Région 1** : CW, DATA-U (portion numérique et fréquences FT8 / FT4 / WSPR / JT65 / JTTY / SSTV), phonie (LSB sous 10 MHz, USB au-dessus, 60 m en USB), FM. Balises et segments mixtes : rien.

- **Le choix manuel l'emporte** : un mode choisi à la main reste tant qu'on reste dans la même portion. Un onglet numérique ou un spot du cluster impose aussi le sien.
- Chaque membre peut couper MODE AUTO (bouton vert à droite des bandes). Pour tout le monde : `"bandPlan": false`.
- Le plan est dans `public/js/bandplan.js` (portions et fréquences des modes numériques) : une limite se change là, puis mise à jour du serveur.

**Bande latérale automatique** (`autoSideband`) : au changement de bande, un VFO en LSB / USB est remis dans la bonne bande latérale. Quand MODE AUTO est en service, c'est le plan de bande qui décide.

Ces deux automatismes n'agissent que si un membre a la main (rien ne change pour quelqu'un qui tourne les boutons au club).

---

## 11. Carnet de trafic et logs en ligne

- **Base SQLite** (depuis 0.41.0) : le carnet est dans `/opt/remote-station/logs/logbook.db`, base SQLite intégrée à Node.js (`node:sqlite`, Node 22.13 ou plus ; le VPS a Node 24). Rien à installer ni à régler : pas de serveur de base de données, pas de mot de passe. MariaDB, présente sur le VPS pour un autre service, n'est pas utilisée.
  - **Première fois** : reprise automatique de `logbook.json` (copie gardée : `logbook.json.avant-sqlite-<date>`), nombre de QSO vérifié ; en cas d'écart, rien n'est changé et le serveur reste sur `logbook.json`.
  - Chaque QSO ajouté, corrigé ou supprimé est écrit seul (≈ 10 ms même avec 100 000 QSO, au lieu de réécrire tout le fichier).
  - `logbook.json` reste une **copie lisible**, refaite au démarrage puis chaque jour : secours si un jour SQLite manquait (Node.js trop ancien, le serveur la relit alors et le signale dans le journal).
  - Consulter la base : `sudo sqlite3 /opt/remote-station/logs/logbook.db "SELECT COUNT(*) FROM qsos;"` (lecture ; ne pas modifier pendant que le service tourne).
  - Tables : `qsos` (une ligne par QSO : colonnes de recherche + `data` = le QSO complet en JSON, `node` = poste qui l'a fait, `version`, `modified`), `changes` (journal ajout / correction / suppression), `serials` (numéros de série de contest réservés par poste), `meta` (version du schéma, reprise). Préparées pour la mise en réseau (plusieurs postes, un log commun) ; `nodeName` dans config.json = nom de ce serveur dans le log commun (défaut : serveur).
  - **Numéros de série** (0.41.1) : message `serial` { op: lease | used | set | reset, contest, txc, sid } → `Logbook.serialOp` (table `serials`, une ligne par numéro : poste `node` = serveur/opérateur/navigateur, `reserved`, `used`, `qso_id` = call:…) ; édition = 96 dernières heures ; `reset` réservé aux administrateurs et à l'opérateur qui a la main. Les pages gardent leur compteur local si le serveur ne répond pas (carnet en JSON).
- Les réglages des services (mots de passe, clés API LoTW, eQSL, Club Log, QRZ.com) dans `logs/logbook-config.json` (droits 600). **Jamais publiés**, et les mots de passe ne sont jamais renvoyés aux navigateurs.
- **Seul l'opérateur connaît ses identifiants** (jetons et clés API Club Log / QRZ.com, mots de passe eQSL et du site LoTW) : Ultimate Remote ne les réaffiche **jamais** (ni à l'opérateur, ni aux administrateurs : la fenêtre n'indique que « enregistré ») et **ne peut pas les récupérer** s'ils sont perdus. À dire à chaque membre : les noter en lieu sûr ; en cas de perte, les refaire chez le service (Club Log : nouveau jeton et suppression de l'ancien ; QRZ.com : clé relisible dans Logbook → Settings ; eQSL et site LoTW : nouveau mot de passe), puis les enregistrer de nouveau. Le certificat LoTW n'est jamais dans Remote Station (TQSL du PC ; sauvegarde .tbk conseillée, sinon nouveau certificat ARRL). Rappel honnête pour l'administrateur du VPS : `logs/logbook-config.json` n'est pas chiffré (protégé par ses droits 600) — ne jamais le copier, l'envoyer ni le publier. Avertissement 🔒 affiché dans chaque cadre jaune et dans ⚙ Configuration (0.42.87).
- Configuration du club : **administrateurs** (onglet Logbooks → Synchronisation ▾ → ⚙ Configuration). Synchronisation : administrateurs pour tous les indicatifs, chaque membre pour le sien (ci-dessous).
- Tous les membres (sauf écouteurs) enregistrent des QSO et peuvent modifier ou supprimer **les leurs** seulement. Les autres peuvent voir le détail d'un QSO, sans jamais le modifier.
- Un QSO sous l'indicatif d'un membre n'est **jamais** envoyé aux carnets du club : il part vers les siens (s'il les a réglés) ou s'exporte en ADIF (« Mes QSO »).
- **LoTW** : le certificat (.p12 / .tq6) et son mot de passe restent sur le PC où **TQSL** est installé, jamais sur le VPS ni sur GitHub. Avec l'**Agent LoTW** (ci-dessous), ce PC signe et envoie lui-même ; sans agent, sur le VPS : « Exporter pour TQSL (.adi) », signer avec TQSL sur le PC, puis « Marquer comme envoyés ».
- **UDP** (Swisslog, Log4OM, N1MM) : les paquets partent du serveur ; le PC qui les reçoit doit être joignable depuis le VPS.
- **Exports par opérateur** (pages RTTY et SSB, menu EXPORTER ▾ des cadres LOG RTTY / LOG SSB) : plusieurs opérateurs se partagent la station ; un administrateur peut exporter en ADIF (et en Cabrillo pour un contest RTTY) les QSO de **tous** les TX call et de **tous** les opérateurs, ou d'un opérateur précis (nom de fichier `…-OP<INDICATIF>-…`), avec des dates du / au. Un membre n'exporte que ses propres QSO : le serveur l'impose, quels que soient les filtres choisis.
- **Corrections** : un QSO du log d'un contest SSB se corrige en cliquant sur son indicatif (détails sous la ligne, Enregistrer / Supprimer) ; mêmes droits que l'onglet Logbooks (un membre ses propres QSO, un administrateur tous). Le QSO corrigé remplace l'ancien dans le carnet ; les envois déjà faits vers les logs en ligne restent notés (à refaire si nécessaire).
- **Page RTTY** : la ligne du QSO (CALL, RST, échanges, LOG ↵) enregistre directement dans le carnet, sans fiche ; nom, QTH et locator manquants sont complétés par QRZ.com si le compte QRZ est configuré (⚙ Configuration). Le cadre LOG RTTY montre les 300 derniers QSO RTTY (hors contest, ou du contest choisi).
- **Page WSPR** (fenêtre séparée) : même bloc des deux VFO que la page RTTY (miroir du dashboard, SPLIT, A ⇄ B, A → B, DUAL RX, STÉRÉO ; le bloc est déplacé en haut de l'onglet affiché), fréquence WSPR + ↺ du VFO A à gauche et du VFO B à droite (VFO B en DATA-U). FTDX101 en DUAL RX : le serveur décode déjà le récepteur SUB (voie droite, `WSPRB`, fréquences rapportées au VFO-B) ; la page affiche alors la 2e cascade, la liste VFO-B · Stations WSPR entendues et la 2e carte de bande. Deux bandes WSPR à la fois : VFO A et VFO B sur deux bandes différentes + DUAL RX ON.
- **Carnet (onglet Logbooks)** : encadré jaune **TX CALL** dans la barre (filtre `txc` de la liste, le même que celui de la colonne TX call) ; Exporter ▾ → **Vue affichée (.adi)** / **(Cabrillo)…** : `log_export` avec `view: true`, `q` et `f` = recherche et filtres de colonne appliqués à tout le carnet (`lgFilter`) ; un membre n'en reçoit que ses QSO (TX call = son indicatif, ou opérateur / auteur = lui) ; fichier `VUE-<TXCALL>-<date>.adi`.
- **Carnet en grand** (dashboard, 2e clic sur LOGBOOKS) : `/log.html` (1900 × 1000, position gardée), raccroché au dashboard par `window.RSLOGHOST` (app.js) ; ses messages `log_*` partent avec `tag: 'big'`, le serveur renvoie ce tag dans `log_list`, `log_values`, `log_export` (et `log_saved` / `log_dupe` / `log_one`), et app.js les route vers la fenêtre seule ; `log_changed`, réglages et synchronisation vont aux deux carnets. Liste jusqu'à 1000 QSO.
- **Statistiques DXCC** (carnet en grand) : message `log_stats` { txc, mode } → pays DXCC (`DXCC.lookupDxcc` : entités WAE `*` de cty.dat ramenées à leur pays) × bande (`SAT` si `prop_mode` = SAT), lettres C / P / D contactées et confirmées (`lotw_qsl_rcvd` ou `qsl_rcvd` = Y) ; colonne Préfixe du carnet aussi en préfixe DXCC (filtre `pfx` du clic sur une case).
- **Diplômes des statistiques** (0.42.31) : `log_stats` accepte `award` (DXCC, WAZ, ITU, WAE, WAC, WAS, WPX, IOTA, GRID ; `AWARDS` / `awardKey` dans server.js, `wpxPrefix` selon les règles CQ WPX) et renvoie `mcols` = SSB (phonie), CW, FT8, FT4, FT2, RTTY, DATA (tous les modes numériques réunis), toujours dans cet ordre. Filtre du carnet `aw` = « DIPLÔME:clé ». Le carnet garde maintenant les champs ADIF `state`, `cnty`, `cqz`, `ituz`, `cont` (fiche, import, QRZ.com : `state` des stations K / KL / KH6).
- **Décodeur RTTY** (`lib/rtty.js`, 0.40.6) : filtres adaptés d'un bit, AFC ±40 Hz (rotation de phase Mark / Space moyennées, seulement avec un signal net), trois décisions (enveloppes, ATC normalisé, ATC W7AY), deux décodeurs de trames (Mark − Space ; somme avec l'ATC) à 5 instants de lecture chacun, fusion par note ; silencieux = réglage + 3 dB (−3 dB pendant 2,5 s après un caractère net). Banc d'essai : environ 2 à 3 dB de mieux en bruit blanc ; ~4× plus de calcul (≈ 0,7 % d'un cœur par décodeur).
- **FT8 en double réception** (0.40.7) : passe profonde aussi pour le récepteur SUB, dans son propre processus `wsjtxd` (`wsjDeepB`), jamais en même temps que celle du MAIN (`deepBusy` partagé : celle qui attend part dès que l'autre est finie, tant que la période est dans la mémoire audio).
- **Version affichée** (0.42.14) : à droite de la date GMT du dashboard (`#appVer`), lue dans `/api/info` au chargement puis dans `hello` (version du serveur).
- **Manuel** (`/aide`, `/help`) : texte justifié (césure automatique, aligné à gauche sur téléphone) et page élargie à 1500 px (`public/css/manual.css`).

### Mise en réseau (log commun, 0.42.0)

Plusieurs serveurs Ultimate Remote (un par TRX) partagent un log et une série de numéros de série, à la manière de N1MM (`lib/net.js`, réglages dans `net.json`, droits 600, jamais publié, sauvegardé par `backup.sh`).

1. **Choisir une clé du réseau** (16 caractères au moins), la même pour tous ; la donner aux stations par un moyen sûr (jamais par le dépôt GitHub ni un forum).
2. **remote.op0p.be** : Logbooks → Synchronisation ▾ → 🌐 Réseau → mode **Maître**, nom (ex. REMOTE), adresse `remote.op0p.be`, maîtres `remote.op0p.be` puis `secours.op0p.be`, la clé → Enregistrer.
3. **secours.op0p.be** (VPS 89.117.57.161 : `install.sh --domaine secours.op0p.be --email … --admin ON6DP`, sans TRX) : même écran, mode **Maître**, nom SECOURS, adresse `secours.op0p.be`, **la même liste de maîtres**, la même clé.
4. **Chaque station** (serveur local, installateur Windows « Serveur Remote Station ») : mode **Poste**, nom (ex. ON4LUC-1), la même liste de maîtres, la clé. Ses QSO d'avant l'activation ne partent pas, sauf la case « depuis le … ».

**Installer secours.op0p.be** (fait le 14/11/2026 sur 89.117.57.161) : enregistrement DNS A `secours` → l'IP du VPS ; copier le paquet ; `sudo tar -xzf …tar.gz -C /opt` puis **`sudo bash /opt/remote-station/deploy/install.sh --domaine secours.op0p.be --email … --admin ON6DP --sauvegarde 03:30`** (le `tar` seul ne crée ni service ni compte : « unknown user remotestation » = `install.sh` pas lancé). Compte administrateur oublié : `cd /opt/remote-station && sudo -u remotestation node adduser.js ON6DP --admin`. Mettre les deux VPS à jour ensemble (même version).

**Tester la reprise** (hors trafic) : `sudo systemctl stop remote-station` sur remote.op0p.be → 30 s plus tard, secours.op0p.be « ACTIF » ; `sudo systemctl start remote-station` → secours rend la main (événement « … la main lui est rendue »), remote.op0p.be « ACTIF ». Ne pas cliquer Enregistrer pendant le test (le compteur repart). Journal : `sudo journalctl -u remote-station | grep Réseau`.

**Partage (0.42.6)** : réglage `share` d'une station (poste) : `club` (défaut, QSO dont le TX call est un indicatif du club — liste annoncée par le maître dans `net_chal`, gardée dans `meta` `net_club`), `contest` (QSO avec `contest_id`), `all`. Les autres QSO restent dans le carnet de la station. Les maîtres partagent tout.

**Versions (0.42.3)** : le maître annonce sa version à la liaison ; le maître de secours, en attente, plus ancien que le maître → `UPD.installVersion(v)` (même mécanisme que 🔔 : `update/request` → `deploy/update.sh` → paquet GitHub vérifié SHA-256 → `install.sh`), une fois par version ; `"autoUpdate": false` dans config.json pour couper. Jamais vers une version plus ancienne. Stations : avertissement seulement (écran Réseau du maître en orange, message aux administrateurs de la station). Le secours doit être en 0.42.3 au moins pour s'aligner (une dernière mise à jour à la main).

**Contest** : voir le manuel, section 14.6 (même TX call et même contest partout, série remise à 1 une seule fois, envoi automatique LoTW / Club Log / QRZ coupé dans ⚙ Configuration de chaque serveur, Cabrillo depuis le maître).

Fonctionnement : liaisons WebSocket sur `/ws` (HTTPS 443, nginx inchangé), toujours du poste vers le maître ; authentification HMAC-SHA256 dans les deux sens (la clé ne circule jamais). Chaque serveur garde le log complet (base SQLite) ; à chaque liaison, chacun envoie à l'autre ses changements depuis le dernier reçu (journal `changes`, curseurs `recv:<nom>` dans `meta`) ; la version la plus récente d'un QSO l'emporte (`edited` / `created`), les suppressions laissent une trace (`tombs`). Numéros de série : donnés par le **maître actif** ; ses lignes `serials` sont recopiées partout (colonne `mod`). Maître de priorité 1 : actif quand le secours lui a rendu ses données (ou 40 s après son démarrage) ; secours : actif si aucun maître plus prioritaire ne répond depuis 30 s, rend la main à son retour (`net_moved` : ses postes se rebranchent). Poste sans maître : numéros **provisoires** (série locale, message orange). Journal du service : lignes « Réseau : … ».

### FT8 / FT4 / FT2 : enchaînement des QSO et émission (0.42.20)

- **Après un QSO** (liste de la barre FT) : `cq` (défaut) = réponse au plus fort qui répond au CQ, puis à la fin du QSO au suivant qui appelait (décodé dans les 2 dernières périodes, file `seq.waiting`), sinon CQ relancé (`seq.cqRun`, `seq.autoCq`) ; `first` = réponse au 1er puis arrêt ; `stop` = rien d'automatique. Stations déjà contactées (même bande, même mode, TX call en service, ou déjà faites dans la série) jamais reprises toutes seules (`isDupeNow`). Le chien de garde (`ftxWatchdogMinutes`) arrête un CQ sans réponse.
- **🎨 Alertes des listes FT** (0.42.26) : le message `worked` porte aussi `ent` — pays DXCC `D<pfx>`, zones CQ `Z<n>` (ADIF `cqz`, sinon cty.dat avec les zones propres aux préfixes), locators `G<XX99>` → [« bande|mode »] sous le TX call ; les décodages portent `cqz`. Coloration côté navigateur (réglages par navigateur). Le message `worked` est aussi renvoyé à l'ouverture de la fenêtre séparée (avant, les stations n'y étaient barrées qu'après un changement du carnet).
- **Signal reçu en dBm** (0.42.26) : `smeterDb(raw)` des modules TRX (Yaesu : table S0…S9+40 ; Icom : 0120 = S9, 0241 = S9+60), dBm = −73 + dB/S9. Indicatif.
- **Tableau DXCC** (0.42.26) : `ft_dxcc` accepte `txc` parmi les indicatifs du carnet du membre (`logCalls`, tous pour un administrateur) et renvoie `calls`.
- **Appel d'une station occupée** (0.42.50) : `seqOnDecodes` — le correspondant appelé (Tx1) qui répond à un autre n'arrête plus l'émission ; `seq.rep` remis à zéro (et abandon « Sans réponse » annulé) tant qu'il est occupé ; avis une fois par autre station.
- **Alerte « pas encore confirmé »** (0.42.48) : le message `worked` porte `conf` (pays DXCC `D<pfx>` → « bande|mode » des QSO confirmés : `lotw_qsl_rcvd` ou `qsl_rcvd` = Y) ; alertes `nc` (jamais confirmé) et `ncb` (pas sur cette bande) dans les listes FT. Les confirmations viennent de « Synchronisation LoTW → Importer les confirmations » et de l'import ADIF.
- **Gros carnet et fluidité** (0.42.54) : avec ~200 000 QSO, le serveur reparcourait tout le carnet plusieurs fois après chaque QSO (liste `worked`, tableau DXCC de la page FT, `save()` complet après chaque envoi automatique LoTW / Club Log / eQSL / QRZ) : plusieurs secondes de blocage, audio de la station empilé, passes du décodeur toutes à +20 s. Corrigé : `workedNow` regroupé par bande puis mode (sans chaîne par QSO, ~0,3 s pour 200 000 QSO) et `DXCC.peek` (sans copie) ; message `worked` au format `bm` (« bande|mode » → indicatifs séparés par des espaces, 2,5 fois plus court), mis en forme une seule fois et envoyé au plus une fois par 1,5 s ; `ft_dxcc` et la liste des TX call gardés en mémoire par `book.rev` ; `Logbook.flush()` (QSO signalés seulement) à la place de `save()` dans `logsync.js` et `log_mark` ; `book.rev` ne change plus quand rien n'est écrit ; confirmations LoTW appariées par un index « INDICATIF|bande » (avant : une recherche dans tout le carnet par confirmation).
- **Onglet Synchro → Fluidité** (0.42.54) : blocage de la boucle du serveur (> 0,4 s, contrôle toutes les 250 ms ; > 2 s aussi dans le journal du service : « Serveur bloqué x s ») et trou entre deux trames audio de la station (> 0,4 s), maximum des 2 dernières minutes ; plus durée du calcul `worked` et taille du carnet. Décodeur (`lib/digi-worker.js`) : une rafale de trames en retard (serveur ou liaison bloqués puis rattrapage) ne déplace plus l'horloge de l'audio ; un retard n'est pris en compte que s'il dure 2 s (vrai trou), recalage immédiat si l'audio est en avance. « ⟳ Mettre à l'heure » envoie aussi `reset` au décodeur (horloge, délai 150 ms, historique des DT).
- **Badge MONI** (0.42.75) : TRX avec une commande `moni` à bascule (IC-7300, IC-7760) — badge MONI (orange = en service) dans la rangée du VFO A du dashboard, repris dans les pages TRX DIGI / RTTY / CW ; clic = ON / OFF.
- **TQSL 8 : doublons et carnet écrit plus tôt** (0.42.97) : TQSL écrit aussi « MY_GRIDSQUARE: … » quand le lieu est bon ; `tqslResult(…, locatorEnvoyé)` ne parle d'écart de lieu que si ce locator diffère de celui envoyé, sinon 8 = doublons (déjà sur LoTW), noté envoyé. `run()` écrit le carnet (`flush`) juste après l'envoi, avant la lecture des confirmations : un redémarrage pendant une longue lecture ne fait plus perdre les marques « envoyé ».
- **Commutateur d'antennes sans verrou** (0.44.81) : la carte « Commutateur d'antennes » de la page Station se règle aussi quand la page est ouverte avec le jeton (« Administrateur : STATION ») ; le verrou ON6DP / ON4LUC reste pour le jeton, la vitesse et les bits de stop.
- **Commutateur d'antennes externe** (0.44.80) : jusqu'à 6 antennes sur une carte relais USB (LCUS), une carte relais réseau (HTTP) ou un Antenna Genius 4O3A / clone ; boutons au cadre « Antenne » du dashboard, réglages sur la page Station, nouvel assistant Windows `rs-antennes.ps1` (port 18097) pour les commutateurs réseau. Émission bloquée pendant un changement, après un changement raté et sur une antenne « réception seule ». Voir « Commutateur d'antennes » (section 6).
- **Carte DX azimutale** (0.44.79) : case **🧭 Azimutale** de la Carte DX — carte azimutale équidistante centrée sur le locator du TX call en service (direction de l'antenne, distance, chemin long en pointillé) ; ronds des pays spottés, clic = fiche du pays et direction.
- **SWISSLOG Web par opérateur** (0.44.78) : Carnet › Synchronisation › « SWISSLOG Web (mon log)… » — chaque opérateur relie son propre SWISSLOG Web (adresse + clé « Synchroniser avec Ultimate Remote ») : ses QSO faits ici sous son indicatif (et /P, /M…) y partent tout de suite, ceux de son SWISSLOG Web arrivent ici toutes les minutes, sous ses indicatifs seulement ; un administrateur peut régler la liaison de n'importe quel indicatif. Clés gardées sur le serveur, jamais renvoyées au navigateur (SWISSLOG Web 4.61 ou plus récent pour l'envoi).
- **Autres carnets de SWISSLOG Web** (0.44.77) : Carnet › SWISSLOG WEB, « Autres carnets de SWISSLOG Web à relever » (ex. OP0P OR0L) — leurs QSO arrivent aussi dans le carnet, chacun sous l'indicatif du carnet, avec son propre n° de relève ; « Tester » liste les carnets de SWISSLOG Web (4.60 ou plus récent). Un carnet ajouté est relu en entier (historique compris).
- **Bandeau « Actualités DX » qui défile toujours** (0.44.76) : le bandeau défile aussi quand Windows coupe les animations (réglage « Effets d’animation », vu par le navigateur comme `prefers-reduced-motion`) ; il s’arrête toujours sous la souris. Le serveur relit le flux NG3K au plus toutes les 3 heures (au lieu de 6) et la page redemande la liste toutes les heures, sans être rechargée.
- **Bandeau « Actualités DX »** (0.44.75) : la Carte DX affiche sous son titre un bandeau défilant des DXpéditions en cours et de celles qui commencent dans les 60 jours (indicatif, pays, dates ; clic = fiche QRZ). Le serveur lit le flux RSS **NG3K ADXO** (`https://www.ng3k.com/adxo.xml`, calendrier de Bill Feidt NG3K, cité dans le bandeau) au plus toutes les 6 heures et seulement quand une page le demande, et le sert en JSON sur `GET /api/dxped` (`{ generated, source, source_url, items: [{ call, country, start, end, qsl, info, url }] }`). `"dxped": false` dans `config.json` le coupe ; `dxpedUrl` change l'adresse du flux. Le bandeau (`public/js/dxticker.js`) est le même que celui de CC User Web 3.15, cluster.op0p.be et dx.op0p.be.
- **Nom du site dans Google** (0.44.74) : l'accueil `/` (page de connexion) n'a plus `X-Robots-Tag: noindex` ; il porte les données `WebSite` (nom « Ultimate Remote », `url`, `alternateName`), une balise canonique et une description, faites avec l'adresse du serveur (en-tête `Host`). Sans elles, Google ne trouvait pas le nom du site et reprenait celui d'un autre site du domaine parent. `/index.html` reste en noindex. Le manifeste de l'application (installation sur le téléphone) s'appelle désormais « Ultimate Remote ».
- **Aperçus Facebook et réseaux sociaux** (0.44.73) : `/robots.txt` a un groupe à part pour les robots d'aperçu de liens (`facebookexternalhit`, `Facebot`, `Twitterbot`, `LinkedInBot`, `WhatsApp`, `TelegramBot`, `Slackbot`, `Discordbot`) : seuls `/station`, `/api/`, `/agent/` et `/ws` leur sont fermés. Avec la seule règle `Disallow: /` + `Allow`, Facebook ne lisait pas la page de présentation (aperçu sans titre ni image).
- **Image d'aperçu pour Facebook et les autres réseaux** (0.44.72) : `public/img/pres/og-fr.jpg`, `og-en.jpg`, `og-nl.jpg`, `og-de.jpg` (1200 × 630, titre, slogan et captures du dashboard et de la page SDR), annoncées par `og:image` et `twitter:image` de chaque langue de la page de présentation. Après un changement d'image, Facebook garde l'ancien aperçu : outil de débogage du partage de Facebook → « Récupérer à nouveau ».
- **Sitemap lisible par Google** (0.44.71) : `/robots.txt` autorise aussi `/sitemap.xml` (la règle `Disallow: /` le bloquait : Search Console affichait « Impossible de récupérer le sitemap »).
- **Titres des documents** (0.44.70) : `README.md` s'intitule « Ultimate Remote » suivi de la version (mise à jour à chaque version par le script de publication) ; `MANUEL.md`, `USER-MANUAL.md` (`native/manual2md.js`) et `windows/LISEZMOI-WINDOWS.md` s'intitulent « Ultimate Remote — … ».
- **Page de présentation publique et référencement** (0.44.69) : `/ultimate-remote` (français), `/ultimate-remote/en`, `/nl`, `/de` : page sans connexion qui présente le logiciel (textes du dépliant, captures `public/img/pres/`), produite par `tools/presentation/build.py` (`public/presentation*.html` ; `__UR_VERSION__` remplacé par la version en service). Balises pour les moteurs de recherche : `canonical` et Open Graph vers https://remote.op0p.be, `hreflang`, données structurées `SoftwareApplication` et `FAQPage`. `/robots.txt` : seuls `/`, `/ultimate-remote`, `/img/` et `/fonts/` sont ouverts aux robots ; `/sitemap.xml` liste les 4 pages (adresse prise de l'en-tête Host). Toutes les autres pages HTML (dashboard, connexion, aides) portent `X-Robots-Tag: noindex`. Images de la page gardées une semaine en cache. Lien « Qu'est-ce qu'Ultimate Remote ? » sous le formulaire de connexion. Google Search Console : propriété `remote.op0p.be` (validation par un enregistrement DNS TXT), puis envoyer `https://remote.op0p.be/sitemap.xml`.
- **Installateur Windows 0.44.68** (0.44.68) : `RemoteStation-Setup-0.44.68.exe` reconstruit (`windows/build.sh`, NSIS 3.09), le premier depuis la 0.42.42 : il apporte sous Windows `drmd.exe`, `drmgen.exe`, `drmrs.exe` (SSTV numérique), `fdvd.exe` (FreeDV), `fdatad.exe` (FreeDATA) et tout ce qui a changé depuis. `WIN_INSTALLER` (`server.js`) = 0.44.68 : « Appairer un PC… » donne ce nouveau lien. Serveur sous Windows : lancer ce nouvel installateur (données gardées).
- **Guide des administrateurs traduit** (0.44.67) : `ADMIN-GUIDE.md` (anglais), `BEHEERDERSGIDS.md` (néerlandais), `ADMINISTRATOR-HANDBUCH.md` (allemand), notes de version comprises ; le guide français reste la référence. Liens entre les quatre en tête de chaque guide, dans `README.md` et `LISEZMOI.md` ; aide anglaise (`help.html`) : renvoi vers `ADMIN-GUIDE.md`. À chaque version, la note va dans les quatre guides.
- **Aide imprimée** (0.44.66) : `css/manual.css`, `@media print` — touches et boutons (`.k`, `kbd`) sur fond clair (ils étaient noirs sur noir à l'impression ou en PDF) et titres `h4` en jaune foncé.
- **Page SDR : en-tête** (0.44.65) : « Ultimate Remote SDR » et la version du serveur (`/api/info`, puis `hello.version`) à la place de « SDR » et de l'indicatif de la station ; masqués sur un téléphone.
- **Page SDR : largeurs DATA / RTTY jusqu'à 4.0K** (0.44.64) : le panneau FILTRE des Yaesu donnait en DATA, PSK et RTTY les mêmes largeurs qu'en CW (50 … 2.4K), sans 3.0K ni 4.0K (utiles en FT8). Listes par mode : SSB 1.8K … 4.0K, CW 50 … 2.4K, RTTY 250 … 4.0K, DATA / PSK 250 … 4.0K (largeur la plus proche de la table du pilote).
- **Page SDR : poignées des bords du filtre** (0.44.63) : poignées à part (`.pb-g`, 4 par slice : bord gauche / droit, spectre / cascade), au-dessus du trait de la slice (en SSB, le bord est à 300 Hz du trait : quelques pixels en vue large, et le trait prenait le geste → accord au lieu d'élargir). Étiquette « BW … · max » quand le bord tiré dépasse ce que le TRX permet (SSB 4.0K sur les Yaesu, largeur du FIL sur l'IC-7300). Bande passante plus étroite que les poignées (< 16 px) : le sens du premier mouvement choisit le bord.
- **Page SDR : bords du filtre et un panorama par VFO** (0.44.62) : bords de la bande passante tirables aussi dans la cascade (poignées `.pb-e::before`), et sur les Yaesu : `dragEdge` → `yaesuEdge` choisit la largeur `width` (table du pilote) la plus proche et règle `shift` (IF SHIFT, pas de 20 Hz) pour que le bord non tiré reste en place ; `widthSet` coupe NARROW d'abord et n'envoie WIDTH qu'une fois NARROW lu éteint (le serveur refuse WIDTH tant que NARROW est allumé). Icom : `icomEdge` (TWIN PBT) ; IC-7760, plus large que le filtre → `filWi` (1A 03) élargi. Maj = les deux bords. Panneau FILTRE Yaesu : `NAR`, `SHIFT 0`. RX888 / simulé : deux panoramas (`twoSdr()` : TRX à deux récepteurs, SUB en service, option DISP `rs.sdr.two`) ; vues `L.vw[0]` / `L.vw[1]` (gardées dans `rs.sdr.view` / `rs.sdr.viewB`) ; `sdr_view` porte `w` (0 haut, 1 VFO B), `SdrAgents.views` garde deux vues par page et `sdr_line` relayée avec `w` ; `on:false` sans `w` = plus aucune vue. Échelle dB automatique par panorama. Les panoramas encore utiles sont gardés (cascade comprise) quand la disposition change.
- **Yaesu FT-710 (en essai)** (0.44.61) : pilote `js/ft710.js` sur la base Yaesu, d'après le manuel CAT officiel (édition 2212-B, ID 0800) ; seulement des commandes documentées. Différences avec le FTDX10 : TUNE `AC003` (accord en cours et HI-SWR lus par `RI0`), pas de filtre de toit (`RF`), largeurs CW / DATA 50 … 3000, 3500, 4000 Hz (Table 3), MOD SOURCE `EX010114` / `EX010214` / `EX010313` (1 = USB), PC KEYING `EX020115` (2 = DTR), CW en mémoire TEXT 5 (`EX020210` = 0, `KM5`, `KY05`, arrêt `KY00`), égaliseur `EX030302`–`EX030319` (BWTH 00–10), squelch 000–100, PROC 001–100. Ajouté au catalogue, au serveur (`DRIVERS`) et aux pages (dashboard, Station, faces, SDR). Pas de page face avant (pas de photo). À vérifier au premier essai sur le vrai TRX.
- **Page SDR : RX888 simulé** (0.44.61) : source `sim` (SRC → « RX888 simulé (démo) », ou « Tester sans RX888 (simulation) » quand rien d'autre n'est disponible). Spectre 0–60 MHz calculé dans le navigateur (`simFrame`, 10 images/s, en dBFS comme l'agent) : bruit de fond plus fort en bas, CW manipulée, FT8 par périodes de 15 s, SSB, radiodiffusion AM, porteuses fixes et un signal à chaque spot du cluster ; bandeau « SIMULATION ». Rien n'est demandé à l'agent ni au serveur ; les clics accordent le vrai TRX. Bouton 📡 SDR maintenant toujours affiché (dashboard, faces avant).
- **Page SDR : main partagée avec le dashboard** (0.44.60) : la page SDR s'annonce (`sdr_page`) ; `sdrShared(conn, m)` laisse passer son `set` quand la main est à un autre onglet du **même indicatif** — fréquence, mode, bande et réglages hors émission ; refusés : `power`, commandes `transmits` (TUNE, mémoires vocales), `seq`, groupe `tx`. La main reste à l'onglet qui l'a (`controllerCid` inchangé) : le dashboard suit et reste prêt à émettre ; l'activité de la page SDR compte pour la main (`lastCtrlActivity`). Bouton de la page : « Main partagée ».
- **Page SDR : slice B seulement quand le SUB sert** (0.44.59) : `subShown(s)` dans `js/sdr.js` — B montrée si `dualRx` = 1 (DUAL RX des Yaesu, DUAL WATCH de l'IC-7760), `vfoSel` = 1, B choisi sur la page ou VFO d'émission B (SPLIT) ; état `dualRx` inconnu : montrée. Même règle pour le récepteur de l'autre scope de l'IC-7760.
- **Page SDR comme SmartSDR, agent SDR pour le RX888** (0.44.58) : page `/sdr` (`sdr.html`, `js/sdr.js`, `css/sdr.css`) ; scope du TRX (abonnement `scope_sub` seulement quand il est montré) ou lignes de l'agent SDR (`sdr_view` { lo, hi, n } renouvelé toutes les 20 s, `sdr_line` { lo, hi, db0, dbs, d }). Serveur : `lib/sdr-agent.js` (appairage par code, registre `logs/sdr-agents.json`, regroupement des vues), état public `sdr` (agent en service, débit, plage, résolution) et `sdrAnt`. Agent : `agent/agent-sdr.js` + `agent/agent-sdr.cmd` (téléchargés depuis `/agent/…`). Boutons 📡 SDR au dashboard et sur les faces avant (TRX avec scope ou agent appairé). Section 6 « Page SDR et agent SDR », aide 11.2.
- **Aide en ligne : section 11.1 réécrite** (0.44.57) : « Faces avant des TRX » — tableau des six TRX (adresse, page des modes numériques, récepteurs), puis une sous-section par TRX (`<h4 id="face-ftdx101">`… `face-ic7760`) avec l’écran en liste et les touches, boutons et menus en tableaux, au lieu d’un long paragraphe par TRX ; en français et en anglais (les autres langues reprennent l’anglais pour ces nouveaux segments). Style `h4` ajouté à `manual.css`. Le haut de l’aide (titre, sections 1 à 7) ne cite plus les indicatifs ni le serveur du club : « la station », « votre serveur ».
- **SSTV : bon indicatif sur l’image** (0.44.56) : `digi.js` refait `ssCompose()` quand `myCall` change (hello du serveur avec `digiCall`, TX call de l’état) ; avant, le texte `<MYCALL>` de l’image à émettre gardait la valeur par défaut tant qu’on ne retouchait pas les lignes de texte.
- **Compléter nom / QTH / locator avec QRZ.com** (0.44.55) : `log_qrzfill` { ids } (sélection) ou { q, f } (la vue : `lgFilter(book.query(…))`, comme « Vue affichée »), { stop }, { status }. QSO retenus : `qfNeed` (nom vide, ou QTH / locator vide sauf indicatif avec « / »), puis `logCanEdit`. `qrzFillMany` : une recherche `qrzx.lookup` par indicatif de base (`qfBase` : sans /P, DL/…), l'une après l'autre (pause 150 ms), 3000 indicatifs au plus par passage, 3 erreurs QRZ.com de suite = arrêt ; champs par `qrzAdd` (partagé avec `qrzFill` des nouveaux QSO : nom en casse de titre, QTH, locator, État US ; indicatif avec « / » : le nom seulement) ; écriture par `book.fillMany` (cases vides seulement, une transaction par 200 QSO). Avancement `log_qrzfill` { st } toutes les 3 s, bilan { end } + notice, journal `log_qrzfill`. `cfg.qrzXmlUrl` (http://127.0.0.1… seulement) : faux QRZ.com pour les essais.
- **SWISSLOG WEB : messages plus clairs** (0.44.54) : « Relever maintenant » répond aussi quand la case « Relever les QSO de SWISSLOG Web » n'est pas cochée ou qu'il n'y a pas de clé (avant : rien) ; « Tester » dit « relève pas encore commencée » au lieu de « n° null » (`null >= 0` est vrai en JavaScript : test `typeof c.after === 'number'`) et rappelle de cocher la case.
- **SWISSLOG Web → carnet** (0.44.53) : onglet SWISSLOG WEB de ⚙ Configuration, réglages `logCfg.swl` de `logbook-config.json` (`enabled`, `url`, `key` — secret, jamais renvoyé : `SECRETS.swl` —, `from` « all » / « now », `every` 30–3600 s, curseur `after` = dernier n° de QSO SWISSLOG Web relevé, `null` = à démarrer, remis à `null` si l'adresse, la clé ou le départ changent ou avec « Recommencer », `by` = administrateur qui a réglé, auteur des QSO). `swlPoll()` (15 s après le démarrage puis toutes les 15 s, relève si `every` est écoulé ; `log_swl` { now } = tout de suite) appelle `GET <url>/api/link/qso?after=N&limit=1000` avec `Authorization: Bearer <clé>` (SWISSLOG Web 1.97 : Fichier › Synchroniser avec Ultimate Remote, clé distincte de celle du programme du PC, son curseur n'est pas touché) ; `after=-1` rend seulement le n° le plus grand (départ « à partir de maintenant »). L'ADIF reçu passe par `IMPORT.ImportJob` (même chemin que l'import .ADI : STATION_CALLSIGN de chaque QSO, toujours rempli par SWISSLOG Web ; doublons même indicatif / bande / mode à 30 min ; QSO notés « déjà envoyés », aucun envoi LoTW / eQSL / Club Log / QRZ / UDP, donc pas de boucle avec la ligne UDP vers SWISSLOG Web), puis `log_changed` et `sendWorked`. État en mémoire (`swlSt`) dans `logCfgPublic().swl.state` ; journal `swl_pull`. « Tester » = `log_test` service `swl`. Mesuré : 30 000 QSO relevés en 2 s, environ 2 Ko de mémoire par QSO dans le carnet.
- **Double réception : largeur du VFO-A et du VFO-B réglable** (0.44.52) : poignée `.ft-abgrip` (créée par `digi.js` à l'initialisation, ajoutée en dernier dans chaque `.ft-wfrow`, `.dg-cols`, `.ws-cols` et `.cw-rxrow` du centre pour ne pas fausser les règles `:nth-child`), visible seulement en `.ft-dual`, posée sur le trait gris à `left: var(--ft-ab, 50%)`. La variable `--ft-ab` (pourcentage, sur `#centerPanel`, 30 à 70 %, gardée dans `localStorage` `rs.dg.ftab`, double-clic = 50 %) règle les grilles : cascades `calc(var(--ft-ab) - 6px) 1fr` (gouttière de 12 px), quatre colonnes FT8 / JTTY `calc((var(--ft-ab) - 4.5px) / 2)` × 2 puis `1fr 1fr` (gouttières de 6 px + marge de 9 px du trait), WSPR comme les cascades, CW `flex-basis` de la colonne A (au-dessus de 1100 px) : le trait des listes tombe pile sous celui des cascades. Pendant le glissement, `sizeCanvas()` (une fois par image) recale les deux cascades. Sous 1100 px (cascades l'une sous l'autre) : pas de poignée pour les cascades, les colonnes FT8 et le CW.
- **Guide au nom d’Ultimate Remote** (0.44.51) : titre « ULTIMATE REMOTE — guide des administrateurs », plus aucune mention des indicatifs du club dans les exemples (ON4ABC / OR4ABC à la place) ; rôle **Membre** = toute personne disposant d’un indicatif radioamateur, de n’importe quel pays, qui émet conformément à la licence de son pays (aide, section 3, idem). En-tête `User-Agent` des requêtes POTA / WWFF / Spothole / WA7BNM : `UltimateRemote/<version> (github.com/on6dp/Ultimate-Remote)`. Les libellés de l’installateur Windows (« Remote Station - Page Station », « Serveur Remote Station », menu Démarrer « Remote Station ») restent tels quels tant qu’il n’est pas refait.
- **Dépôt GitHub renommé** (0.44.50) : le dépôt public s’appelle maintenant **github.com/on6dp/Ultimate-Remote** (anciennement on6dp/remote-station ; GitHub redirige l’ancienne adresse). La recherche de mises à jour (`lib/update.js`, `RAW`), `deploy/update.sh`, le lien de l’installateur Windows dans le carnet, l’en-tête User-Agent (`lib/xota.js`, `lib/contests.js`) et les manuels utilisent le nouveau nom. Le dossier d’installation reste `/opt/remote-station` et les archives gardent leur nom `remote-station-X.Y.Z.tar.gz`. Un serveur plus ancien que 0.44.50 cherche encore à l’ancienne adresse : si 🔔 ne propose pas la 0.44.50, l’installer une fois à la main.
- **Connexion ouverte aux radioamateurs du monde entier** (0.44.49) : `auth.validCall` (`lib/auth.js`) n'exige plus un préfixe belge. Admis : un indicatif radioamateur au format UIT (`HAM_RE` : préfixe d'1 ou 2 lettres, chiffre + 1 ou 2 lettres ou lettre + chiffre ; 1 à 4 chiffres ; suffixe d'1 à 4 caractères commençant et finissant par une lettre ; 3 à 10 caractères) dont le préfixe appartient à un pays DXCC de `lib/data/cty.dat` (`auth.hamCall`), ou un écouteur belge `ONL…`. Refusés : tout identifiant libre (BONJOUR, ADMIN, ROOT, TEST…), même par `--exception`. S'applique à la connexion du dashboard, au retour d'une session mémorisée, à la page Station, à `adduser.js` et à `importusers.js`. `onlyPrefixes` (vide par défaut) permet de restreindre de nouveau ; `allowedPrefixes` des anciens `config.json` est ignoré. Les règles de licence belges (ON2 100 W, ON3 25 W et ses bandes, ONL écoute seule) restent par préfixe ; un indicatif étranger a `defaultMaxWatts`. Aide traduite : `/help-nl`, `/help-de`, `/help-es`, `/help-it` renvoient l'aide anglaise tant que `public/help-xx.html` n'est pas construit, et ces langues sont retirées du menu des manuels (`helpBuilt`).
- **FreeDATA (messages par modem OFDM)** (0.44.48) : onglet `fdata` (`digi.js`, pane `FDATA_PANE`, messages `fd_*`). Modem : `lib/bin/fdatad` (`native/freedata/fdatad.c`, lié à codec2 ; `CODEC2=… MINGW=… native/freedata/build.sh` pour Linux et Windows) — modes DATAC0…DATAC14 et les modes « data_ofdm » sur mesure réglés comme `freedata_server/codec2.py` (OFDM 200 / 250 / 500 / 1700 / 2438 : mêmes paramètres, mots uniques et filtres) ; `fdatad rx` écoute DATAC13, DATAC14, DATAC4, OFDM500, DATAC1 et OFDM2438 (≈ 20 % d’un cœur), `fdatad tx` fait préambule + trame + CRC16 + postambule comme `modulator.py`. Protocole : `lib/freedata.js` (portage de FreeDATA 0.18 : trames de `data_frame_factory.py`, CRC24 / CRC32, indicatifs sur 6 octets, locators sur 4, sessions ARQ ISS / IRS avec niveaux de vitesse DATAC4 / OFDM500 / DATAC1 / OFDM2438, messages JSON compressés en zlib brut, type 20) ; `lib/freedata-modem.js` (processus, 12 ↔ 8 kHz). Serveur : section FreeDATA de `server.js` — modem lancé tant qu’une page FreeDATA est ouverte (`conn.digi === 'FREEDATA'`), BF coupée pendant nos émissions (puis remise à zéro de la synchro), émission par `audioprep` (`kind: 'fdata'`, départ dès que la page Station a le signal ; `onEnd` / `onFail` dans `stopPtt` / `ftxCancel`), seulement si celui qui a la main a la page ouverte (`fdataTxBlock`) ; réponses automatiques sans rafraîchir `lastCtrlActivity`. Messages : `freedata/messages.json` (500 au plus, jamais publié, `.gitignore`). Nos délais d’attente sont ceux de FreeDATA plus le retard de la BF (`digi.latency`) et 1 s. Licence GPL v3 (TIERS.md).
- **Fréquences d’appel et hauteur des pages** (0.44.47) : `digi.js` — `trxCovers()` grise dans les listes de fréquences d’appel (`dialList`) celles hors de `FREQ_MIN` / `FREQ_MAX` du TRX en service ; `qsyTo()` les refuse avec un avis au lieu de laisser `app.js` ramener la fréquence à la limite du TRX (2 m sur un FTDX101 donnait 75,000 MHz), remet la liste sur la vraie bande quand il refuse (pas la main, émission en cours) et, 4,5 s après un QSY, avertit si le TRX n’a pas suivi. Changement de mode de la page (FT8 → MSK144…) : l’émission automatique d’un autre mode lancée par cet opérateur est arrêtée (`ftx_stop`). `zoom.js` pose `--vhz` (hauteur de la fenêtre ÷ zoom, en px) ; `rp.css` l’utilise à la place de `100vh / var(--zoom)`, que certaines versions de Chrome ne traitent pas pareil (page TRX DIGI arrêtée aux 4/5 de la fenêtre avec un zoom de 125 %).
- **MSK144 (météores), page propre** (0.44.46) : onglet `msk` (`digi.js`, `FT_PANE_MODE`) qui reprend la fenêtre FT8 avec `mode = 'MSK144'` (classe `.msk-pane` : boutons FT8/FT4/FT2, split, HOUND, « 2 à la fois », QO-100 cachés ; liste `#dgMskPer`). Codage : `public/js/msk144.js` (77 bits de ft8_lib — `ftx-enc.wasm`, chargé aussi par le serveur — puis CRC-13, LDPC (128, 90), trame de 144 bits avec deux mots de synchro, MSK à 2000 bauds sur 1000 / 2000 Hz, répétée jusqu’à 0,4 s avant la fin de la période) ; le serveur fabrique le signal (`mskWave`) et l’envoie par `audioprep` comme le RTTY (page Station : capacité `audiotx`, rien à changer au club), départ par le chemin FT (`ftxSlot`, `FTX_LATE.MSK144` 6 s, coupure en fin de période). Décodage : `lib/msk144dec.js`, portage JavaScript du décodeur temps réel de WSJT-X (`msk144_decode`, `msk144spd`, `msk144sync`, `msk144decodeframe`, `bpdecode128_90`, `unpack77`, tables de hachage), dans `digi-worker.js` par blocs de 7168 échantillons tous les 3584 (0,3 s), moyennes de 1 à 3 trames (profondeur 2), ± 50 Hz autour de 1500 Hz ; environ 50 ms de calcul par bloc. Période : `mskPeriod()` (réglage `msk_per` 0 / 15 / 30 de celui qui a la main ; AUTO : 15 s sous 100 MHz, 30 s au-dessus), état `msk: { p, set }`, `FTX_SLOT.MSK144` est un accesseur. Pas d’attente de la passe normale (`ftxHoldUntil`) ni de `ftxretune`. Carnet : mode `MSK144` (ADIF MODE=MSK144) ; tableau DXCC 6 m / 4 m / 2 m / 70 cm. Traductions : `tools/i18n/ui-9.tsv`. Licence GPL v3 (voir TIERS.md).
- **Skimmer QO-100 d’OK1CDJ dans la page FT** (0.44.45) : bouton `🛰 SKIMMER` (`#dgQoSk`, `digi.js`, visible avec la case QO-100) : le site https://qo100.ok1cdj.com/ tel quel dans un cadre `#dgQoPane` (`sandbox`, `referrerpolicy=no-referrer`) par-dessus la droite de `.dg-cols`, largeur `--qo-w` et hauteur réglables (`rs.dg.qoskW`, `rs.dg.qoskH`, ouvert : `rs.dg.qoskOn`), chargé seulement quand la page FT est affichée ; Maj + clic ou « ↗ Fenêtre » : `public/qo100.html` (fenêtre `rs-qo100`, place gardée par `winpos.js`). `server.js` : `GET /api/frameok?site=qo100` (liste fixe `FRAME_SITES`, pas de relais ouvert) lit seulement les en-têtes `X-Frame-Options` et `Content-Security-Policy: frame-ancestors` du site, au plus toutes les 6 h (10 min si injoignable) : `ok` false → fenêtre séparée directement. Aucune donnée du site n’est copiée ni relayée (pas d’API publique ni de conditions d’utilisation). Traductions : `tools/i18n/ui-8.tsv`.
- **Carnet : Frequ, Réf. et Contest après QRZ, traductions** (0.44.44) : intitulé « MHz » → « Frequ » (infobulle « Fréquence (MHz) ») dans le carnet, TRX SSB et FreeDV ; `logbook.js` : ordre par défaut `DEF` (Réf., Contest après QRZ), le tableau reste construit dans l'ordre `NAT` puis réordonné ; un ordre gardé (`rs.lgord`) égal à `NAT` est remplacé par `DEF`. `i18n.js` : une infobulle « A — B » sans traduction entière est traduite morceau par morceau. `tools/i18n/ui-7.tsv` : titres anglais de la version française (Station meters…), infobulles de la Carte DX, TRX CW / SSB, FreeDV, face avant, page Station.
- **Infobulles traduites, titres du carnet** (0.44.43) : `i18n.js` traduit aussi l'attribut `title` (`ATTRS`), comme `placeholder` et `label` ; `tools/i18n/ui-6.tsv` (≈ 330 infobulles : dashboard, VFO, voix, clé CW, propagation, `digi.js`, `logbook.js`). Les infobulles construites par morceaux (« Lance la séquence n° … ») et celles des pages FreeDV, TRX CW, face avant, Station et Carte DX viendront dans un lot suivant. Carnet : intitulés de colonnes en 11 px (`.lg-table th`), `fitHeads()` de `logbook.js` élargit une colonne plus étroite que son intitulé (au chargement, au changement de langue, au redimensionnement). Infobulle de la version : « Version d’Ultimate Remote ».
- **Traductions, lot 0.44.42** : nouveau fichier `tools/i18n/ui-5.tsv` (≈ 150 textes : rappel du spectre BF, menu DX Cluster, libellés des TRX `label:` en français, notes des modes numériques, fenêtre Configuration des carnets en ligne) et règles (taille d'écran Auto, notes d'émission RTTY / JTTY). `logbook.js` : rappel « Vous seul connaissez ces identifiants » découpé en une phrase par service (`<span>`), « par Ultimate Remote » (au lieu de Remote Station), « Un mot de passe d’application » en un seul morceau. `digi.js` : la note d'émission CW affichait du code (« ' + (rtTx ? 'B' : 'A') + ' ») avant la première émission. Menus `.lg-mlist` : `width: max-content`, entrées sans retour à la ligne. Les infobulles (attribut `title`, `<title>` des SVG) ne sont pas encore traduites.
- **En-tête de la page Propagation** (0.44.41) : grille de `header` dans `prop.html` : la carte Ultimate Remote (`.rscard` de `clocks.js`, toujours ajoutée en dernier) à gauche, le titre au centre, l'heure des relevés dessous ; empilés sous 900 px.
- **Page Propagation complète** (0.44.40) : `propdash.js` / `propcalc.js` / `propdash.css` quittent le dashboard pour `public/prop.html` (`window.RSPD_PAGE = true` : ni titre ni lien vers la page, plus un cadre « Conditions HF (hamqsl) » jour / nuit). Le bouton **PROPAGATION** (`#propBtn`, `digi.js`) ouvre `/prop` en fenêtre `rs-prop` (place gardée par `winpos.js`). La page se relie au dashboard qui l'a ouverte (`window.opener.RSHOST` : `tap` pour `prop`, `cl_all`, `cl_add`, `pd_where` ; `api.send` pour `cl_sub` toutes les 55 s, `pd_where`, `prop_get`) ; sans dashboard, sa propre connexion `prop_watch` (indices seulement ; un locator se calcule dans la page, un indicatif demande le dashboard). Intitulé **MODES** (`.ctab-lbl`, pas cliquable) devant les onglets des modes.
- **Bouton PROPAGATION, carnet à l'arrivée** (0.44.39) : `digi.js` rouvre le dashboard sur `log` (comme avant la 0.44.32) ; l'onglet `events` n'est plus en tête de ligne (plus d'onglet MODES) : c'est le bouton **PROPAGATION** (`.ctab.ctab-prop`, même style que LOGBOOKS) ajouté à droite de LOG QSO. Fenêtre DIGI séparée ouverte : le centre revient sur le carnet.
- **Rappel de changement de bande, une ligne serrée** (0.44.38) : `#bandWarn` (rappel TUNE) affiché 5 s après le changement de bande (`render`, `warnAt`, minuterie `render.wt`), puis caché, même sans TUNE ; le blocage HI-SWR reste affiché tant qu'il dure. Étiquette en `position: absolute` sur le bord haut de `.tune-panel` (rouge gras, clignotement 0,6 s) : elle ne compte plus dans la largeur ni la hauteur de la ligne des bandes. `fitTune` essaie `one-row`, puis `one-row tight` (boutons 50 px, intitulés à leur largeur, espaces réduits), sinon deux lignes.
- **Onglet « Modes » à nouveau** (0.44.37) : l'onglet `events` du dashboard reprend le nom « Modes » (« Propagation » de la 0.44.32 à la 0.44.36) ; le titre « PROPAGATION » revient devant la case LOCATOR (`.pd-h`). Toujours affiché à l'arrivée.
- **BANDES puis STEP** (0.44.36) : dans `index.html`, `.band-row` passe avant `.toolbar` du cadre `bands` ; en `one-row`, BANDES en colonne 1 et STEP en colonne 2 (`fitTune` compare aussi les hauteurs avec et sans `one-row`). Boutons `#bandKeys` et `#stepKeys` : 60 px de large (50 px sous 1 700 px d'écran), 10 px gras blanc ; intitulés BANDES et STEP de 66 px.
- **Images de l'onglet Propagation** (0.44.35) : cadre D-RAP retiré (l'image ne s'affichait pas) ; une image en erreur cache son cadre (`hidden`), il revient quand l'image se charge au quart d'heure suivant.
- **STEP / BANDES sur une ligne** (0.44.35) : `#spw` retiré du dashboard (le bandeau des bandes de la 0.44.34 aussi : `drawMini` supprimé ; les spots ne sont plus demandés que pour l'onglet Propagation). `app.js` (`fitTune`) essaie la classe `one-row` sur `.tune-panel` (ligne des bandes en colonne 2, rangée 1, boutons un peu plus serrés) et la retire si la barre STEP, la ligne des bandes ou `#bandKeys` débordent ; recalcul par `ResizeObserver` et au redimensionnement. Les indices `SPW.strip` restent dans le titre des pages TRX DIGI / SSB / CW.
- **Dashboard : bandeau des bandes, TX CALL, SYNCHRO** (0.44.34) : `#spw` (à droite de STEP / BANDES) n'affiche plus les indices (`SPW.strip` n'est plus appelé par `app.js`) mais les barres de `propdash.js` (`drawMini`, classe `spw-bands` ; `spb-s` sans les mots sous 640 px de large, `spb-xs` sans en-tête sous 380 px) ; clic = onglet Propagation. Les spots (`cl_sub`) sont demandés tant que l'onglet Propagation **ou** ce bandeau est visible ; onglet caché, seules les barres sont recalculées (toutes les minutes et à l'arrivée des spots). Les indices de l'onglet Propagation prennent le cadre bleu de l'ancien bandeau, libellés courts (`s` de `SPW.tiles`), cases à la largeur de leur contenu (une ligne quand elle suffit). Tableau des bandes : colonnes Bande, F2, NVIS, hamqsl à la largeur du contenu. `digi.js` : plus d'onglet SYNCHRO sur le dashboard (toujours sur TRX DIGI) ; TX CALL (`#txCallSel`, classe `tb-txc`) à droite de DÉCONNEXION, ou au début de la 2e ligne (`#tbR2L`, après SUIVRE) si la 1re ligne est trop courte (`placeTbTxc`, au changement d'onglet et au redimensionnement).
- **Barres « Bandes depuis JO20 »** (0.44.33) : cadre `.pd-bb` de `propdash.js` (`drawBars`). « Maintenant » : spots enrichis gardés par le dashboard (`cl_sub`), 15 dernières minutes, spotter à moins de 2 000 km du locator (on compte les DX entendus) ou DX à moins de 2 000 km (on compte les spotters lointains) ; positions = celles des spots enrichis (locator du commentaire, sinon centre de l'entité DXCC). Classement : Large (≥ 3 continents et ≥ 6 000 km), Ouverte (≥ 3 000 km), Moyenne (≥ 3 stations), Faible, Silence (aucun spot). « Prévision vers le DX » : heure actuelle du dernier calcul de trajet (`LASTPATH`), même MUF / FOT / LUF que la grille. Choix gardé dans `localStorage` `rs.pd.bmode`. Pas de PSK Reporter : seulement les spots du cluster.
- **Onglet Propagation à l'arrivée** (0.44.32) : `digi.js` ouvre le dashboard sur l'onglet `events`, renommé « Propagation » (avant : le carnet, `log`) ; fenêtre DIGI séparée ouverte : le centre revient aussi sur `events`. Le carnet ne se charge plus qu'au premier clic sur LOGBOOKS (`RSLOG.show()`). Le bouton DX Cluster reste dans la barre du carnet. `propdash.css` : grille en mur de briques (`grid-auto-rows: 4px`, `grid-auto-flow: row dense`) ; `pack()` de `propdash.js` donne à chaque cadre `grid-row-end: span n` d'après son `offsetHeight` (pixels CSS : `getBoundingClientRect` compterait le zoom AUTO 130 %), les cadres larges (`pd-w2`) couvrent 2 colonnes quand il y en a au moins 2, les indices sont répartis en lignes équilibrées ; recalcul par `ResizeObserver`. Onglets du dashboard un peu plus serrés (`padding-inline` 9 px, 7 px sous 1 700 px) pour que « PROPAGATION » tienne sur la ligne.
- **Prévision de trajet HF, VHF, Lune, essaims** (0.44.31) : `public/js/propcalc.js` (fonctions pures, testables sous Node) + nouvelles cases de `propdash.js`. Trajet : foF2 au point de réflexion = modèle d'après le nombre de taches (hamqsl) et la hauteur du soleil, recalé par le rapport mesure / modèle de l'ionosonde KC2G la plus proche (moins de 1 500 km, mesure de moins de 2 h, rapport borné 0,6 à 1,6) ; facteur M par la loi de la sécante (couche à 300 km, courbure de la Terre) ; bonds de 4 000 km au plus, MUF du trajet = la plus basse des points de contrôle (milieu, ou milieux du premier et du dernier bond) ; FOT = 85 % ; LUF heuristique (soleil aux points de contrôle, taches, nombre de bonds). Une estimation, pas VOACAP. Destination : message `pd_where {q}` → le serveur répond `pd_where {la, lo, n, p}` (locator converti, ou préfixe / indicatif via la table DXCC du serveur) ; dernière destination gardée dans `localStorage` `rs.pd.to`. VHF : spots 6 m à 23 cm de moins d'une heure (gardés 65 min), locators et mots-clés (`<ES>`, `<TR>`, MS, AURORA, EME, TEP…) lus dans les commentaires. Lune : éphéméride simplifiée (parallaxe comprise), pertes EME = 10·log((4π)³ r⁴ / (σ λ²)) avec σ = 0,065 × surface du disque. Essaims : table des dates habituelles. Titre des onglets : « Ultimate Remote — page » partout ; le dashboard affiche seulement le nom (`brandName`), sans l'indicatif ; `i18n.js` traduit maintenant chaque morceau du titre.
- **Onglet Modes = propagation** (0.44.30) : `public/js/propdash.js` + `public/css/propdash.css` remplacent l'affichage du journal de la station (gardé caché dans `#evLog`). Données : message `prop` (lib/prop.js envoie maintenant `rt.ionos`, toutes les ionosondes KC2G avec une mesure de moins de 3 h : code, nom, position, MUF 3 000 km, foF2, M(3000)F2) et spots enrichis (`cl_sub` envoyé par le dashboard toutes les minutes tant que l'onglet est affiché ; jamais coupé, la Carte DX peut s'en servir ; fait aussi lire les programmes POTA / WWFF / Spothole pendant ce temps). Locator de chacun : `localStorage` `rs.pd.grid` (rien au serveur). Images chargées par le navigateur du membre, sans référent : NASA SDO (`sdo.gsfc.nasa.gov/assets/img/latest/latest_512_0193.jpg`, `latest_512_HMIIC.jpg`), NOAA SWPC (D-RAP `images/animations/d-rap/global/d-rap/latest.png`, aurore `images/aurora-forecast-northern-hemisphere.jpg`) — domaine public ; une image absente affiche un lien vers sa source.
- **🌐 et DX CLUSTER déplacés** (0.44.29) : le bouton de langue suit `#meCall` (dashboard, face avant ; ailleurs, toujours à gauche de SUIVRE) ; dans le dashboard, `.dxc-wrap` (DX CLUSTER ▾ et son menu) est déplacé par `app.js` dans `.lg-bar`, juste avant `.lg-awm` (🏆 Diplômes) ; le menu s'ouvre vers le haut ou vers le bas selon la place, la liste des clusters défile (`--dxc-room`).
- **Nom « Ultimate Remote » sur toutes les pages** (0.44.28) : titres des onglets (dashboard et page de connexion : indicatifs + `brandName`), en-têtes des pages, menus, messages (mise à jour, installation de l'application, compte désactivé, page Station), badge des clusters web (« Ultimate Remote DX Cluster »), application installée (`manifest.webmanifest`), titres des manuels. **Inchangés exprès** : l'installateur Windows (menu Démarrer « Remote Station », composant « Serveur Remote Station », tant qu'il n'est pas refait), les en-têtes ADIF / Cabrillo et le nom de programme envoyé aux logiciels de log par UDP (« Remote Station », pour ne rien casser chez eux), le nom de l'application enregistrée chez Club Log, et le texte courant des manuels.
- **Cadre du titre** (0.44.27) : il affiche le nom de l'application, **« Ultimate Remote »**, et la version (« V.0.44.27 ») au lieu de `clubName` et du lieu ; nouvelle clé facultative `"brandName"` dans `config.json` pour un autre nom (`clubName` reste le titre de l'onglet, de la page de connexion et des statistiques). L'horloge de l'heure locale (LIÈGE) est retirée : restent UTC et la date.
- **WA7BNM Contest Calendar** (0.44.26) : `lib/contests.js` lit le flux RSS `https://www.contestcalendar.com/calendar.rss` (concours des 8 prochains jours) **au plus toutes les 6 heures**, et seulement quand une page Carte DX le demande (message `cl_contests`). Ses conditions d'utilisation (contestcalendar.com/terms.php) permettent ce flux RSS sur le site d'un club, sous le titre « WA7BNM Contest Calendar » et avec des liens vers son site : la page garde ce titre (jamais traduit) et chaque concours renvoie à sa fiche. Le flux iCal, lui, est réservé à un usage personnel, et les données XML / JSON demandent un accord écrit : ne pas les utiliser sans cet accord. `"contests": false` dans `config.json` cache le cadre ; journal : `[concours] …`.
- **Logo Ultimate Remote** (0.44.25) : `public/img/rs-logo.svg` (dessin original : pylône qui émet, relié à un ordinateur portable) remplace l’ancien sigle du club en haut des pages (dashboard, face avant, fenêtre détachée, cadre des horloges des pages des modes, Carte DX…). L'ancien `on5vl-logo.png` reste dans `public/img/`.
- **Spots des programmes** (0.44.24) : `lib/xota.js` lit, **seulement pendant qu'une page Carte DX est ouverte** (10 min après la dernière), POTA (`api.pota.app/spot/activator`, toutes les 60 s), WWFF (`spots.wwff.co/static/spots.json`, 60 s ; Spotline demande au plus une lecture toutes les 30 s) et Spothole (`spothole.app/api/v3/spots?needs_activity=true&limit=500`, 120 s ; code du domaine public, API ouverte de M0TRT) dont on garde les spots venus des programmes (SOTA, GMA, LLOTA, WWBOTA, HEMA, ZLOTA, WOTA…, pas ceux des clusters ni du RBN, ni POTA / WWFF déjà lus chez eux). En-tête `User-Agent: UltimateRemote/<version> (github.com/on6dp/Ultimate-Remote)`. Envoyés aux pages abonnées (`cl_all` / `cl_add`, état des sources `cl_xs`). Réglages (`config.json`, facultatifs) : `"xota": false` coupe tout ; `"xotaSources": { "spothole": false }` coupe une source ; `"xotaUrls"` pour d'autres adresses (essais). Journal : lignes `[xota] …` (première lecture réussie, erreurs).
- **Bandeau du haut sur une ligne** (0.44.23) : `#tbRow2` n'est plus forcé sur une 2ᵉ ligne (`flex: 1 1 auto`, `.tb-right` s'étire) : 🌐 et SUIVRE L'OPÉRATEUR suivent DX CLUSTER, STATS … HELP poussés à droite ; le groupe entier passe à la ligne si la place manque. L'alignement de SUIVRE sous PRENDRE LA MAIN (`align()` de `digi.js`) est retiré.
- **Menu DX Cluster ▾** (0.44.22) : « 🌍 Carte DX » reste sur une ligne (classe `dxc-ml`), sa description passe à la ligne à droite.
- **Barre du haut** (0.44.21) : 👁 SUIVRE L'OPÉRATEUR de nouveau aligné sous PRENDRE LA MAIN ; le bouton 🌐 de la langue se met à sa gauche, sous l'indicatif (`align()` dans `public/js/digi.js` tient compte de ce qui précède SUIVRE sur la 2ᵉ ligne).
- **Carte DX** (0.44.20) : nouvelle page `/cluster` (menu **DX Cluster ▾** → **🌍 Carte DX** du dashboard et de la face avant), raccrochée à la page qui l'a ouverte (même connexion, même main). Le serveur lui envoie les spots du cluster telnet du membre avec le pays DXCC, le continent, la zone CQ et la position du DX et du spotter (cty.dat, `lib/dxcc.js`), seulement aux pages abonnées (`cl_sub`, renouvelé toutes les minutes ; messages `cl_all` / `cl_add`) ; le statut au carnet (nouveau pays / bande / mode, confirmé, déjà contacté) vient du message `worked` (TX call en service). Clic sur un spot : même chemin qu'un spot de dx.op0p.be (`RSHOST.qsy`, main exigée). Envoi de spots : `cluster_spot` comme avant (cluster du club, comptes autorisés à émettre, 1 / 20 s, 30 / h ; `clusterSpot: false` le coupe). Fond de carte : `public/img/world-110m.json`, Natural Earth 1:110m (domaine public), terres et frontières en chemins SVG. Aucun réglage à faire.
- **Langues de l'interface** (0.44.19) : `public/js/i18n.js` (bouton 🌐 `#rsLangW` inséré avant `#dgFollow` / `#ssFollow` / `#followBtn`, langue dans `localStorage.rs_lang`, événement `storage` = toutes les pages suivent) traduit à la volée les nœuds texte et les attributs `placeholder` / `label` dont le texte correspond exactement à une entrée de `public/js/i18n-ui.js` (`RS_I18N_UI` : [fr, en, nl, de, es, it] ; `RS_I18N_RULES` : expressions régulières avec $1…), symboles et ponctuation autour gardés, capitales gardées ; `MutationObserver` pour les textes changés ensuite ; retour au français = textes d'origine remis. Zones jamais traduites : `script, style, textarea, code, pre, [contenteditable], [data-noi18n]`. Liens `/aide` → `/help` hors français. Dictionnaire source : `tools/i18n/ui-*.tsv` et `rules.tsv`, à régénérer avec `python3 tools/i18n/build.py`. 1re étape : boutons et libellés (543 textes, 36 règles) ; bulles d'aide (`title`) et messages à faire.
- **ÉCOUTER LE TRX dans l'en-tête, Profil à la place de VOX** (0.44.19) : pages TRX SSB et FreeDV — `#ssListenW` (bouton et Volume TRX) placé après `#ssFollow` (`drawListenBtn`) ; plus de bouton VOX (`c.id === 'vox'` sauté), `#vxProf` dans `#ssMicB` (gardé quand les réglages sont refaits).
- **SSB CONFIGURATION sur une ligne** (0.44.18) : pages TRX SSB et FreeDV — `#vxProf` (Profil de …) déplacé dans `.vx-pttcol` sous le PTT (`ssbpage.js`, classe `vx-prof-ptt`) ; curseurs de `#ssMic` à 72 px, écarts 10 px : GAIN MICRO, NIVEAU PROC et VOX restent sur la ligne SSB CONFIGURATION (le niveau micro, `flex: 1 1 96px`, se resserre quand TRX EQ est là).
- **VFO en haut des pages TRX SSB, CW et FreeDV** (0.44.17) : `#cwpVfo` placé avant `#fcTx` (PTT, `ssb.html`, `fdv.html`) et avant `#cwpKey` (manipulateur, `cw.html`), comme la page RTTY.
- **FreeDV compact ; heure jamais coupée** (0.44.16) : `fdv.html` — `#fdvTxSeg` et `#fdvHear` dans `.fdv-hctl` (ligne du titre), constellation 104 px, `#fdvTxNote` sous les fréquences ; `RSVFOBOX.mount(…, { always: FDV })` (`ssbpage.js`) : les deux VFO toujours affichés en FreeDV. Page des modes (fenêtre séparée) : `#dgClock` sorti de `.dg-tl` (`.ctab-clock`, `flex: none`), caché hors FT comme `.ctab-tl` ; l'heure n'est plus rognée (« L UTC »).
- **Niveau / ALC max sans chevauchement** (0.44.15) : page des modes, réglages des administrateurs (Niveau −/+, ALC max, lien page Station) sortis de `#dgTxOut` vers leur propre case `#dgTxAdm` (`.dg-txadmw`, jamais réduite), placée juste avant l'état et l'heure (`.dg-tl`) ; `#dgTxOut` en `overflow: hidden` (le texte se raccourcit « … » au lieu de passer par-dessus « page Station » et l'état).
- **Bouton DIPLÔMES** (0.44.14) : menu `.lg-awm` / `.lg-awb` dans la barre du carnet (`logbook.js`, avant Synchronisation ; dashboard et `/log.html`), liste `AW_GROUPS` ; `awOpen(k)` monte le tableau (`statsSetup()`, plus seulement pour le carnet en grand ; ancien bouton `#lgStatBtn` supprimé, `↩ DIPLÔMES` = retour au tableau). Serveur : `AWARDS` + `DXCC_CH` (bandes `160m…6m` sans `60m`), `CAN` (`VE_PROVS`, champ `state`), `USACA` (`cnty`), références `WWFF`, `POTA`, `SOTA`, `BOTA`, `LLOTA`, `DME`, `DCI`, `DAI`, `ARLHS` (`ref:` champ du carnet, plusieurs références séparées par des virgules ; nom par `refs.get`) ; `awardKey()` peut rendre une liste (filtre `aw` des cases aussi). `log_stats` : un membre (non administrateur) n'a que `logCalls(conn)` (indicatifs de la station et les siens), « Tous » = ceux-là. DOK non proposé (pas de champ DARC_DOK dans le carnet).
- **DXCC en grand** (0.44.13) : bouton `[data-dxbig]` (⤢ / ⤡ Réduire) dans l'en-tête de `#dgDx` ; `dxBig(on)` (`digi.js`) met `.dx-bigw` (position fixe au centre, 1 080 × 900 px au plus, bandes 54 px) et un fond `#dxBack` (clic = fermer), Échap ferme ; refermé tout seul quand le tableau est caché (`dxLayout`).
- **DXCC : colonne SAT, tableau plus large ; Gain / Zéro chiffrés** (0.44.12) : `ft_dxcc` (`server.js`) ajoute la bande `sat` (QSO `prop_mode` SAT, en plus de leur bande) ; `DX_BANDS` (`digi.js`) se termine par `sat` (titre SAT ; `curBand()` = `13cm` → colonne `sat` en bleu). Poignée `.dx-grip` plus visible (barre blanche 5 × 64 px) ; `td.ct { max-width: 0 }` + `th:nth-child(2) { width: 100% }` : la largeur gagnée va à Pays. `wfVals()` : valeur des curseurs `wfGain*` / `wfZero*` dans un `b.wf-val` après le curseur (événement `input`, `wfUi`, `wfUiB`) ; barre FT : curseurs `flex: 1 1 auto` (56 px au moins, label 240 px au plus).
- **⧉ sur la ligne des onglets** (0.44.11) : `#dgDetach` (fenêtre séparée des modes numériques) passait seul sur une 2e ligne à 1920 px ; marges resserrées (`.ctab[data-tab='log']` 16 px, `.ctab-txc` 10 px, `.ctab-detach` 4 px et padding 6 px) : une ligne dès ~1 900 px de fenêtre, une ligne de gagnée.
- **Barre FT et références de la fiche sur une ligne** (0.44.10) : page des modes, un récepteur, onglet FT — `wfShort(on)` (`digi.js`, appelée par `ctlRow()`) raccourcit le texte des options de `wfPal` / `wfSpd` (« 🎨 JTDX », « ⏱ normale », texte d'origine gardé dans `data-l`) quand `.wf-ctl` est `.in-vbar` ; CSS `.ft-vbar:has(.in-vbar)` : écarts 8 px, curseurs 56 px, listes sans `min-width` (12 px) ; une ligne dès ~1 760 px de fenêtre (barre ≈ 1 500 px). Fiche du carnet : IOTA … ARLHS dans `<span class="lg-refw">` (aussi « Ma réf. ») : `flex-wrap: nowrap`, cases 70 à 96 px (`flex: 1 1 96px`), retour à la ligne permis sous 760 px (téléphone).
- **Bandeau du haut sur deux lignes** (0.44.9) : 2e ligne `#tbRow2` dans `.tb-right` (`index.html`) ; à gauche `#tbR2L` reçoit `#dgFollow` (page des modes, dashboard seulement), aligné sous `#ctrlBtn` par `ResizeObserver` (décalé à gauche s'il manque de place) ; à droite `.tb-r2r` : STATS, taille (`zoom.js`), FENÊTRE et INSTALLER (`window.js`, insérés avant HELP), HELP. Une ligne de gagnée sous les onglets.
- **QO-100 : stations déjà contactées** (0.44.8) : `curBand()` (page des modes) rend `13cm` quand la case QO-100 est cochée et le TRX sur une FI `qo100If` (VFO principal) ; idem pour la carte de bande (`bandKey`). Les QSO QO-100 sont notés en 13 cm, la page cherchait « indicatif|70cm|FT8 » : jamais barrés. Concerne aussi les alertes « nouvelle bande », la colonne DXCC mise en avant et `<BAND>` des macros.
- **Un seul TX CALL au dashboard** (0.44.7) : le « TX call » de la page des modes (`dgTxcWrap`, utile dans la fenêtre séparée) est caché d'office dans le HTML et à chaque `showTab()` du dashboard (où le TX call du dashboard, `txCallSel`, est déplacé après SYNCHRO) ; avant, il pouvait rester visible et vide sous les onglets tant que `drawTxCallDg()` n'avait pas tourné.
- **Aide pas à pas : l'Agent LoTW pour LoTW et le logbook du PC** (0.44.6) : nouvelle section 14.4 ter de l'aide (`aide.html#l-agent-pas`, `help.html`), § 4 de `windows/LISEZMOI-WINDOWS.md`, et paragraphe « Logbook du PC d'un membre » (section 11) de ce guide : code, installateur (Agent seul), « Logbook de ce PC », réglage du logbook sur 127.0.0.1 (tableau par logbook), essai, dépannage.
- **Renvoi UDP aussi par l'Agent LoTW** (0.44.5) : depuis le VPS, une ligne UDP vers une adresse privée (192.168…) part dans le vide ; « 📤 Renvoyer en UDP » passe aussi par `AGENTS.forward()` (qui rend maintenant `[{ name, live }]`), le seul chemin vers le logbook d'un PC derrière une box ; l'avis compte les envois par agent (« PC éteint : en attente » sinon). Note de l'onglet UDP : adresse privée injoignable depuis le VPS → Agent LoTW, « Logbook de ce PC », logbook à l'écoute sur 127.0.0.1.
- **Renvoi UDP : vrai résultat de chaque envoi** (0.44.4) : `sendUdp(q, dests, onLog, club, done)` rappelle `done([{ d, ok, bytes, err }])` une fois tous les envois finis (callback de `dgram.send`) ; le renvoi n'annonce plus « envoyés » que pour les envois acceptés par le système, et affiche « REFUSÉ PAR CE PC : … » avec le code d'erreur (pare-feu ou antivirus du serveur qui bloque `node.exe`), aussi dans le journal du service (`console.error`).
- **Renvoi UDP : résultat dans le carnet, réglage Swisslog** (0.44.3) : réponse `log_udp_done` (avec le `tag` du carnet, donc aussi dans le carnet en grand) affichée dans la barre de sélection ; aide et bulle du bouton Swisslog : instance « ONLY Log QSO requests », IP Address = adresse du PC de Swisslog quand le serveur est sur un autre PC (à 127.0.0.1, Swisslog n'écoute que son PC). Retiré du dépôt : `rs-srv.log` (journal d'un essai, sans rien de sensible).
- **Renvoi UDP des QSO choisis** (0.44.2) : bouton « 📤 Renvoyer en UDP » de la barre de sélection du carnet (administrateurs), message `log_udp_resend { ids }` (500 au plus, un toutes les 40 ms, du plus ancien au plus récent) → `sendUdp()` vers les lignes actives de l'onglet UDP avec leur filtre « Indicatifs » ; avis avec le nombre par logbook et les erreurs d'envoi ; journal `log_udp_resend`.
- **UDP : indicatifs envoyés par logbook** (0.44.1) : l'envoi UDP du serveur ne partait que pour les QSO sous les indicatifs du club (`sync.auto(q, { udp: club })`), donc jamais vers le Swisslog personnel d'un membre (QSO sous ON6DP sur un serveur à la maison). Champ `calls` de chaque ligne `logCfg.udp` (colonne « Indicatifs » de l'onglet UDP) : vide = indicatifs du club (comportement d'avant, le logbook du PC du club ne reçoit pas les QSO personnels), liste d'indicatifs, ou `*` = tous ; `udpWants()` dans `lib/logsync.js`, `sync.auto(q, { club })`.
- **Carte de bande : fréquences entières, plage qui suit le VFO** (0.44.0) : `bmPaintOn()` coupait les étiquettes de la règle aux 5 derniers chiffres (`t.slice(-5)` : « 21418 » pour 421418 kHz) dans une règle fixe de 50 px ; la règle (`RX`) se règle maintenant sur la plus large des étiquettes (`measureText`, 50 px au moins). Plage recentrée sur le VFO (même largeur, `bmSetRange`) quand sa fréquence change et sort de la plage, ou à la première image si elle est déjà dehors (`bmLastVfo` par carte) ; un déplacement à la souris ne change pas le VFO, donc pas de retour forcé.
- **TX call de la fiche DÉTAILS QSO** (0.43.99) : la fiche seule des pages des modes (`formOnly`) ne reçoit sa liste que par `log_cfg` (réponse à `log_cfg_get` quiet), qui mettait `calls` à jour sans refaire la liste (`rights()`) ; et `onState` n'ajoutait le TX call en service que s'il manquait à `calls`, pas à la liste affichée → seulement les indicatifs du club, fiche sur le premier alors qu'on émettait sous un indicatif personnel. Corrigé : `rights()` à la réception de `log_cfg`, et liste refaite quand le TX call en service n'y est pas.
- **QO-100 depuis la page des modes** (0.43.98) : les QSO enregistrés depuis la page des modes numériques (FT8 / FT4 / FT2 par `ftx_qso`, RTTY, fiches de saisie) gardaient la fréquence de la FI du convertisseur (ex. 432,540 MHz, bande 70 cm, sans SAT). Case **QO-100** (`dgQo`, à droite de FT8 · FT4 · FT2 ; cochée à l'entrée du TRX dans une fenêtre FI `qo100If` → +0,5 MHz, décochée à la sortie, décochable) → `qo100: true` sur `log_add` ; `LB.clean()` (contexte `qoIf` de `logCtx`) convertit la FI en montée 2400,xxx (13 cm) puis note SAT / QO-100, `freq_rx` 10489,xxx et `band_rx` 3cm comme avant.
- **DX Commander : ordre d'émission plus tôt** (0.43.97) : Commander met environ 0,7 s à faire passer le TRX en émission (constaté au club : TRX en émission 0,8 s après le début de la période FT8, ordre donné 0,4 s avant le signal, qui part à +0,5 s), sans que la page Station puisse le voir. Réglage de la page Station « Délai de DX Commander pour passer en émission » (`dxc.lag`, 0 à 1500 ms, 800 par défaut, verrouillé comme le jeton), envoyé avec le message `dxc_seq` (`lag`) → `station.keyLag` ; `keyLead()` prend au moins `keyLag` + liaison + 150 ms (1,5 s au plus), dès la première émission, seulement avec le modèle DX Commander.
- **Relais DX Commander version 2, installateur unique du PC du club, séquences de Commander** (0.43.96) : avec le relais version 1, chaque lecture attendait la réponse de Commander (0,8 s au plus, pour rien quand Commander ne répond pas à une lecture, ex. `CmdSendTx` selon le TRX) et l'ordre d'émission attendait derrière : TRX passé en émission jusqu'à 5 s après le début de la période FT8 (le son, lui, part à l'heure), changements de bande lents. `rs-dxcommander.ps1` version 2 : lectures de fond, une question à la fois (réponse attendue 0,6 s ; 3 fois sans réponse → lecture laissée 1 min), seulement celles que la page a demandées dans les 10 s ; `/dxc` répond aux lectures avec la dernière réponse (2 s au plus ; périmée par une commande qui change la valeur : `Perime`) et envoie les commandes tout de suite ; `CmdSendFreq` (séparateur décimal, à la connexion) lu tout de suite ; horloge `Stopwatch` ; priorité au-dessus de la normale, tâche planifiée en priorité 4 ; `Access-Control-Max-Age` 600 ; `/etat` donne `rtt` et `muets`. Page Station (`dxcWrite`) : commandes devant les lectures en attente, pas deux fois la même lecture, paquets de 20, paquet suivant sans minuterie (Chrome ralentit les minuteries en arrière-plan) ; relais d'avant la version 2 signalé au journal. Séquences : contrôle `seq` du pilote (`type: 'seq'`, `custom`, `noTx`, `seqindex <1:n>0…31`), liste `dxc.seq` des réglages de la page Station (« n° = nom », verrouillée comme le jeton) envoyée par le message `dxc_seq` (au `welcome` et à l'enregistrement), gardée dans `station.dxcSeq` et `setSeqs()` du pilote (seuls ces n° passent `validate`, des deux côtés), état `dxcSeq` ; cadre « DX Commander » du dashboard (`panelDxcSeq`) visible seulement avec le modèle DX Commander ; journal `dxc_seq`. Relais : `seqindex` accepté seulement avec un n° 0 à 31. `windows/poste-club/installer-poste-club.cmd` / `.ps1` : VSPE, DX Commander, OmniRig (déjà installé → passer ou écraser ; programmes d'installation cherchés dans le dossier, `logiciels` et Téléchargements, sinon page officielle ; VSPE : `autostart.vspe` gardé de côté ; DX Commander par DXLab Launcher), assistant carte son, relais, raccourcis de démarrage (DX Commander, page Station avec les options de Chrome de l'installateur Windows), menu Démarrer « Remote Station » (kit copié dans `C:\ProgramData\RemoteStation\installation`) ; aucune exception d'antivirus posée par le script.
- **Relais DX Commander séparé, assistant carte son version 8** (0.43.95) : l'antivirus AVG bloquait l'assistant version 7 (sa liaison TCP vers Commander), donc aussi la relance de la carte son et la mise à l'heure. `rs-carte-son.ps1` redevient la version 6 (numérotée 8, sans rien vers Commander) ; le relais est `windows/poste-club/rs-dxcommander.ps1` (version 1 ; `http://127.0.0.1:18098` : `/etat`, `/dxc/hello`, `/dxc` ; liste blanche de messages ; liaison par `System.Net.Sockets.Socket` ; sécurité `Veiller` : CmdTX puis 3 s sans demande de la page → CmdRX), installé par `installer-dxcommander.cmd` / `.ps1` (tâche « RemoteStation DX Commander », compte SYSTEM), retiré par `retirer-dxcommander.cmd`, dans le même zip (`build-zip.sh`). `installer-carte-son.ps1` : si l'ancien fichier est verrouillé (antivirus), installation sous `rs-carte-son-8.ps1`. Page Station : `DXC_RELAY` = 18098 pour `dxcConnect()` / `dxcPump()` ; relais absent → un seul avis (installer-dxcommander.cmd, exception antivirus) ; lien de téléchargement montré tant que le relais ne répond pas (modèle DX Commander).
- **DX Commander, ancien assistant** (0.43.94) : avis « il faut l'assistant version 7 » écrit une seule fois au journal de la page Station (plus à chaque essai, toutes les 10 s).
- **Aide DX Commander et VSPE** (0.43.93) : Commander n'est pas lancé par la page Station ni par l'assistant (compte SYSTEM : un programme lancé serait dans la session 0, invisible) → dossier « Démarrage » de Windows (`shell:startup`) ou DXLab Launcher ; la page Station retente `dxcConnect()` toutes les 10 s. VSPE : « Not allowed to block read flow » sur les ports virtuels des autres logiciels (données du spectre de l'IC-7300) ; CW de l'IC-7300 par commandes CI-V (passent par VSPE), manipulation DTR à travers un port virtuel déconseillée, « USB Keying » sur OFF.
- **Modèle DX Commander (DXLab)** (0.43.92) : pilote `public/js/dxcommander.js` (`TRANSPORT: 'dxc'`, `NO_METERS`, `TX_UNCONFIRMED`, `NO_POWER_SET`, `NO_SPLIT`) : messages « Commander TCP/IP Messages » écrits comme WSJT-X (`<command:N>Nom<parameters:M>…`) : lectures `CmdGetFreq` / `CmdGetTXFreq` (kHz, « 14,074.000 »), `CmdSendMode`, `CmdSendSplit`, `CmdSendTx` ; réglages `CmdSetFreq` (`xcvrfreq` en kHz avec le séparateur décimal de la session Windows de Commander, lu sur `CmdSendFreq` à la connexion), `CmdSetMode` (`<1:n>DATA-U`…), `CmdTX` / `CmdRX`. Codes de mode courts (L, U, C, CR, A, F, R, RR, DL, DU). Puissance déclarée sur la page Station (`dxc.watts`, verrouillée comme le jeton), envoyée comme `power` / `powerHead: 'C'` : `txBlockReason()` refuse l'émission au-delà de la limite de licence ; `limitPower()` et le réglage de puissance ne commandent rien (`NO_POWER_SET`). VFO B (fréquence d'émission) seulement en SPLIT. Page Station (`station.js`) : pas de Web Serial, `dxcConnect()` (`GET /dxc/hello?port=`) puis `dxcWrite()` / `dxcPump()` (paquets de 8 messages au plus, `POST /dxc`, réponses ligne par ligne vers le pilote ; seules de vieilles lectures sont oubliées si la file dépasse 40 ; `CmdRX` jamais perdu). Cœur : `_txWatchdog` sans coupure « sans modulation » (`NO_METERS`), `_checkKeyed` désactivé (`TX_UNCONFIRMED`). Assistant `windows/poste-club/rs-carte-son.ps1` version 7 : routes `/dxc/hello` et `/dxc` (liste blanche de messages, TCP 127.0.0.1, priorité Normale dès que Commander est joint), sécurité `DxcVeille` (CmdTX puis 3 s sans demande de la page → CmdRX), tour de surveillance de la carte son et mise à l'heure maintenant aussi pendant un trafic continu (`TourDeSurveillance` après chaque demande). Test : `e2e-dxc.js` (cœur + pilote + simulateur, serveur réel), `stdxc.py` (page Station dans Chromium + faux assistant).
- **Port CAT partagé (VSPE…)** (0.43.91) : `public/js/station.js` : un port sans identité USB (`isVirt`, Chrome ne donne pas le nom COMx) est vérifié à la réouverture quand plusieurs ports virtuels sont autorisés : `probeVirtual()` ouvre le mémorisé puis les autres, attend `core.radio.connected` (3,5 s ; Icom : adresse CI-V du modèle), et pour un Yaesu compare la réponse à `ID;` avec celle retenue au choix du port (`learnId()`, clé `PORT_KEY + '.idr'`) ; le bon port est remémorisé. `openPort()` renvoie vrai / faux. Configuration VSPE conseillée et pièges (vitesse du port source, USB SEND / USB Keying OFF sur l'IC-7300) dans l'aide, section page Station. La règle « CAT TX inattendu → TX0 » reste : un autre logiciel du port partagé ne peut pas faire émettre le TRX.
- **FT8 : passe rapide à 13,5 s, émission à l'heure** (0.43.90) : `lib/digi-worker.js`, phase `fast` (`W_AT.FT8.fast` = 47 × 3456 échantillons) : décodage neuf de toute la bande, profondeur 2, audio de 13,5 s complété de silence jusqu'à 14,4 s, dans `wsjN[0]` = 3 processus en parallèle (100-1050, 1000-2050, 2000-3000 Hz) si le serveur a au moins 4 cœurs (`N_SPLIT`), sinon 1 ; envoyée comme `phase: 'normal'` (fin de la période, `recalDt`). Mesuré : mêmes messages qu'à 14,4 s (DT jusqu'à +0,6 s), plus vite (moins d'audio). À 14,4 s : passe normale classique sur l'état de la passe anticipée (`st.id`) en `normal2`, après la passe QSO (`qP`) ; sans passe anticipée, rien. SuperFox / processus indisponibles : ancien chemin. Passe QSO : 1) ± 200 Hz autour du correspondant (`rx`, `rx2`) en profondeur 2, 2) sinon profondeur 3 + a8, 3) le reste des fenêtres (autour de notre fréquence) en profondeur 2 ; message `qbusy { slot, on }` au serveur pendant 1) et 2) : `ftxHoldUntil()` retient l'émission (QSO commencé, `ntx` 2 à 5) jusqu'à 1,3 s, `ftxHoldCheck()` à la fin. Ordre d'émission adaptatif : la page Station envoie `keyMs` (ordre reçu → signal lancé) dans `ftx_started` ; `keyLead()` = 2e plus long des 6 derniers + demi-aller-retour de la liaison (`station.clock.rtt`) + 150 ms, entre 400 et 1500 ms ; `p.txWhy { hold, late, key, lead }` publié et montré dans l'infobulle du DT de la ligne TX ; journal `ftx_dt` au-delà de 0,5 s. `seqChanged()` : émission en cours coupée et relancée seulement si le message du 1er QSO change (plus pour un 2e QSO).
- **FT8 : passe QSO en deux temps, DT de notre émission** (0.43.89) : `quickPass()` décode d'abord en profondeur 2 (AP, sans a8) sur les fenêtres ± 200 Hz ; si la réponse du correspondant n'y est pas, 2e décodage en profondeur 3 avec a8 (`hisgrid`) sur ± 200 Hz autour de `rx` (et `rx2`). Mesures (`t/sens.js`, S/B dans 2500 Hz, 20 autres signaux) : correspondant 8/8 à −21 dB, ~ 1/2 à −22 / −23 dB (profondeur 2 : 5/8 à −21, 1 à 2/8 en dessous) ; en temps réel sur bande chargée (55 signaux), réponse à −22 / −23 dB à +0,7 s après la fin de la période (avant : passe « normal2 » à +3,7 s ou passe profonde à +18 s). La passe « normal2 » attend la fin de la passe QSO (`qP`). Profondeur 3 sur toute la bande : 2,8 s (pas retenue pour les passes rapides). DT de l'émission : `txPlay()` (page Station) mesure le retard réel du départ du signal (`tx.lastLate`), `station-core` envoie `ftx_started { id, late }`, le serveur calcule `p.txDt` = attente du décodage + retard, le publie dans l'état `ftx.txDt` et la page FT l'écrit dans la colonne DT de la ligne TX (orange au-delà de 1,5 s en FT8, 0,8 s en FT4 ; journal `ftx_late_start`).
- **Fiche DÉTAILS QSO : tableau des carnets en ligne en haut à droite** (0.43.88) : `#lgQsl` premier enfant de `#lgForm` (position absolue en haut à droite, fond jaune clair de la fiche, couleurs des signes foncées pour ce fond) ; classe `lg-hasq` sur la fiche quand il est affiché : la 1re ligne garde 250 px libres à droite (`.lg-qsl + .lg-row`), ses champs passent à la ligne avant le tableau sur un écran étroit.
- **FT8 : passe normale rapide** (0.43.87) : `lib/digi-worker.js` lance la passe normale FT8 (172 800 échantillons, stade 50, profondeur 2) dans un processus à part, `wsjN[0]` (MAIN) / `wsjN[1]` (SUB), sur un état neuf (`id` 0 : pas de soustraction ni d'affinage des signaux de la passe anticipée, ce qui coûtait 1,9 à 3 s sur une bande chargée) : environ 1 s, mêmes messages au total ; c'est elle qui marque la fin de la période (`phase: 'normal'`, attente de la séquence, `ft-late`). L'état gardé par la passe anticipée (`st.id`) sert à une 2e passe normale sur `wsj` / `wsjB` (`phase: 'normal2'`, envoyée seulement si elle trouve du neuf), en parallèle si le serveur a au moins 2 cœurs (`CORES`), sinon juste après ; la passe profonde attend les deux. Mesure en temps réel (55 signaux, 2 cœurs) : normale à +1,2 s après la fin de la période (avant : +3,1 s), normale 2 à +3,1 s. SuperFox et FT4 : inchangés (un seul processus).
- **Club Log : correspondances et utilisateurs** (0.43.86) : `lib/logsync.js` `clublogMatches()` / `Sync.confirmClublog(by, call, auto)` (bouton « Correspondances » de la fenêtre Club Log, boucle horaire du serveur pour chaque indicatif avec identifiants Club Log). Jeton cl_… : API REST `GET /api/v1/logs/{indicatif}/matches?since=…` (pages `next_cursor`, 200 au plus) ; ancienne méthode : `getmatches.php` (clé API, e-mail, mot de passe d'application, indicatif, `startyear/month/day` = date de la correspondance). Rapprochement : indicatif, bande (numéro Club Log 20 = 20 m, 70 = 70 cm… ou « 20m »), groupe de mode, ± 30 min, TX call ; marque interne `q.clublog_match = 'Y'` + `q.clublog_matchdate` (pas des champs ADIF). Date de la dernière lecture : `setLastConfirm(d, call, 'clublog')` (veille, recouvrement d'un jour). Les noms des champs de la réponse REST sont écrits une fois dans le journal (« Club Log, correspondances (API REST) : champs … ») pour vérifier la lecture. `lib/qslusers.js` : liste des utilisateurs Club Log = fichier public `https://cdn.clublog.org/clublog-users.json.zip` (zip d'un JSON `{ INDICATIF: { lastupload, … } }`, lu sans module externe), sinon `GET /api/v1/reference/clublog-users` avec le jeton du club, sinon `globallogcheck.php` (clé classique) ; gardée dans `refdata/clublog-users.json.zip`, relue tous les 3 jours ; utilisateur actif = envoi dans les 365 jours (`clublogUser`), sinon `noclublog` dans `qsoForClient` (✗ colonne CL). Fiche DÉTAILS QSO : `drawQsl(q)` (petit tableau, même `upInfo()` que les cellules du carnet), mis à jour avec la liste. Listes FT (activité de bande, fréquence RX) : toujours en bas, sauf 8 s après que l'opérateur les a remontées (`stickToBottom`, `holdHook`). « 2 à la fois » avec une page Station d'avant la 0.43.85 : avis `multiWarn()` (page Station à recharger), journal `ft_multi_old_station`.
- **FT8 / FT4 : deux QSO en même temps** (0.43.85, case « 2 à la fois ») : `seq.b` = 2e QSO (dx, ntx, progress, reports, essais, `rxf`) ; `multiOn()` : case cochée, FT8 / FT4, appel CQ, pas HOUND, page Station avec `ftxmulti`. `multiFill()` prend le meilleur de la file (appel de moins de 2 périodes, bonne parité, pas déjà contacté) dès qu'un QSO est en cours ; `qReact()` (réactions de WSJT-X) sert aux deux QSO ; `multiDone()` (RR73 / 73 envoyé, 73 reçu) : fiche du carnet (`seqLogPrompt`, fréquence du 2e signal), puis place reprise ; `multiPromote()` (dans `seqNextCaller`) : quand le 1er QSO finit ou est abandonné, le 2e devient le 1er. Émission : `ftxRequest(... extra: [{ text, f0 }])` → `ftxprep` avec `extra` → page Station : les deux messages codés et additionnés à 0,5 chacun (`txPrepare`), `texts` renvoyés ; pas de changement de fréquence pendant une émission à deux signaux. Écart : `MULTI_DF` (FT8 60 Hz, FT4 100 Hz ; en dessous si la fréquence dépasse 2950 Hz). Message double 0.1 coupé quand les deux signaux sont possibles. Passe QSO : fenêtres aussi autour du 2e correspondant (`rx2`, `tx2`). Page FT : une ligne TX par signal, « 2e QSO » dans la ligne d'état, fiches de fin de QSO à la suite (`qsoQueue`). Caps de la page Station gardées jusqu'à 40 (au lieu de 20). Colonnes pays / km / azimut de la liste FT en blanc.
- **Carnet : ★ jaune, ✗ rouge « pas utilisateur », ⚠ orange « refusé »** (0.43.84) : `lib/qslusers.js` télécharge chaque jour (gardées dans `refdata/`) la liste des utilisateurs LoTW de l'ARRL (`lotw-user-activity.csv` : indicatif, date du dernier envoi ; actif = envoi dans les 365 jours) et la liste des membres eQSL AG (`AGMemberList.txt`). `qsoForClient` ajoute `nolotw` (date du dernier envoi, 0 si absent) / `noeqsl` aux QSO pas encore confirmés ; filtre de colonne « pas utilisateur ». Statistiques (C) : inchangées, LoTW ou carte QSL papier seulement (jamais eQSL).
- **FT8 : RR73 renvoyé, réponse double sur 2 min** (0.43.84) : `seq.lastDone` (dernier QSO fini par notre RR73) : son R-report (ou report) qui revient dans les 2 périodes, pendant le CQ, relance RR73 (`seq.resend` : pas de seconde fiche), 2 fois au plus. `seqDualPick` : appel du suivant pris jusqu'à 4 périodes (au lieu de 2).
- **FT8 : réponses à temps sur une bande chargée** (0.43.83) : d'après `logs/ft-late.jsonl`, la passe normale arrivait 2 à 3 s après la fin de la période pendant les QSO (décodeur 2 à 3 s, liaison 0,15 à 0,6 s, serveur ni bloqué ni chargé). Cause mesurée : le décodage « a8 » de WSJT-X (`ft8_a8d`, liste des messages attendus du correspondant, lancé quand `hiscall` et `hisgrid` sont connus) coûte 1,5 s par passe sur une bande chargée. `lib/digi-worker.js` : `hisgrid` n'est plus donné aux passes anticipée et normale (a8 seulement dans la passe profonde ; l'AP sur l'indicatif, a3, reste) ; **passe QSO** (`quickPass`, processus `wsjQ`) : dès 13,536 s d'audio (stade 47, complété de silence), profondeur 2, fenêtres de ± 200 Hz autour de `rx` (correspondant) et `tx` (nous), ignorée si la passe anticipée a déjà la réponse ; résultats `phase: 'quick'` (traités comme anticipés). Passe profonde en pause (`Wsjtx.pause()` / `resume()`, SIGSTOP / SIGCONT ; pas sous Windows) pendant les passes rapides ; le délai de garde de 40 s ne compte pas les pauses. `lib/wsjtx.js` : options `lo` / `hi` (plage de recherche).
- **Écoute coupée pendant une émission numérique** (0.43.83) : `digiMute()` dans `sendListen` : PTT numérique actif et audio capté après le départ du signal (`ptt.digi.at`, moins `digi.latency`).
- **eQSL reçues** (0.43.83) : `eqslConfirm()` / `Sync.confirmEqsl()` (`lib/logsync.js`) : `DownloadInBox.cfm` (UserName, Password, QTHNickname, `RcvdSince` = dernière lecture), page avec le lien du fichier `.adi`, lu puis rapproché du carnet (indicatif, bande, mode, 30 min, `station_callsign`) : `eqsl_qsl_rcvd = 'Y'`, `eqsl_qslrdate`. Bouton « eQSL reçues » (fenêtre eQSL, action `confirm`) ; lecture automatique avec celle de LoTW (toutes les heures, `eqsl.autoConfirm: false` pour la couper), date gardée par indicatif (`eqsl.accounts[CALL].lastConfirm`). Colonne eQSL : ★ ; filtre de colonne « confirmé ».
- **Décompte de la main** (0.43.82) : `ctl_timer` porte `why` (`tx` émission réelle, `ft` séquence FT automatique armée — `seq.on` ou `ftxPend` —, `cw` envoi CW) ; le bandeau affiche « ⏱ en émission », « ⏱ TX auto FT » ou « ⏱ CW en cours » (avant : « en émission » aussi en réception, séquence FT armée).
- **LoTW : guide à voyants et QSO envoyés par un autre moyen** (0.43.81) : fenêtre Synchronisation LoTW, cadre `.lg-guide` (`guideDraw()` dans `public/js/logbook.js`) : 1. TQSL (agent connecté, `tqsl`) · 2. lieu de station de l'indicatif (`locations[].call`) · 3. Agent connecté qui sert cet indicatif (`calls`) · 4. identifiant + mot de passe du site LoTW (`log_acct` : `fields.login`, `has.webPassword`) ; ✓ / ✗ / ? (rien à vérifier sans agent connecté). Bouton « Je préfère envoyer moi-même avec TQSL » : met en évidence la procédure manuelle (`.lg-alt`). La ligne d'état du cadre Agent dit aussi quand l'agent n'a pas de lieu de station pour l'indicatif. `lib/logsync.js` `lotwReceived()` : après chaque lecture des confirmations (horaire et bouton), `lotwreport.adi` avec `qso_qsl=no`, `qso_qsorxsince` = dernière lecture (60 jours au plus) ; les QSO du carnet pas encore notés envoyés le deviennent : `up.lotw = { ok: true, ext: true, msg: 'dans LoTW … envoyé par un autre moyen' }` (TQSL à la main, QRZ.com, Swisslog…). Journal `lotw_confirm_auto` : champ `received`.
- **Heure du PC du club : saut direct, comme NetTime** (0.43.80) : assistant carte son **version 6** (`windows/poste-club/rs-carte-son.ps1`, zip refait par `build-zip.sh`) : écart mesuré par `w32tm /stripchart` (médiane de 5), puis `Set-Date -Adjust` dès 20 ms (garde-fou : écart plus grand après le saut → correction dans l'autre sens), puis `w32tm /resync`. Contrôle toutes les 15 min (avant : toutes les heures, et `w32tm /resync` seul, que le service Windows Time applique par rattrapage lent). Page Station : saut de l'horloge de Windows détecté chaque seconde (`Date.now() − performance.now()`, plus de 25 ms) → écart avec le VPS corrigé du même saut tout de suite, puis remesuré (moins d'une minute ; au-delà : sortie de veille, nouvelle mesure seulement). À faire une fois sur le PC du club : retélécharger l'assistant (page Station), `installer-carte-son.cmd`, puis désinstaller NetTime.
- **Envois automatiques : ⏳, ✗ rouge et nouvel essai** (0.43.79) : `Sync.auto()` note tout de suite `up[s] = { wait: true }` (⏳ dans le carnet), remplacé par le résultat ; envois arrêtés après un refus d'accès : ✗ avec la raison (avant : rien, donc « · »). Échec passager (HTTP 0 ou ≥ 500, liaison coupée) : `retry: true` et `n` essais. `Sync.retry()` (server.js : 2 min après le démarrage puis toutes les 10 min) renvoie, pour eQSL / Club Log / QRZ, les QSO de ce poste créés depuis 3 jours (et plus de 3 min) d'un indicatif en envoi automatique et pas arrêté : jamais présentés, en attente depuis plus de 3 min sans envoi en cours (`busy` / `waiting`), ou en échec passager moins de 5 fois ; 100 par service et par passage. LoTW : retour de l'Agent (filtre élargi aux QSO `wait`). `request()` répond toujours (erreur ou coupure de la réponse, garde-fou de 2 × le délai) : une liaison bloquée ne retient plus la file d'un service. Filtre de colonne : valeur « en attente ».
- **Mémoires vocales : cadre par bouton** (0.43.78) : retour à la grille unique `#ssVk` (12 colonnes, 6 en contest) ; les `div.ssb-vrow` de la 0.43.77 sont retirées. Chaque bouton porte `vr1` (T1 … T12, bord 2 px #e0362b) ou `vr2` (T13 … T24, bord 2 px #2f7ff0), même couleur pour les mémoires vides (opacité 0,75). Touches en vert (`.vk-k`) gardées.
- **Mémoires vocales : un cadre par ligne** (0.43.77) : `drawVk` place les boutons dans deux `div.ssb-vrow` (`r1` = T1 … T12, cadre rouge ; `r2` = T13 … T24, cadre bleu), chacune une grille de 12 colonnes (6 sous 1000 px de conteneur ou 1100 px d’écran) ; `#ssVk` devient une colonne flex. Les cadres colorés par bouton (`vr1` / `vr2`) sont retirés. Touches en vert : `<b class="vk-k">` dans la petite ligne du bouton et dans le titre « Mémoires vocales ».
- **Mémoires vocales en 2 lignes de 12** (0.43.76) : `#ssVk` en grille de 12 colonnes (`grid-auto-flow: row`) ; boutons sur deux niveaux (petite ligne : touche + durée, puis le texte). Classes `vr1` (T1 … T12, cadre rouge #e0362b) et `vr2` (T13 … T24, cadre bleu #2f7ff0), plus sombres si `empty`. `.ssb-vk` est un conteneur (`container-type: inline-size`) : moins de 1000 px de large (mode contest) → 6 colonnes.
- **Page TRX SSB et FreeDV** (0.43.74 – 0.43.75) : ligne de titre « Log du QSO » retirée ; à sa place (sans contest), le cadre **Mémoires vocales** : ligne du titre, puis les 4 colonnes serrées à gauche (250 px au plus chacune), texte des boutons à gauche.
- **Autres indicatifs personnels** (0.43.73) : `users.json` → `calls` (4 au plus, réglé par `adduser.js --indicatifs`). `extraCalls()` / `ownCalls()` (server.js) : proposés dans la liste TX call **de ce membre seulement** (`hello.myCalls`, dashboard et barre FT), acceptés par `txcall`, ses logs en ligne en libre-service (`ownLogCall`, `logCalls`), l’import ADIF, son Agent LoTW (signature) et le relais vers le logbook de son PC (Swisslog). Mémoires vocales de la page TRX SSB : ligne du titre en haut, les 4 colonnes en dessous.
- **24 mémoires vocales** (0.43.72) : `VM_N = 24` (server.js et ssbpage.js) ; `voicemem/<INDICATIF>.json` garde 24 entrées, fichiers `-T1.ul` … `-T24.ul`. Page TRX SSB : `#ssVk` en grille 4 × 6 remplie par colonne (`grid-auto-flow: column`), F1 … F12 → T1 … T12, Ctrl+F1 … Ctrl+F12 → T13 … T24 ; Config. Macros (listes de 8 complétées jusqu’à 24) et « Ma voix » à 24 lignes. Face avant : T1 … T8 inchangé.
- **Mémoires vocales : même voix partout** (0.43.71) : page TRX SSB, voix de chaque mémoire (`S.tts[n].voice`) montrée dans « Config. Macros » et sur F1 … F8, en orange / ⚠ si elle diffère de la voix choisie ; bouton **Tout cocher**. `voicemem/<INDICATIF>-tts.json` garde `_v` (dernière voix naturelle) : `ttsRefresh` (TX call changé) refait une mémoire espeak avec cette voix.
- **Phonie à distance hachée / robotique** (0.43.70) : `station.js` lit les trames 0x05 dans un AudioWorklet `rs-voice` (file 12 kHz, rééchantillonnage continu vers la carte son, file d’attente 0,15 s qui grandit de 0,1 s à chaque trou, 0,6 s au plus ; plus de 0,9 s d’avance au-delà : le plus ancien est jeté ; reprise en fondu). Ancienne lecture trame par trame si l’AudioWorklet manque. Capacité `vbuf` annoncée par la page Station : le serveur envoie alors les mémoires vocales avec 25 trames (0,5 s) d’avance au lieu de 8. À la fin d’une émission, la page Station envoie `voice_stats` (trames, trous, rattrapages, file atteinte) : journal `voice_stats`, et message à l’opérateur s’il y a eu des trous. `voiceIn` ignore le micro pendant une mémoire vocale (`ptt.vm`). **Page Station à recharger.**
- **Décodages en retard** (0.43.69) : passe normale FT8 / FT4 arrivée plus de 2 s après la fin de la période → `ftLateNote()` (server.js) note l’heure, le retard, le temps du décodeur, le plus long blocage du serveur et trou audio des 20 s précédentes (`flow`), `os.loadavg()` et le nombre de cœurs, les autres décodeurs en marche (SSTV + DRM, FreeDV, autres modes) et l’émission en cours ; ligne dans le journal du service (`journalctl -u remote-station`, « Décodage FT8 en retard : … »), fichier `logs/ft-late.jsonl` (200 lignes au plus, hors dépôt), 10 derniers dans `state.digi.late`, affichés dans l’onglet Synchro avec la cause probable.
- **GUET** (0.43.68) : page FT, champ `#dgGuet` (indicatifs complets, stockage `guet`) et bouton `#dgGuetOn` (jamais allumé au chargement). `guetCheck()` à chaque période décodée (`ftx`) : station guettée libre (CQ, ou 73 / RR73 / RRR qui ne nous est pas adressé), pas déjà contactée, aucun QSO ni émission en cours → `pickFromDecode()` avec `{ maxRep: 3, autoCq: false, cqAlways: false, call1st: false }` (côté serveur : abandon après 3 envois sans réponse, puis arrêt). Éteint par ■ Arrêter, Échap ou la main relâchée. Rien de nouveau côté serveur.
- **Taille de la version** (0.43.67) : `fdvd` sans les poids de RADE V2, inutilisés (`native/freedv/rade_v2_stub.c`) : 12,7 Mo au lieu de 24,6 (Linux), 11,9 au lieu de 23,9 (Windows). Les programmes Windows (`lib/bin/*.exe`) ne sont plus dans l’archive `.tar.gz` (serveurs Linux) : l’installateur Windows les prend directement dans le dépôt. Les poids de RADE V1 et du vocodeur FARGAN (≈ 10 Mo) restent nécessaires.
- **FreeDV : place et liste** (0.43.66) : bouton / onglet **FreeDV** juste à droite de **SSTV** (ligne MODES du dashboard, `TABS` de `digi.js`, et de la face avant, `DIGI_MODES` de `face.js`) ; « Stations entendues » sur toute la hauteur du cadre FREEDV (`.fdv-hin` en position absolue, défilement dans la liste).
- **Page FreeDV : VFO au-dessus du cadre FREEDV** (0.43.65) : dans `fdv.html`, la section `#fdvBox` suit `#cwpVfo` (même ordre que les autres pages des modes : PTT, VFO, cadre du mode). Indicatif du correspondant affiché dans l’en-tête du cadre pendant 2 minutes.
- **FreeDV** (0.43.64) : page `fdv.html` (= page SSB avec la classe `fdv-body` : `ssbpage.js` cache contests et mémoires vocales, carnet en mode FREEDV, `fdv_list`, export `fdvOnly`), onglet / bouton **FreeDV** (ligne MODES, `fdvModeAuto` : USB). `lib/bin/fdvd` (`native/freedv/build.sh`, voir TIERS.md) : `fdvd rx` décode RADE V1, 700D, 700E et 1600 en même temps (BF 8 kHz → voix 16 kHz, état JSON sur stderr) ; `fdvd tx MODE INDICATIF` (voix 16 kHz → signal 8 kHz). `lib/freedv.js` : rééchantillonnage 12 ↔ 8 / 16 kHz ; serveur : `conn.fdv` (message `fdv`, renouvelé toutes les 10 s, oublié après 45 s), décodeur lancé tant qu'une page FreeDV est ouverte, voix décodée envoyée à la place de la BF à ceux qui ont choisi « Voix décodée » ; au PTT avec `fdv: true` (phonie à distance, TRX en USB), la voix de l'opérateur passe dans `FdvTx` et le signal part vers la page Station en trames 0x05 ; au relâchement, `fdvTxRelease` laisse sortir la fin du signal avant `stopPtt`. Sous Windows : `lib/bin/fdvd.exe` (installateur à refaire). Opus a besoin du fichier de poids `opus_data-4ed9445b….tar.gz` dans ses sources pour la compilation.
- **SSTV numérique sous Windows** (0.43.63) : `lib/bin/drmd.exe`, `drmgen.exe`, `drmrs.exe` compilés avec MinGW-w64 (xPack 14.2.0-1) par `TARGET=win MINGW=… QSSTV=… native/drm/build.sh` ; entrée et sortie standard en binaire (`shim/binio.h`, sinon Windows change les octets 0x0A et 0x1A). `lib/drm-rx.js` prend les `.exe` sous Windows ; `/api/info` renvoie `drm: { rx, tx }` et l'onglet SSTV grise le bouton **Numérique** (émission et réception) quand les programmes manquent. Aide et help : nouvelle section 19 « Installer Remote Station (Windows ou Linux) » (versions de Linux, étapes, mises à jour) ; guide : « Quel système choisir » en tête de la section 17.
- **SSTV : boutons Analogique / Numérique** (0.43.62) : émission — `#ssFamA` / `#ssFamN` remplissent `#ssTxMode` avec la seule famille choisie (`SS_TX_MODES` ou `DRM_PRESETS`), dernier mode de chaque famille gardé (`sstvtxa`, `sstvtxn` ; `sstvtx` reste le mode en cours) ; réception — `#ssRxA` / `#ssRxN` (stockage `ssrxf`) n'agissent que sur l'affichage (bouton Synchro SSTV, ligne `#ssDrm`, filtre de la galerie) : les deux décodeurs (analogique et `drmd`) tournent toujours ensemble, rien ne change côté serveur. Aide et help : tableau des modes analogiques (durée, définition, usage) et des modes DRM (A / B / E, QAM, entrelacement, Reed-Solomon).
- **SSTV numérique (DRM), étape 2 : dans l’interface** (0.43.61) : le worker des modes numériques lance `lib/bin/drmd` dès que quelqu’un regarde l’onglet SSTV (`lib/drm-rx.js`, en même temps que le décodeur analogique) ; état `drm_st` (voyants, mode, SNR, constellation), avancement `drm_prog`, fichiers reçus rangés dans la galerie SSTV (`sstvStore.addFile`, fichiers `AAAAMMJJ-HHMMSS-DRM-nom` dans le dossier des images SSTV, affichés par le navigateur). Émission : modes DRM dans la liste des modes SSTV, image JPEG (150 Ko au plus) codée par `lib/bin/drmgen` (+ `drmrs` pour RS1–RS4), durée limitée comme la SSTV (`sstvMaxSeconds`). Mode A en 64-QAM : protection haute imposée.
- **Synchro SSTV** (0.43.60) : menu sur la ligne de la bande — départ forcé sans VIS (`sstv_ctl` op `force`), correction automatique de pente (op `auto`, état commun `sstvAuto`), dernière image redessinée avec une pente (ppm) et un décalage (ms) choisis (op `redo`, le décodeur garde la dernière image ; image ré-enregistrée). Réservé à celui qui a la main ou aux administrateurs.
- **SSTV : textes verticaux** (0.43.59) : champs « Texte à gauche / à droite (vertical) » ; titre « Émission SSTV ».
- **HamDRM, étape 1 : le modem** (0.43.58) : programmes `lib/bin/drmgen` (émetteur), `lib/bin/drmd` (récepteur) et `lib/bin/drmrs` (Reed-Solomon .rs1–.rs4, compatible EasyPal), compilés depuis QSSTV (`native/drm/build.sh`, voir TIERS.md), et `lib/hamdrm.js` (reconstitution des fichiers MOT). Essais en boucle réussis (fichier identique) en modes A, B, E, QAM 4 / 16 / 64, entrelacement court ou long, avec bruit, décalage de fréquence et d’horloge ; Reed-Solomon RS2 : fichier rattrapé avec 20 % de paquets perdus. Pas encore dans l’interface : l’onglet SSTV recevra le choix Analogique / DRM à l’étape suivante. Limite connue : mode A en 64-QAM avec protection normale (le dernier segment n’arrive pas) — à éviter.
- **SSTV : PNG et JPG côte à côte** (0.43.57) : les deux boutons restent ensemble à droite du titre de la réception, et le titre « Réception SSTV » ne se coupe plus.
- **SSTV : 10 images prêtes** (0.43.56) : 10 emplacements « Prêtes à émettre » au lieu de 5 (ceux déjà remplis sont gardés).
- **SSTV : 📁 sur les images prêtes** (0.43.55) : chaque emplacement « Prêtes à émettre » a un bouton 📁 qui ouvre le choix d’une image du PC et la range directement dans cet emplacement (textes de l’emplacement gardés).
- **SSTV : image en grand** (0.43.54) : clic sur l’image reçue ou l’image à émettre → affichée au centre de l’écran sur 800 px de large (clic ou Échap pour fermer).
- **SSTV : enregistrer en JPG** (0.43.53) : à côté de PNG, un bouton JPG enregistre l’image reçue affichée en JPEG (qualité 92 %, fichier plus léger).
- **SSTV : réception plus étroite** (0.43.52) : par défaut, la fenêtre Réception SSTV prend environ 38 % de la largeur et Émission le reste (séparateur réglable de 20 à 75 %, double-clic = largeurs d’origine).
- **SPLIT et réglages sans aller-retour** (0.43.51) : comme la fréquence (0.43.32), un réglage du TRX demandé (SPLIT, ATT, NB, AGC…) est gardé 2,5 s au plus contre une lecture du TRX encore à l’ancienne valeur ; plus d’aller-retour SPLIT ON → OFF → ON à l’écran.
- **SSTV : 5 images prêtes à émettre** (0.43.50) : ligne « Prêtes à émettre » de 5 emplacements (fond + textes + taille + couleur propres à chacun), gardés dans le navigateur (`rs.dg.sstvslots`) ; les images du PC y sont repérées par un identifiant stable.
- **SSTV et JTTY : une ligne de gagnée** (0.43.49) : la ligne « BF reçue… » ne s’affiche plus que pour un problème (station hors ligne, pas de BF, mauvais mode) ; Gain, Zéro, Plat, Couleurs et Vitesse passent sur la ligne de la bande (SSTV : à droite de « synchro 1200 Hz » et de la barre de réception ; JTTY : à droite de la note du mode).
- **WSPR : liste pleine hauteur / réduite** (0.43.48) : « Qui m’a entendu ? » fermé, la liste des stations entendues remplit la fenêtre jusqu’en bas (fenêtre séparée) ; ouvert, elle prend la hauteur de la poignée (170 px au départ) et la poignée n’apparaît qu’à ce moment.
- **WSPR : Fermer et hauteur de la liste** (0.43.47) : « Fermer » du cadre « Qui m’a entendu ? » ne le cachait pas (la règle `display: flex` du cadre l’emportait sur l’attribut `hidden`) : corrigé. La liste « Stations WSPR entendues » a une poignée de hauteur (valeur gardée dans le navigateur, double-clic = d’origine).
- **WSPR : réglages de la cascade remontés** (0.43.46) : Gain, Zéro, Plat, Couleurs et Vitesse passent sur la ligne de la bande WSPR, à droite de « Qui m’a entendu ? » ; ils reviennent au-dessus de la cascade (ou sur la ligne de la bande en FT) sur les autres onglets.
- **WSPR : décompte à côté de la bande** (0.43.45) : « Prochaine période dans … » et « Qui m’a entendu ? » sont juste à droite de « Bande WSPR : 1400 – 1600 Hz audio » (au lieu du bord droit).
- **WSPR : ligne « BF reçue… » retirée** (0.43.44) : sous la bande WSPR, la ligne d’état ne s’affiche plus que pour un problème (station hors ligne, page Station qui n’envoie pas la BF).
- **Taille d’affichage sur les pages des modes** (0.43.43) : `zoom.js` est chargé aussi par les pages CW, SSB, numériques, le carnet en grand et la page Propagation ; elles prennent le même réglage que le dashboard (localStorage `rs_zoom`) et le suivent en direct (événement `storage`). Hauteurs en vh divisées par le zoom ; recopie des écrans VFO et largeurs des colonnes du log SSB corrigées pour le zoom.
- **JTTY et SSTV : les deux VFO** (0.43.42) : dans la fenêtre des modes numériques, le bloc des deux VFO (écrans du dashboard, SPLIT, A ⇄ B, A → B) se place aussi en haut des onglets JTTY et SSTV, comme pour RTTY et WSPR.
- **SFI à 0 ignoré** (0.43.41) : hamqsl renvoie parfois un flux solaire à 0. Une valeur sous 50 (impossible : le SFI ne descend pas sous ~60) est ignorée ; on garde la dernière valeur correcte, sinon le flux 10,7 cm de NOAA (`products/summary/10cm-flux.json`, relu toutes les 5 min). Les 0 déjà notés dans l’historique sont retirés.
- **Boutons de la main harmonisés** (0.43.40) : sur toutes les pages des modes (CW, SSB, numériques), PRENDRE / LIBÉRER LA MAIN, DÉCONNEXION et SUIVRE L’OPÉRATEUR ont la même taille (28 px de haut, capitales 11,5 px, coins arrondis).
- **DÉCONNEXION sur les pages des modes** (0.43.39) : `ctlchip.js` ajoute un bouton DÉCONNEXION à droite du bouton de la main (pages CW, SSB, numériques). Il libère la main, déclenche la déconnexion du dashboard qui a ouvert la page (en remontant les fenêtres) puis ferme la page ; sans dashboard trouvé, il envoie la déconnexion au serveur et demande de fermer la page.
- **Stations spotées : retour à l’ancienne disposition** (0.43.38) : le changement de la 0.43.37 (boutons à droite du titre) est retiré ; les boutons sont de nouveau sous « Stations spotées sur … ».
- **Page CW : les deux VFO toujours affichés** (0.43.36) : comme la page des modes FT, la page CW recopie les écrans VFO A et VFO B du dashboard (et, sans dashboard, garde les deux colonnes VFO A / VFO B) ; l’opérateur active SPLIT ou non. DUAL RX et l’écoute stéréo y sont aussi proposés, comme sur la page SSB.
- **Carte à la place du sous-titre** (0.43.35) : sur les pages des modes et le carnet en grand, le sous-titre « … · … » est retiré et la carte du bandeau se place juste après le titre, avant les tuiles de propagation (poussées à droite).
- **Carte du bandeau sur les pages des modes** (0.43.34) : `clocks.js` affiche maintenant la carte complète du bandeau du dashboard (logo, nom, lieu · version, trois horloges, fond bleu nuit) à droite du titre des pages CW, SSB, numériques, du carnet en grand et de la page Propagation ; nom masqué sous 1800 px de large, logo sous 1400 px.
- **WSPR : une ligne de gagnée** (0.43.33) : le bouton « Qui m’a entendu ? » est sur la ligne de la bande WSPR, à droite du décompte « Prochaine période dans… ».
- **Accord à la souris sans aller-retour** (0.43.32) : après un changement de fréquence (molette, glisser, saisie), une lecture du TRX encore à l’ancienne fréquence (polling parti avant la commande) faisait revenir l’affichage un instant à l’ancienne fréquence. Le serveur garde maintenant la fréquence demandée 2,5 s au plus tant que le TRX ne l’a pas confirmée, et le dashboard comme les faces avant l’affichent jusqu’à la confirmation du TRX (4 s au plus ; au-delà, c’est la fréquence lue sur le TRX qui s’affiche, par ex. s’il a refusé la commande).
- **Bouton SPLIT** (0.43.31) : pages SSB et CW, même format que A ⇄ B et A → B (cadre blanc fin, même taille) ; SPLIT activé = fond jaune.
- **Écrans VFO des pages SSB et CW** (0.43.30) : depuis la 0.43.15 (VFO A et VFO B détachables séparément), les pages SSB et CW ne retrouvaient plus la ligne des VFO du dashboard et montraient un petit cadre « VFO A » de secours à droite d’une grande zone vide. Elles recopient de nouveau les deux écrans VFO du dashboard (S-mètre, filtre, cadran, RIT / XIT, SPLIT), y compris quand un VFO est détaché dans une fenêtre à part.
- **Bande du titre jusqu’au bord** (0.43.29) : sur les pages des modes (CW, SSB, numériques) et le carnet en grand, la bande bleue du titre s’arrêtait 28 px avant le bord droit (coin sombre à droite des horloges) ; elle va maintenant d’un bord à l’autre.
- **Version à droite du lieu** (0.43.28) : dans le bandeau, la version est maintenant à droite de « LIÈGE, BELGIUM » (toujours cliquable par les administrateurs).
- **Bandeau en bleu nuit** (0.43.27) : le cadre du bandeau du haut a le fond bleu nuit des en-têtes des pages des modes, logo éclairci, pour qu’il ressorte.
- **Horloges sur toutes les pages** (0.43.26) : `public/js/clocks.js` ajoute les trois cadres (UTC, heure locale Europe/Brussels, date UTC) à droite du titre des pages CW, SSB, numériques, du carnet en grand et de la page Propagation (styles inclus dans le script).
- **Nouveau bandeau du haut** (0.43.25) : un seul logo, le nom de la station avec le lieu en dessous (tiré de `clubName` : « Mon radio-club - Liège, Belgium » → nom avant le tiret, lieu après), puis trois cadres : heure UTC, heure locale de la station (fuseau Europe/Brussels, intitulé = ville du lieu) et date UTC avec le jour. Les indicatifs (`stationCall`) ne sont plus dans le bandeau, seulement dans le titre de l’onglet. La version reste cliquable (administrateurs), en petit en bas à droite du cadre.
- **GLOBAL LOGBOOK** (0.43.24) : sans filtre (Filtre log sur « Tous »), le bandeau du carnet en grand affiche « GLOBAL LOGBOOK » au lieu de l’indicatif en service, pour ne pas faire croire que la liste ne contient que ses QSO.
- **Carnet en grand filtré** (0.43.23) : la fenêtre du carnet en grand reprend les filtres du carnet d’où elle est ouverte (Filtre log, filtres de colonnes) au lieu de montrer tous les QSO.
- **Filtre log lisible** (0.43.22) : quand un indicatif est choisi dans « Filtre log », il s’affiche en jaune sur fond sombre dans le cadre jaune (il était en blanc sur jaune, illisible).
- **Décompte à gauche des connectés** (0.43.21) : le décompte « ⏱ » de la main est maintenant à gauche du bouton 👥 (nombre de connectés) dans le bandeau du haut. Aide et help complétés (format uniforme des boutons, « Filtre log », ligne « QRZ » du pas à pas).
- **Synchronisation QRZ** (0.43.20) : menu, titre de fenêtre et bouton « Synchronisation QRZ » (sans « Logbook »).
- **« Filtre log » et MODES** (0.43.19) : la liste « TX call » de la barre du carnet (filtre des QSO affichés et de « Vue affichée ») s'appelle « Filtre log », pour ne plus la confondre avec TX CALL de la ligne des onglets (indicatif d'émission) ; onglet MODES encadré de jaune comme DÉTAILS QSO.
- **Spectre BF du VFO : agrandi en un clic** (0.43.18) : le petit spectre est redessiné plusieurs fois par seconde, ce qui perdait le « click » (deux clics nécessaires) ; il s'agrandit maintenant dès l'appui (`pointerdown`).
- **Bandeau du haut au même format** (0.43.17) : 👥, PRENDRE LA MAIN, DÉCONNEXION, DX CLUSTER, STATS, AUTO 100 %, FENÊTRE, INSTALLER, HELP en 32 px, arrondi 8 px, 11 px gras en capitales (PRENDRE LA MAIN et DÉCONNEXION réduits à cette taille).
- **Onglets des modes au même format** (0.43.16) : MODES, FT8 · FT4 · FT2, SSB, RTTY, WSPR, JT65, JTTY, CW, SSTV en 32 px, arrondi 8 px, 11 px gras en capitales, comme LOGBOOKS / LOG QSO / SYNCHRO / TX CALL.
- **Barre du carnet alignée** (0.43.15) : DÉTAILS QSO, recherche, TX CALL, SYNCHRONISATION ▾ et IMPORT/EXPORT ▾ au même format que la ligne des onglets (32 px, arrondi 8 px, 11 px gras en capitales).
- **F12 = enregistrer le QSO** (0.43.14) : écouteur `keydown` (capture) de `logbook.js` : fenêtre ouverte avec `[data-a=save]` / `[data-a=log]` (Enregistrer le QSO, QSO terminé), sinon `#lgForm` visible avec un indicatif ; plus un écouteur sur chaque fenêtre de `digi.js` (page TRX CW, sans logbook.js). Un seul enregistrement par appui (stopPropagation).
- **Ligne des onglets alignée** (0.43.13) : LOGBOOKS, LOG QSO, SYNCHRO, TX CALL et SUIVRE L'OPÉRATEUR au même format (32 px de haut, arrondi 8 px, texte 11 px gras en capitales), centrés sur la ligne.
- **Fenêtre « Enregistrer le QSO »** (0.43.12, FT / RTTY / CW / SSTV…) : fond jaune clair comme la fiche QSO du carnet, intitulés foncés, cases blanches ; titre « TX call — ENREGISTRER LE QSO » en blanc gras sur bandeau bleu nuit (`.qso-log`, `h3.ql-title`).
- **Bandeau de propagation centré** (0.43.11) : tuiles centrées dans le cadre bleu (même marge à gauche et à droite), dashboard et pages des modes.
- **VFO A et VFO B détachables séparément** (0.43.10) : `data-panel` passe de la ligne des VFO (`vfo`) à chaque écran (`vfoa`, `vfob`) ; une ancienne disposition « vfo » mémorisée est ignorée.
- **Bandeau du dashboard en bleu nuit, ionosonde la plus proche, NOAA estimées** (0.43.9) : bandeau de propagation du dashboard sur le même dégradé bleu nuit que l'en-tête des pages des modes ; MUF de l'ionosonde la plus proche du locator `stationGrid` avec une mesure de moins de 2 h (Dourbes en premier quand elle est à jour, 2 000 km au plus ; sinon la plus récente des ionosondes préférées, moins de 6 h ; distance au survol) — Dourbes n'est pas toujours à jour sur KC2G ; échelles NOAA estimées d'après rayons X / protons / Kp quand celles du SWPC manquent (signalé au survol) ; filtre TX call du carnet (« Tous ») en blanc gras.
- **Titre des pages des modes** (0.43.8) : « ON4ABC - FT8/FT4/FT2 », « OR4ABC - RTTY », « ON6DP - SSB », « ON4ABC - CW »… (tiret à la place de « TRX ») ; `HEADS` dans `public/js/digi.js`, `ssb.html` / `cw.html`.
- **FT : cases à droite de SYNCHRO** (0.43.7) : « 2 à la fois » et « Spot cluster » déplacées dans la barre du VFO-A, après SYNCHRO (fenêtre TRX DIGI).
- **Bandeau du titre en bleu nuit** (0.43.6) : `.cwp-head h1` en dégradé bleu nuit (#1b3a66 → #102748) au lieu du noir dans TRX DIGI, TRX SSB et TRX CW ; tuiles de propagation plus sombres, bord bleu.
- **Titre des pages des modes** (0.43.5) : bandeau de propagation déplacé dans la ligne du titre (`.cwp-head h1`, à droite ; `SPW.attach` le place dès que le titre existe), titre en 26 px ; hauteur d'en-tête de TRX DIGI `--dg-hd` 74 px.
- **Ligne « Émission FT »** (0.43.4) : chez les administrateurs, sortie active → texte réduit à « Émission FT » (détail au survol) + Niveau − / + et ALC max ; avertissements (pause, pas de sortie) inchangés.
- **Bandeau de propagation partout, soleil, TX CALL encadré** (0.43.3) : tuile « Soleil UTC » (lever / coucher calculés dans le navigateur au locator `stationGrid`, envoyé dans le message `prop` ; ligne grise ± 30 min, crépuscule civil au survol) ; bandeau en haut de TRX DIGI, TRX SSB et TRX CW (`SPW.attach` : messages du dashboard par `RSHOST.tap`, dernier message `window.RSPROP`) ; TX CALL dans un encadré jaune arrondi sur toutes les pages.
- **Facteur M(3000)F2** (0.43.2) : `rt.mf` = champ `md` de l'ionosonde (sinon MUF / foF2), affiché au survol de la tuile MUF et sur la page /prop.
- **Cadre Mode** (0.43.1) : la ligne « Mode appliqué à VFO A » est remplacée par la pastille du titre (A · MAIN / B · SUB, ou A / B sur un TRX sans SUB), comme Filtre et DSP.
- **Propagation et météo spatiale** (0.43.0) : `lib/prop.js` lit hamqsl.com (30 min) et, toutes les 5 min, NOAA SWPC (`services.swpc.noaa.gov` : Kp minute, Kp 3 h sur 7 jours, plasma et champ du vent solaire, rayons X et protons GOES, échelles R/S/G) et KC2G (`prop.kc2g.com/api/stations.json` : ionosonde de Dourbes DB049, MUF 3 000 km et foF2 ; sinon Chilton, Juliusruh, Pruhonice si Dourbes n'a rien depuis 3 h). Chaque source à part : une panne n'efface pas les autres (liste `rt.errs`). Historique : une ligne par jour dans `logs/prop-history.json` (120 jours, jamais publié). Bandeau dans la barre Step / Bandes (`public/js/spw.js`, message `prop`, `prop_get`) ; page `/prop` (`public/prop.html`, message `prop_watch` avec la session du navigateur, tout membre). Le VPS doit pouvoir joindre ces deux sites en HTTPS. Aussi : listes TX CALL en blanc gras partout.
- **TX qui ne retombe pas après FT4 / FT8** (0.42.99, page Station) : constaté deux fois en FT4 (TRX resté en émission plusieurs périodes après la fin du message). Après une émission numérique, si la relecture « TX; » montre encore l'émission plus d'1 s après TX0, la page Station renvoie TX0 (toutes les 0,7 s), puis remet aussi l'émission sur le VFO de réception (FTX-1 : VS / FT) ; la 1re et la 4e fois, message « safety » (journal `tx_watchdog`, avis à l'opérateur) avec l'état TX / VFO / split pour trouver la cause. `unkeyGuard` dans `public/js/station-core.js`, 30 s au plus après la fin d'émission.
- **Confirmations LoTW plus légères** (0.42.96) : `lotwreport.adi` demandé sans `qso_qsldetail` (détails QSL inutiles : rapport environ deux fois plus petit ; 65 000 confirmations ≈ 20 Mo au lieu de 40) ; une seule lecture à la fois par indicatif (`Sync.confCalls` : la lecture automatique horaire ne relance plus un second téléchargement pendant une première lecture) ; avancement sur une seule ligne mise à jour (« … 12,3 Mo reçus (8 min) »).
- **Logbook du PC par l'Agent LoTW** (0.42.95, agent version 3) : `log_agent_udp` → `AGENTS.setUdp` (`udp` : 4 destinations au plus { on, port, format }, `udpAll`) gardés dans `logs/lotw-agents.json` ; à chaque QSO enregistré (`log_add`), `AGENTS.forward(q, udpPacket)` envoie `lotw_udp` (paquet en base64) aux agents dont le titulaire est l'opérateur du QSO (sous son indicatif, ou aussi ceux du club si `udpAll`) ; agent déconnecté → file en mémoire (200 au plus, perdue au redémarrage du serveur), transmise à la reconnexion. L'agent envoie seulement vers 127.0.0.1 (port 1-65535). Remplace l'UDP direct quand le serveur est sur le VPS et le PC derrière un CGNAT. Agents v2 → mise à jour automatique en v3.
- **Locator = lieu de station TQSL** (0.42.94, choix du club) : `AGENTS.gridFor(call, lieu)` donne le locator (GRIDSQUARE de `station_data`) du lieu de station TQSL de l'indicatif (lieu inscrit dans les identifiants LoTW, sinon son seul lieu ; mémorisé depuis les agents connectés). `logCtx` → `myGridFor(TX call)` le met dans MY_GRIDSQUARE de chaque nouveau QSO (sinon `stationGrid`) ; `lotwSend` signe avec ce locator et met le carnet à jour après acceptation. Ainsi chaque indicatif part avec le locator de son propre lieu de station TQSL, comme déjà sur LoTW. Remarque : la règle LoTW / DXCC veut en principe le lieu de l'émetteur ; c'est un choix du club de garder le locator déjà enregistré pour chaque indicatif.
- **LoTW indisponible** (0.42.93) : `lotwreport.adi` en HTTP 502 / 503 / 504 (surcharge ou maintenance de LoTW, fréquent le soir et pendant les grands contests) → message clair au lieu de « réponse LoTW inattendue » ; la date de dernière lecture ne change pas, la lecture automatique horaire réessaie.
- **Détail des QSO à envoyer** (0.42.92) : `log_pending` renvoie aussi `never` (jamais présentés), `done` (déjà envoyés, avec « Renvoyer aussi »), `why` (échecs groupés par motif, 4 au plus) et `d0` / `d1` (dates extrêmes) ; affichés sous le nombre dans chaque fenêtre de synchronisation.
- **Références DME, DCI, DAI, ARLHS** (0.42.91) : champs `dme_ref`, `dci_ref`, `dai_ref`, `arlhs_ref` (et `my_…`) dans `REF_FIELDS` ; saisie libre (pas de liste : aucun fichier public pour DME / DCI / DAI ; liste ARLHS protégée, réutilisation sur autorisation écrite de l'ARLHS) ; ARLHS « BEL 001 » enregistré « BEL-001 ». ADIF : SIG / SIG_INFO selon `SIG_ORDER` (WWBOTA, LLOTA, DME, DCI, DAI, ARLHS) + `APP_REMOTESTATION_<PROG>` ; l'import ADIF relit SIG / SIG_INFO et les champs APP_. Pour ajouter une liste téléchargeable plus tard : `SOURCES` de `lib/refdata.js` et retirer le drapeau « saisie libre » de `REF_KEYS` (`public/js/logbook.js`).
- **TQSL 8 et lieu de station** (0.42.90) : avec `-a compliant`, TQSL écarte les QSO dont MY_GRIDSQUARE (ou autre champ MY_…) ne correspond pas au lieu de station, puis répond 8 « No QSOs to upload » — avant, compté comme « déjà envoyé » alors que rien n'était parti. `tqslResult` : code 8 + champ MY_… / STATION_CALLSIGN dans la sortie = échec (`mismatch`), QSO laissés « à envoyer », message qui explique de créer dans TQSL un lieu de station au locator de la station du club. Au démarrage, `Sync` remet « à envoyer » les QSO marqués ainsi à tort (journal « LoTW : n QSO écartés par TQSL… »). Le serveur n'efface pas MY_GRIDSQUARE de l'ADIF : signer des QSO de la station du club avec le lieu du domicile fausserait les diplômes.
- **Confirmations LoTW, suivi** (0.42.89) : `lotwreport.adi` peut mettre plusieurs minutes avant la première donnée (premier rapport depuis 1900, gros log) : attente portée à 5 min sans donnée (avant : 2 min, puis « réponse LoTW inattendue »), lignes « LoTW répond après … s » puis « … Mo reçus » toutes les 10 s (`request(..., { onData })`, `Sync.confProg`), ARRÊT interrompt la lecture (`cancel.lotw`, aussi pour le bouton Confirmations seul). Lecture automatique horaire : sans ces lignes.
- **Logbooks du PC en UDP** (0.42.88) : ⚙ Configuration → UDP, un bouton par logbook (`UDP_PRESETS` dans `public/js/logbook.js`) : Swisslog 2237 WSJT-X « Logged ADIF » ; HRD Logbook 2333 ADIF brut (QSO Forwarding) ; Log4OM 2333 ADIF brut (UDP inbound ADIF_MESSAGE ; ou JT_MESSAGE 2237) ; Logger32 2237 WSJT-X ; DXLab 2237 WSJT-X (SpotCollector, qui inscrit dans DXKeeper) ; DXBase 2237 WSJT-X (à vérifier) ; N1MM Logger+ 12060 contactinfo ; ADIF brut. Les paquets partent du serveur (VPS : adresse joignable depuis internet et redirection de port vers le PC).
- **Avertissement « vous seul connaissez vos identifiants »** (0.42.87) : cadre 🔒 (`keepNote`, `.lg-keep`) dans chaque cadre jaune d'indicatif et en tête de ⚙ Configuration ; même avertissement dans le manuel (14.4 et onglet HELP de chaque service).
- **Libellés de synchronisation** (0.42.86) : menu, titre de fenêtre et bouton d'envoi identiques : « Synchronisation LoTW », « Synchronisation eQSL », « Synchronisation ClubLog », « Synchronisation QRZ », et « Synchronisation Listes » pour les listes de références IOTA, WWFF, POTA… (`SYNC` dans `public/js/logbook.js` ; avant : « Club Log… », « QRZ… », « Télécharger vers … », « Opérations LoTW », bouton « Télécharger »).
- **Agent LoTW 2** (0.42.85) : la sortie de TQSL est lue en UTF-8, sinon en page de codes Windows (cp1252) — avant, les accents du TQSL français arrivaient en « t�l�charger ». `AGENT_VERSION` passe à 2 (`agent/agent-lotw.js` et `lib/lotw-agent.js`) : les agents version 1 se mettent à jour tout seuls à leur prochaine connexion (téléchargement de `/agent/agent-lotw.js`, sortie 75, relance par WinSW / systemd). TQSL code 8 (« No QSOs to upload ») = QSO déjà signés par TQSL sur ce PC (doublons) ou hors des dates du certificat : notés « envoyés ».
- **Lien de l'installateur de l'Agent LoTW** (0.42.83) : « Appairer un PC… » pointe vers le dernier installateur Windows réellement construit (`WIN_INSTALLER` dans `server.js`, 0.42.42), plus vers celui de la version en cours (absent quand l'installateur n'a pas été refait : erreur 404 sur GitHub). L'agent livré par cet installateur se met ensuite à jour tout seul depuis le serveur (`AGENT_VERSION`). Changer `WIN_INSTALLER` à chaque nouvel installateur.
- **Club Log, jeton de la nouvelle API** (0.42.81) : si la « clé API » d'un indicatif (ou de ⚙ Configuration) commence par `cl_`, c'est un jeton (Club Log → Settings → API → Tokens) et `lib/logsync.js` utilise l'API REST https://clublog.org/api/v1 avec `Authorization: Bearer` : un QSO = `POST /qso` (`{"call": TX call, "adif": enregistrement ADIF}`), un lot = `POST /qso/batch` (`{"qsos": [...]}`, 100 au plus, un résultat par QSO : created / updated / duplicate = envoyé, rejected = en échec avec le `message` de Club Log, `qsoid` gardé dans `q.up.clublog.id`), « Effacer le log » = `POST /logs/{call}/uploads` (fichier ADIF, `clear=1`, 202 = en file d'attente), Tester = `GET /me/usage?days=1` pour chaque jeton différent (⚙ Configuration et indicatifs du club). E-mail, mot de passe et clé du helpdesk inutiles. 401 / 403 / 429 / autre 4xx (sauf 422) arrêtent les envois de l'indicatif jusqu'au prochain enregistrement. `credFor` ne prête jamais un jeton à un indicatif personnel (contrairement à l'ancienne clé API du logiciel). Limites Club Log : 500 requêtes générales et 10 000 envois de QSO par jour UTC ; 5 fichiers par 5 min. Le jeton reste dans `logs/logbook-config.json` (600), jamais dans le dépôt.
- **Club Log, refus 403** (0.42.80) : la réponse de Club Log est affichée telle quelle ; « pare-feu » seulement si elle parle de blocage (nginx, firewall, blocked) — avant, toute page HTML était prise pour un blocage du pare-feu (faux diagnostic). Enregistrer les identifiants (OK, « Enregistrer pour cet indicatif ») lève aussi l'attente de 65 min. Rappel (documentation Club Log) : `putlogs.php` et `realtime.php` veulent un **mot de passe d'application**, pas celui du site.
- **RTTY : BARRES aussi en DUAL** (0.42.79) : boutons A1 A2 (A2 = décodeur interne 1) ; en QUAD A1 A2 A3 A4 ; cachés en SINGLE.
- **RTTY : liste SINGLE / DUAL / QUAD sur l'IC-7300** (0.42.78) : elle était déplacée à côté du bouton DUAL RX des VFO, dont la ligne est cachée sur un TRX à un seul récepteur (IC-7300, FTDX10) — elle reste alors sur la ligne de la cascade, après « Vitesse ».
- **Bouton d'écoute renommé** (0.42.77) : « 🔊 Activer BF TRX » / « 🔇 Désactiver BF TRX » (avant : « Écouter le TRX » / « Arrêter l'écoute », confondu avec l'arrêt du TRX), dashboard, face avant, aide.
- **Écoute du TRX** (0.42.76) : retour au fonctionnement d'avant la 0.42.74 — l'écoute ne démarre qu'au clic sur « Activer BF TRX » (pas d'écoute automatique à la connexion).
- **RTTY : ■ Arrêter toujours cliquable** (0.42.73) : plus grisé hors émission (cadre rouge), rouge plein pendant l'émission ; sans émission en cours, un clic l'annonce.
- **TRX à un récepteur : badges aussi sous le VFO B** (0.42.72) : IC-7300 et FTDX10 (`SUB_BADGES` faux) — la rangée ATT / P.AMP / NB / NR / NOTCH / AGC du VFO A est recopiée sous le VFO B ; un clic y règle le même (unique) récepteur.
- **RTTY : ■ Arrêter visible** (0.42.71) : le bouton de la 0.42.68 était dans `.rt-macact`, caché dans la page RTTY (`.ctab-pane.rt .rt-macact`) ; il est maintenant à droite de la rangée de macros affichée (habituelles ou du contest).
- **RTTY QUAD, souris** (0.42.70) : `rtTarget` — clic gauche A1 (ou BARRES), clic droit A2 (décodeur interne 2), Ctrl + clic gauche A3 (interne 1), Ctrl + clic droit A4 ; en DUAL, clic droit = A2 (interne 1) comme avant.
- **QSY à l'arrivée sur la page RTTY** (0.42.69) : `enterRtQsyCheck` (indicateur `rs.dg.enterqsyrt`, posé par l'onglet RTTY, `openModePage`, `goTab` et `digiOpen` de la face avant) → `RTTY_DIAL` de la bande si le TRX est à plus de 10 kHz ou sur une fréquence FT8 / FT4 / JT65 ; `goTab('ftx')` pose aussi l'indicateur FT (boutons MODES de la face avant).
- **RTTY : bouton ■ Arrêter** (0.42.68) sur la ligne des macros (`#rtStop`, message `ftx_stop`, comme Échap), rouge pendant l'émission.
- **Face avant : RF POWER affiché tout de suite** (0.42.67) : `power()` de face.js garde la valeur envoyée (`pend.power`, 1,5 s) comme les autres réglages — avant, l'affichage attendait la relecture sur le TRX (~1 s) et les crans rapprochés repartaient de l'ancienne valeur. Infobulle FUNCTION de l'IC-7300 à jour.
- **Fin d'émission RTTY / JTTY / SSTV** (0.42.66) : la page Station relâche le PTT `outputLatency` + 0,2 s après la fin du signal dans l'horloge audio (avant : la fin du message, encore dans la carte son, était coupée) ; RTTY : 16 bits de mark (~0,35 s) après le dernier caractère au lieu de 8. Page Station à recharger.
- **RTTY QUAD : noms dans l'ordre des fenêtres** (0.42.65) : affichage seulement — décodeurs internes 0, 2 | 1, 3 nommés A1, A2 | A3, A4 (Ctrl + clic gauche = A2, clic droit = A3) ; en DUAL, le décodeur de droite reste A2.
- **Club Log : vérification et blocage** (0.42.64) : « Tester » (⚙ Configuration → Club Log) demande aussi au serveur la page https://clublog.org/check.php (refus et blocages récents **de l'adresse IP du serveur**, à joindre à une demande au helpdesk Club Log) et en affiche le résumé. Après un 403 du pare-feu, plus aucun envoi Club Log (automatique ou à la main) pendant 65 min, même après un redémarrage (`clublog.fwUntil` dans `logs/logbook-config.json`). Adresses utilisées (documentation Club Log) : `realtime.php` (un QSO) et `putlogs.php` (lot).
- **LoTW, un compte par indicatif** (0.42.63) : la date de dernière lecture des confirmations est gardée pour chaque indicatif (`lotw.accounts[CALL].lastConfirm`, aussi pour les indicatifs du club) — avant, les indicatifs du club partageaient une seule date. Une entrée `accounts[CALL]` qui ne contient que cette date ne compte pas comme « identifiants propres ».
- **Comptes propres aux indicatifs du club** (0.42.62) : ⚙ Configuration = réglages communs aux indicatifs du club ; dans la fenêtre d'un service (cadre jaune), un administrateur donne à un indicatif du club ses propres identifiants **et son propre envoi automatique** (`accounts[CALL].auto` booléen : remplace `logCfg[service].auto` pour cet indicatif seulement ; `autoFor`, `acctPublic.autoOwn`).
- **Annonce verte gardée** (0.42.61) : `say` (dashboard) et l'annonce de la fenêtre TRX DIGI : pendant 5 s après une annonce `ok` (« ✓ QSO sauvegardé… »), un avis qui suit (spot envoyé, réponse automatique, CQ relancé) s'ajoute derrière au lieu de l'effacer.
- **Barre du haut de la page FT** (0.42.60) : « BF reçue · décodage OK (moteur WSJT-X) · délai … » n'est plus affiché (il passait sous la ligne « Émission FT » et ses réglages) ; seuls les problèmes s'y affichent (station hors ligne, pas de BF, mode du TRX) ; l'état du décodage est dans l'onglet SYNCHRO.
- **Annonce « ✓ QSO sauvegardé dans le logbook »** (0.42.59) : `digi.js` garde les indicatifs envoyés au carnet depuis la page FT (`ftLogPend`) ; la réponse `log_saved` les annonce même si `dx` est déjà le correspondant suivant (séquence automatique) ; l'ancien message « Log automatique : … enregistré » (avant la réponse du serveur) est retiré.
- **Réponse double avec indicatif composé** (0.42.58) : dans le message 0.1, un indicatif non standard (F5OYA/P, HA/ES3H) est codé par son empreinte 22 bits (`NTOKENS + n22`, comme `pack28` de ft8_lib) ; vérifié avec le décodeur WSJT-X (« <HA/ES3H> » lu en clair avec mycall = HA/ES3H). Page Station : capacité `ftxdx2` (sinon réponse double limitée aux indicatifs standard).
- **Double-clic sur un indicatif à préfixe** (0.42.57) : `CALL_RE` de `digi.js` accepte HA/ES3H, EA8/ON4ABC (avant : « Pas d'indicatif à reprendre ») ; « <ON4ABC> HA/ES3H » (appel sans locator) → Tx2 (report).
- **Séquence FT8** (0.42.56) : `ftx_cfg` ne remet plus la période à `null` (la page renvoie ses réglages à chaque clic : la période « auto » faisait partir CQ / report au plus tôt, dans la période du correspondant) — seules 0 / 1 (liste Période) sont prises. Réponse double aussi à la place du 73 (ntx 5, RR73 du correspondant reçu). La station du `dualTake` n'est plus retirée de la file comme « n'appelle plus » (elle attend notre report). Appel d'un indicatif composé sans locator (« <ON4ABC> HA/ES3H », type 4) : pris comme un appel (file, répondre au 1er), réponse « HA/ES3H ON4ABC -15 » (codée « <HA/ES3H> ON4ABC -15 »).
- **Passes FT8 et attente avant émission** (0.42.55) : la passe profonde (`stage=50 mtd=1`, plusieurs cœurs) attend que les passes anticipée et normale (MAIN et SUB) soient finies — lancée en même temps, elle faisait passer la passe normale de ~0,5 s à 2 s sur 20 m chargé. `ftxHoldUntil` : pas d'attente si `seq.heardSlot` (réponse du correspondant déjà décodée, passe anticipée) ; sinon attente = plus tardive des 6 dernières passes normales + 0,3 s, 1 s au plus (`digi.normalLate`, ms après la fin de la période) ; médiane au-delà de 1 s : aucune attente (la réponse tardive remplace le message pendant l'émission, `seqChanged`, dans les `FTX_LATE` premières ms).
- **Lecture automatique des confirmations LoTW** (0.42.54) : `lotwAutoConfirm()` 3 min après le démarrage puis toutes les heures (seulement les confirmations depuis la dernière lecture : requête légère), pour les indicatifs du club et les comptes personnels dont `login` et `webPassword` LoTW sont réglés (pas pour un indicatif bloqué après un refus d'accès) ; travail `auto` (dernière ligne sous le carnet, pas de fenêtre), journal `lotw_confirm_auto` quand il y a du nouveau. Coupée par `"autoConfirm": false` dans la section `lotw` de `logs/logbook-config.json`.
- **Réponse double FT8** (0.42.54, case « 2 à la fois ») : `seqDualPick` choisit, au moment du RR73 (ntx 4, appel CQ), la station de la file qui a appelé avec son locator sur la même période (indicatif standard, pas déjà contactée) ; `seqText` envoie alors « A RR73; B <TXCALL> -NN » (message DXpédition i3=0 n3=1 : 28 + 28 + 10 bits d'empreinte + report pair 5 bits). Après l'émission, `dualTake` : B devient le correspondant en Tx2 déjà envoyé une fois (s'il ne répond pas, son report repart en message normal). Codé dans `public/js/ftxenc.js` (ft8_lib ne sait que le décoder : empaquetage, CRC-14, LDPC, Costas / Gray et GFSK en JavaScript, vérifiés contre ft8_lib et le décodeur WSJT-X) ; la page Station annonce `ftxdx` (rechargée après la mise à jour), sinon pas de réponse double.
- **Départ FT plus rapide** (0.42.46) : `FTX_PREP` = 450 ms (700 avant) entre la demande et le départ du signal ; si la page Station n'a pas encore rendu le signal codé à l'heure, `ftxKey` l'attend jusqu'à 0,8 s (départ décalé d'autant) au lieu d'annuler.
- **Import ADIF** (0.42.44) : `lib/adifimport.js` (lecture ADIF, `ImportJob`), message `log_import` {op: start | data | end | cancel} — lots < 50 Ko envoyés par le navigateur (4 en route), QSO ajoutés par paquets de 5000 (`Logbook.addMany` : fusion triée, une transaction SQLite), doublons à 30 min, `up` noté envoyé pour les 4 services (rien ne repart, pas de rattrapage LoTW), 150 Mo au plus. Mémoire : ~1 Ko par QSO (200 000 QSO ≈ 200 Mo). Avec la mise en réseau, les QSO des indicatifs du club partent aussi vers le secours (par lots). Les recherches DXCC sont gardées en mémoire (statistiques rapides sur un gros carnet).
- **Attente de la passe normale** (0.42.43) : `ftxHoldUntil` / `ftxHoldCheck` (server.js) — une émission de la séquence (Tx1–Tx5, ou CQ avec « répondre au 1er ») attend la passe normale de la période précédente (`digi.normal`), au plus jusqu'à début de période + 0,5 s + min(FTX_LATE − 0,5 s, 1,5 s) ; puis départ (en retard si besoin). Évite l'ancien message émis puis remplacé.
- **File d'attente FT** (0.42.41) : `seq.waiting` exposée dans `state.seq.queue` (ordre : en tête `top`, ajoutées à la main `manual` / `call1` → Tx1, puis la plus forte) ; message `ftx_queue` {op: add | del | top | clear} (celui qui a la main, émission auto en cours). « Toujours CQ » = `cqAlways` (`ftx_tx` / `ftx_cfg`) : `cqRun` dès le départ, donc CQ relancé (ou suivant de la file) après un QSO commencé en Tx1.
- **Sans réponse** (0.42.25, liste de la barre FT, 3 / 4 par défaut / 5 / 6 / 8 / jamais, envoyée en `maxRep` dans `ftx_tx` / `ftx_cfg`) : après `maxRep` envois du même message Tx1–Tx3 (`seq.rep`, `seq.repText`) et les décodages de la période suivante sans réponse (filet : minuterie à la fin de cette période + 4 s), `seqGiveUp` : en appel CQ avec `autoCq`, `seqNextCaller` (station suivante de `seq.waiting`, sinon CQ) ; sinon arrêt de l'émission auto. Pas de fiche du carnet pour un QSO abandonné.
- **Listes FT** (0.42.38) : clic gauche sur une ligne = RX à sa fréquence, clic droit = TX, double-clic ou clic sur l'indicatif = répondre ; ce rappel a quitté l'en-tête « Fréquence RX » (il est dans l'aide). En-têtes des colonnes à la même hauteur (un récepteur).
- **🌍 DXCC de la page FT** (0.42.24) : message `ft_dxcc` {txc, mode FT|FT8|FT4|FT2} → pays DXCC (`DXCC.lookupDxcc`, WAE ramenées au pays) × bande 160–6 m, 1 = contacté, 2 = confirmé (`lotw_qsl_rcvd` ou `qsl_rcvd` = Y, comme les statistiques du carnet). Les décodages portent `dxp` (entité DXCC) quand il diffère de `pfx` (WAE) : pays entendus NEW / NEW BANDE en tête. Mono VFO : 3ᵉ colonne ; double réception : panneau par-dessus la colonne VFO-B. Rien à régler.
- **TX call de la fiche DÉTAILS QSO** (0.42.24) : la fiche des pages TRX connaît tous les indicatifs de la station (`clubCalls`) et ajoute le TX call en service s'il manque ; avant, elle pouvait rester sur le premier indicatif du club alors qu'on émettait sous le second.
- **Fréquence TX changée pendant l'émission** : `ftx_cfg` → `ftxretune` vers la page Station, qui refait le signal à la nouvelle fréquence et le reprend au même instant (`txRetune`) ; message prévu pas encore parti : refait à la nouvelle fréquence. Fréquence RX : l'aide AP du décodeur la suit tout de suite (`seq.rxf`).
- **Émission FT : …** sur la page FT : état de la sortie son de la page Station (`tx_out` → `state.audio.out` : carte, niveau, limite ALC).
- **ALC** : limiteur `digiAlcMax` = 10 % par défaut, réglable par les administrateurs sur la ligne « Émission FT » de la page FT (liste ALC max ; message `tx_set`, gardé dans `logs/station-tx.json`, qui l'emporte sur config.json) avec le niveau d'émission (− / +, appliqué par la page Station) ; IC-7300 / IC-7760 : `ALC_FULL` = 120 (CI-V 15 13 : 0 à 120 = zone ALC), aussi pour l'affichage.

### Carnet : suppression de plusieurs QSO (0.42.20)

Ctrl+clic / Maj+clic sur les lignes, barre « N QSO sélectionnés » → `log_del_many` (5000 au plus) ; chaque QSO selon `logCanEdit` (auteur avec la main ou administrateur), refus comptés et signalés ; journal `log_del_many`.

### WSPR : qui m'a entendu ? (0.42.19)

Onglet WSPR → **📡 Qui m'a entendu ?** : le serveur interroge la base publique **wspr.live** (copie des spots de WSPRnet, `https://db1.wspr.live/?query=…`, lecture seule, sans compte) : `SELECT … FROM wspr.rx WHERE time > now() - INTERVAL n HOUR AND tx_sign = 'INDICATIF'` (ou `rx_sign` pour « ce que cet indicatif a entendu »), bande en option, 2000 lignes au plus. Indicatif limité à `[A-Z0-9/]`, période et bande prises dans une liste (pas de texte libre dans la requête). Cache de 90 s par question, 10 requêtes par minute au plus pour tout le serveur (wspr.live en accepte 20 ; usage non commercial). Le VPS doit pouvoir joindre db1.wspr.live en HTTPS (port 443 sortant). Message `wspr_heard`.

### Mémoires vocales à sa propre voix (0.42.18)

Page TRX SSB → **🎙 Ma voix** : chaque membre enregistre T1 … T8 au micro de son PC, pour tous les TRX (avant : seulement l'écran VOICE de la face avant IC-7300). Mêmes messages serveur que la face avant (`vm_put` en morceaux µ-law 12 kHz, `vm_name`, `vm_del`, `vm_get` avec `tag: 'ssb'` pour que la face avant ne rejoue pas l'écoute). Fichiers `voicemem/<INDICATIF>-T<n>.ul` (30 s au plus, droits 600, jamais publiés) ; une mémoire enregistrée au micro efface le message de synthèse du même numéro. Émission par le serveur (`vm_play`) avec les sécurités du PTT, quel que soit le TRX.

### Droits sur le carnet (qui modifie ou supprime un QSO)

- Un QSO appartient à l'opérateur qui l'a **enregistré** (champ `by` du QSO), quel que soit le TX call. Contrôle côté serveur (`logCanEdit` : administrateur, ou `q.by` = le membre **et** il a la main), pour `log_edit`, `log_del` et `log_merge` ; refus : « QSO enregistré par … : seul son auteur (avec la main) ou un administrateur peut le modifier ou le supprimer ». Écouteurs : consultation seulement.
- Membre ON1ZZZ : ses QSO sous ON1ZZZ ou sous un indicatif du club → oui avec la main ; QSO d'un autre membre, même sous un indicatif du club → non. Administrateurs (⚙ → Membres) : tous les QSO.
- Journal : `log_edit`, `log_del` avec l'indicatif de l'auteur de la correction. En réseau, le contrôle est fait par le serveur où l'on corrige ; la correction ou la suppression (`tombs`) passe ensuite à tous les serveurs.

### Synchronisation et réseau : en bref

| Serveur | Mode réseau | Synchronisations LoTW / Club Log / eQSL / QRZ |
|---|---|---|
| remote.op0p.be | Maître (priorité 1) | **ici** (tous les QSO partagés) ; Agent LoTW relié ici |
| secours.op0p.be | Maître (priorité 2) | non (prend le relais du log seulement) |
| station d'un membre | Poste | ses QSO personnels (non partagés), avec ses propres identifiants / son agent |

- Première mise en service d'un service : identifiants (et Agent LoTW) → « Enregistrer pour cet indicatif » → un envoi à la main → seulement ensuite l'envoi automatique.
- L'envoi automatique d'un nouveau QSO part du serveur où il a été enregistré ; les QSO reçus d'une autre station partent par la synchronisation (bouton) depuis remote.op0p.be, ou au retour de l'Agent LoTW (QSO des 30 derniers jours jamais présentés à LoTW).

### Logs en ligne par indicatif

- Chaque indicatif a **ses propres identifiants** (eQSL, Club Log, clé API QRZ, lieu de station TQSL et identifiant du site LoTW), gardés dans `logs/logbook-config.json` (droits 600), jamais renvoyés aux navigateurs.
- Les identifiants de ⚙ Configuration ne servent qu'aux indicatifs du club. Un QSO n'est **jamais** envoyé avec les identifiants d'un autre indicatif.
- **Membres** (indicatif personnel avec émission permise) : Synchronisation ▾ → service → ils ne voient et ne règlent que **leur** indicatif, envoient **leurs** QSO, peuvent cocher l'envoi automatique de chaque nouveau QSO, exporter pour TQSL et marquer comme envoyés **leurs** QSO, lire **leurs** confirmations LoTW. Jamais la configuration du club, jamais « effacer le log Club Log ».
- **Administrateurs** : tous les indicatifs, comme avant, plus l'envoi automatique d'un indicatif personnel (case dans le cadre de ses identifiants).
- Un refus d'accès (mauvais mot de passe) bloque **seulement cet indicatif** jusqu'à ce que ses identifiants soient réenregistrés.
- **Club Log 403** : e-mail du compte, mot de passe d'application, indicatif absent du compte ou clé API refusés. Après plusieurs refus, Club Log bloque l'IP du VPS environ une heure (page « 403 Forbidden nginx ») ; test depuis le VPS : `curl -s -o /dev/null -w '%{http_code}\n' https://clublog.org/` (403 = IP encore bloquée, 200 = débloquée). Le serveur n'essaie plus Club Log pendant 65 minutes après une page « nginx » (`Sync.clublogFw`, remis à zéro au redémarrage du service). Clé API (une pour le logiciel, tous indicatifs) : demande par e-mail à support@clublog.org.
- Confirmations LoTW : lues pour l'indicatif choisi et reportées seulement sur ses QSO (date de dernière lecture gardée par indicatif).
- Pas d'envoi UDP vers le logbook du PC du club pour un QSO fait sous un indicatif personnel.
- **Vitesse des envois** : eQSL (`ImportADIF.cfm`) et QRZ.com (`ACTION=INSERT`) reçoivent **un QSO par requête** ; la **temporisation** (pause entre deux QSO, 5 s par défaut, réglage `delay` de chaque service dans `logbook-config.json`, ⚙ Configuration ou case de la fenêtre pour un seul envoi) fixe la vitesse. Conseillé : **1 s** pour eQSL et QRZ (ni l'un ni l'autre ne publie de limite ; 0 est possible mais déconseillé). Club Log et LoTW partent en un seul fichier (pas de temporisation). Gros lot : Exporter ▾ → ADIF et envoi du fichier sur le site du service ; un nouvel envoi de ces QSO par Ultimate Remote est sans risque (réponse « doublon » comptée comme envoyée).
- **⚙ Configuration** (0.42.16) : onglets = indicatifs du club ; la clé API Club Log de ⚙ Configuration sert aussi aux indicatifs personnels (`credFor` ne la vide pas ; un membre peut en mettre une propre) ; pas de temporisation pour Club Log et LoTW (un fichier) ; onglet LoTW sans TQSL sur le serveur (`tqslHere` faux) : champs Programme / Dossier / mot de passe du certificat masqués, « Tester » vérifie l'Agent LoTW connecté pour `digiCall` et son lieu de station.
- **Club Log, clé API** : elle identifie le logiciel Ultimate Remote (pas un membre) ; une seule pour tout le club, demandée par e-mail à support@clublog.org (le développeur, ON6DP) ; chaque membre met ensuite l'e-mail de son compte et un mot de passe d'application (Club Log → Settings → App Passwords). Ce n'est **pas** le jeton de la station.

### Synchronisation des logs en ligne : pas à pas (à transmettre aux membres)

Chaque QSO part vers le compte de son **TX call** : chaque service se règle **une fois par indicatif**, dans sa fenêtre (Synchronisation ▾ → service → Indicatif → cadre jaune → « Enregistrer pour cet indicatif »). ⚙ Configuration = réglages communs aux indicatifs du club seulement, jamais ceux d'un indicatif personnel. Les identifiants ne sont jamais réaffichés : seul l'opérateur les connaît.

Même ordre pour les quatre services : 1) identifiants créés sur le site du service ; 2) cadre jaune → Enregistrer ; 3) lire le nombre de QSO à envoyer et leur détail (plage de dates si besoin) ; 4) bouton « Synchronisation … », suivre l'onglet Traitement jusqu'à « Terminé » ; 5) vérifier sur le site du service ; 6) seulement alors, cocher l'envoi automatique et réenregistrer.

| Service | Identifiants (cadre jaune) | Premier envoi réussi |
| --- | --- | --- |
| LoTW | Agent LoTW appairé (installateur : seulement « Agent LoTW », jamais « Serveur ») ; lieu de station TQSL (son locator est celui envoyé) ; identifiant et mot de passe du site lotw.arrl.org ; mot de passe du certificat vide | Exporter / Signer / Téléchargement en vert ; « TQSL 0 » ou « TQSL 8 : déjà sur LoTW (doublons) » |
| Club Log | Jeton `cl_…` (Settings → API → Tokens, sans Test mode) ; e-mail et mot de passe vides | « ✓ n QSO : QSO enregistré dans Club Log » |
| QRZ | Clé API du carnet QRZ de l'indicatif ; temporisation 1 s | « ✓ » ou « doublon » par QSO |
| eQSL | Indicatif + mot de passe eQSL.cc ; QTH nickname vide si un seul QTH ; temporisation 1 s | « ✓ ajouté » ou « doublon » |

Confirmations LoTW : la première lecture reprend tout l'historique (65 000 QSL ≈ 20 min ou plus), n'ajoute aucun QSO, met la ★ sur ceux du carnet ; ensuite lecture horaire rapide. Messages fréquents et remèdes : manuel, section « Pas à pas : régler et vérifier chaque service » (aide.html#l-sync-pas). Version partageable (document Claude) : « Synchronisation des logs en ligne — guide pas à pas ».

### Agent LoTW (0.42.10)

**Mise en route pas à pas (administrateur, indicatifs du club)** :

1. Carnet → Synchronisation ▾ → **Synchronisation LoTW…** → indicatif du club (ex. OR4ABC) → cadre jaune : lieu de station TQSL (nom exact, par ex. `OR4ABC_HomeQTH`), identifiant et mot de passe du **site** lotw.arrl.org (confirmations). Mot de passe du certificat : vide (avec l'agent il reste sur le PC). « Enregistrer pour cet indicatif ».
2. « Appairer un PC… » → code (15 min). Sur le PC qui a TQSL et le certificat : installateur Windows (lien sous le code, dernier construit : `WIN_INSTALLER`), cocher **uniquement** « Agent LoTW (TQSL de ce PC) », adresse `https://remote.op0p.be`, code. **Ne pas cocher « Serveur (service Windows) »** : sinon un second serveur s'installe sur ce PC (question « premier compte administrateur » et jeton de station local affichés — répondre Non, ignorer ce jeton, puis `"C:\Program Files\RemoteStation\service\RemoteStation.exe" stop` et `uninstall` dans une invite de commandes administrateur — dans PowerShell : `& "C:\Program Files\RemoteStation\service\RemoteStation.exe" stop` (le `&` est obligatoire) ; la désinstallation complète retirerait aussi l'agent).
3. Le cadre Agent LoTW affiche « ● PC — connecté » et les lieux de station trouvés. « Synchronisation LoTW » : Exporter → Signer → Téléchargement → confirmations.
4. Tout vert : cocher l'envoi automatique et réenregistrer ; recommencer pour l’autre indicatif du club (même agent si le certificat est dans le même TQSL).

Codes de TQSL : 0 = envoyé ; **8** = « No QSOs to upload » (QSO déjà signés par TQSL sur ce PC — Swisslog, WSJT-X… — ou hors des dates du certificat) : notés envoyés, vérifier au besoin sur lotw.arrl.org ; 9 = en partie déjà envoyés. Confirmations en rouge avec « identifiant / mot de passe du site LoTW non renseignés » : seule la lecture des confirmations manque.


Le VPS n'a ni TQSL ni certificat. L'Agent LoTW (`agent/agent-lotw.js`, Node.js 22 ou plus, sans dépendance) tourne sur le PC d'un membre où TQSL et son certificat sont installés, et ouvre lui-même une liaison WebSocket vers `wss://remote.op0p.be/ws` (rien à ouvrir dans le routeur, fonctionne derrière un CGNAT).

- **Appairage** : carnet → Synchronisation LoTW → cadre Agent LoTW → « Appairer un PC… » : code de 8 caractères (`log_agent_code`, 15 minutes, une seule fois). L'agent le présente (`lotw_agent_pair`) et reçoit un jeton propre à ce PC ; le serveur ne garde que son empreinte SHA-256 dans **`logs/lotw-agents.json`** (droits 600, jamais publié, sauvegardé avec `logs/`). Le mot de passe du membre n'est jamais demandé à l'agent. 6 codes faux depuis une adresse → 10 minutes de blocage.
- **Droits** : l'agent d'un membre ne signe que son indicatif personnel (s'il émet sous son indicatif) ; celui d'un administrateur aussi les indicatifs du club. L'agent ne reçoit que des lots ADIF à signer (`lotw_sign`, 100 QSO au plus) et renvoie le code de sortie de TQSL (`lotw_signed`) ; il ne lit rien d'autre. Compte supprimé ou hors service → agent refusé. « Retirer » dans le carnet coupe le PC tout de suite.
- **Signature** : `tqsl -x -u -d -a compliant -l <lieu> fichier.adi` sur le PC, avec `TQSLDIR` = dossier des données TQSL trouvé (Windows : `%APPDATA%\TrustedQSL`, cherché aussi dans les profils de `C:\Users` car le service tourne sous le compte Système ; Linux : `~/.tqsl`, avec `xvfb-run` sans écran). Lieu de station : celui des identifiants LoTW de l'indicatif s'il existe sur le PC, sinon le seul lieu de cet indicatif (les lieux de `station_data` sont annoncés au serveur et affichés dans le carnet). Mot de passe de certificat éventuel : `agent-lotw.js --mdp-certificat`, gardé dans `agent-lotw.json` sur ce PC seulement.
- **Envoi automatique** coché pour l'indicatif : chaque nouveau QSO part par l'agent ; agent absent → rien n'est marqué, et à sa connexion les QSO des 30 derniers jours jamais présentés à LoTW partent. Agent déconnecté pendant une signature ou lieu de station à choisir → QSO laissés « à envoyer » (pas d'échec).
- **Installation** : Windows : installateur, case « Agent LoTW (TQSL de ce PC) » (service WinSW `RemoteStationAgentLoTW`, dossier `Program Files\RemoteStation\agent-lotw` réservé au Système et aux administrateurs, raccourcis « Appairer l'Agent LoTW » et « État de l'Agent LoTW » ; silencieux : `/AGENT=1 /URL=https://remote.op0p.be /AGENTCODE=ABCD-EFGH /KIT=0`). Linux : `curl -fsSL https://remote.op0p.be/agent/install-agent-lotw.sh | sudo bash -s -- --serveur https://remote.op0p.be --code ABCD-EFGH` ou `sudo bash /opt/remote-station/deploy/install.sh --agent-lotw --serveur … --code …` (service systemd `remote-station-agent-lotw` sous le compte de l'utilisateur, commande `remote-station-agent-lotw --etat | --appairer CODE | --oublier | --mdp-certificat` ; `--desinstaller` pour le retirer). Le serveur publie `/agent/agent-lotw.js` et `/agent/install-agent-lotw.sh` (sans secret).
- **Mise à jour** : le serveur annonce la version de l'agent livrée avec lui ; un agent plus ancien se recharge depuis `/agent/agent-lotw.js` et redémarre (service).
- **Réseau** : l'agent se relie au serveur indiqué à l'appairage (remote.op0p.be) ; secours.op0p.be ne connaît pas ses appairages (les QSO attendent le retour du maître).
- Journal : événements `lotw_agent_code`, `lotw_agent_paired`, `lotw_agent_on` / `_off`, `lotw_agent_refused`, `lotw_agent_del`. Côté PC : Windows « État de l'Agent LoTW » (fichier `RemoteStationAgentLoTW.out.log`), Linux `journalctl -u remote-station-agent-lotw -f`.

### Logbook du PC d'un membre (Swisslog, Log4OM…) : pas à pas à transmettre

Depuis remote.op0p.be, une ligne de l'onglet UDP vers une adresse privée (192.168.x.x) **n'arrive jamais** : le VPS ne peut pas entrer
dans le réseau d'un membre. Le chemin est l'**Agent LoTW** du PC du logbook, qui se relie lui-même au serveur et remet chaque QSO au
logbook sur 127.0.0.1 (TQSL pas nécessaire pour cela). Les lignes UDP ne servent que pour un logbook joignable depuis le serveur
(serveur Windows au club, adresse 127.0.0.1 ; ou même réseau local que le serveur).

1. Le membre, connecté : carnet → Synchronisation ▾ → Synchronisation LoTW… → cadre Agent LoTW → **Appairer un PC…** (code 15 min).
2. Sur son PC : installateur Windows (lien sous le code), **seulement « Agent LoTW (TQSL de ce PC) »**, adresse `https://remote.op0p.be`,
   le code → « Agent LoTW appairé et en service » ; le cadre montre « ● PC — connecté ».
3. Sous ce PC, **Logbook de ce PC** : « recevoir chaque nouveau QSO », port et format du logbook (Swisslog : 2337, WSJT-X ; Log4OM / HRD :
   2333, ADIF brut ; DXLab : 2237 ; N1MM : 12060), éventuellement « aussi mes QSO sous les indicatifs du club » → Enregistrer.
4. Dans le logbook : écoute sur **127.0.0.1**, même port (Swisslog : instance « SEULEMENT les requêtes de mise en log de QSO », Actif,
   Adresse IP 127.0.0.1, TCP décoché).
5. Essai : 📤 Renvoyer en UDP (administrateur, Ctrl+clic sur un QSO du membre) → l'avis compte « Agent <PC> : 1 » ; ou un vrai QSO.

Seuls les QSO dont le membre est l'**opérateur** et faits sous son indicatif (plus les indicatifs du club si coché) partent vers son
logbook ; PC éteint : 200 QSO au plus en attente. Logbook fermé au moment de la remise : QSO perdu pour lui (le renvoyer).
Aide détaillée : section 14.4 ter de l'aide (`aide.html#l-agent-pas`) et `windows/LISEZMOI-WINDOWS.md` (§ 4).

### Listes de références IOTA, WWFF, POTA, BOTA, LLOTA, SOTA

- La fiche du QSO a des cases **IOTA, WWFF, POTA, BOTA, LLOTA, SOTA** (2e ligne, à droite de Remarque) pour les références du correspondant, et une ligne « Ma réf. (activation) » (bouton à droite de QO-100) pour celles de la station. Une liste de choix s'ouvre pendant la frappe.
- Le serveur télécharge les listes mondiales lui-même, sans clé ni compte, dans `/opt/remote-station/refdata/<PROGRAMME>.json` :
  - POTA : `https://pota.app/all_parks_ext.csv`
  - WWFF : `https://wwff.co/wwff-data/wwff_directory.csv`
  - BOTA (WWBOTA) : `https://api.wwbota.org/bunkers/?format=CSV`
  - LLOTA : `https://llota.app/api/public/references`
  - IOTA : `https://www.iota-world.org/…/fulllist.json`
  - SOTA : `https://storage.sota.org.uk/summitslist.csv` (environ 180 000 sommets, quelques dizaines de Mo ; les sommets retirés sont écartés ; locator calculé d'après la latitude / longitude)
- Premier téléchargement 20 s après le démarrage du service (une liste à la fois), puis vérification toutes les 6 h ; une liste est retéléchargée quand elle a plus de 7 jours (BOTA et SOTA : 30 jours). Une liste en erreur garde la version précédente.
- **État et mise à jour à la main** : onglet Logbooks → Synchronisation ▾ → **Synchronisation Listes…** (administrateurs) → « Mettre à jour maintenant ». Les erreurs s'affichent aussi dans `journalctl -u remote-station`.
- Le VPS doit pouvoir joindre ces sites en HTTPS (sortie). `"refData": false` dans `config.json` coupe les téléchargements.
- `refdata/` n'est pas à sauvegarder (il se retélécharge) et n'est jamais publié sur GitHub.
- ADIF : `IOTA`, `POTA_REF`, `WWFF_REF`, `SOTA_REF`, `MY_IOTA`, `MY_POTA_REF`, `MY_WWFF_REF`, `MY_SOTA_REF` ; BOTA en `SIG` = `WWBOTA` / `SIG_INFO` (LLOTA en `SIG` = `LLOTA` s'il n'y a pas de BOTA ; `MY_SIG` / `MY_SIG_INFO` pour la station), plus des champs `APP_REMOTESTATION_BOTA` / `APP_REMOTESTATION_LLOTA` (et `_MY_`) pour garder les deux.

---

## 12. Statistiques d'utilisation

Bouton **📊 STATS** du dashboard (administrateurs), page https://remote.op0p.be/stats :

- par opérateur : temps avec la main, temps connecté, émission, sessions, jours, QSO, bandes et modes ;
- par indicatif (TX call, 0.42.32) : minutes avec la main sous ce TX call (champ `x` des lignes `usage-*.jsonl`, relevé depuis la 0.42.32), émission, QSO du carnet (`station_callsign`) avec leurs opérateurs, bandes et modes ;
- graphiques par bande, par mode, par jour, carte jours × heures (heure belge) ;
- journal des sessions, **export CSV** pour Excel.

Les données viennent du relevé minute par minute `logs/usage-AAAA-MM.jsonl` (et, pour la période antérieure, d'une estimation d'après le journal des prises de main).

---

## 13. Surveiller le serveur

| Quoi | Commande |
|---|---|
| État du service | `sudo systemctl status remote-station --no-pager` |
| Journal en direct | `sudo journalctl -u remote-station -f` |
| Connexions / déconnexions | `sudo journalctl -u remote-station -f \| grep -E "login\|logout"` |
| Liaison de la page Station (coupures, cause, durée) | `sudo journalctl -u remote-station --since "-30 min" \| grep station_` |
| Émissions du mois | `sudo grep tx_start /opt/remote-station/logs/access-$(date +%Y-%m).log \| tail` |
| Phonie à distance, égaliseur, plan de bande | `sudo grep -E "voice\|trx_eq\|band_plan" /opt/remote-station/logs/access-$(date +%Y-%m).log \| tail` |

Le journal des accès (`logs/access-AAAA-MM.log`) contient une ligne JSON par événement : connexions, échecs, prises et libérations de la main, émissions (indicatif, IP, fréquence, mode, durée, raison de la coupure).
Les heures de `journalctl` sont en **UTC** (heure belge − 1 h en hiver, − 2 h en été).

---

## 14. Sauvegarder et restaurer

Les données à protéger sont toutes dans `/opt/remote-station` :

| Fichier / dossier | Contenu |
|---|---|
| `config.json` | Réglages et **jeton de la station** |
| `users.json` | Comptes et mots de passe (chiffrés) |
| `sessions.json` | Navigateurs restés connectés |
| `macros.json` | Macros personnelles des membres |
| `profiles.json` | Réglages de micro et profils d'égaliseur des membres, réglage du club de l'égaliseur du TRX |
| `logs/` | Carnet (`logbook.db`, base SQLite ; copie lisible `logbook.json`), identifiants des carnets en ligne (`logbook-config.json`), journaux d'accès, relevés d'utilisation |
| `sstv/` | Images SSTV reçues |

### Avec le script `backup.sh` (recommandé)

```bash
sudo bash /opt/remote-station/deploy/backup.sh
```
Sauvegarde **les données** (tout le tableau ci-dessus, sauf `refdata/` qui se retélécharge) dans `/home/on6dp/backups/remote-station-AAAA-MM-JJ_HHMM.tar.gz`, droits 600, propriétaire on6dp (à récupérer avec WinSCP). Les 30 plus récentes sont gardées (`--garder N` pour changer), les plus anciennes supprimées.

| Commande (précédée de `sudo bash /opt/remote-station/deploy/backup.sh`) | Effet |
|---|---|
| *(rien)* | Sauvegarde des données maintenant |
| `--complet` | Programme + données (tout le dossier) |
| `--liste` | Sauvegardes présentes et prochaine sauvegarde automatique |
| `--minuterie 03:30` | **Sauvegarde automatique chaque jour** à 03:30 (minuterie systemd ; rattrapée au démarrage si le VPS était éteint) |
| `--sans-minuterie` | Arrête la sauvegarde automatique (les archives restent) |
| `--restaurer remote-station-AAAA-MM-JJ_HHMM.tar.gz` | Restaure (après confirmation) : sauvegarde d'abord l'état actuel (« avant-restauration »), arrête le service, remet les fichiers, refait les droits, relance |
| `--dossier DIR` | Autre dossier que `/home/on6dp/backups` |

Vérifier la minuterie : `systemctl list-timers remote-station-backup` ; essai immédiat : `sudo systemctl start remote-station-backup`.

### À la main (sans le script)

**Sauvegarde complète** (code + données), à garder sur le VPS et sur votre PC (WinSCP), **jamais sur GitHub ni dans un message** :

```bash
sudo mkdir -p /home/on6dp/backups
```
```bash
sudo tar -czf /home/on6dp/backups/remote-station-$(date +%F).tar.gz -C /opt remote-station
```
```bash
sudo chown on6dp: /home/on6dp/backups/*.tar.gz && sudo chmod 600 /home/on6dp/backups/*.tar.gz
```

**Restaurer** (même VPS ou nouveau, une fois nginx et Node.js en place, section 17) :

```bash
sudo systemctl stop remote-station
```
```bash
sudo tar -xzf /home/on6dp/backups/remote-station-AAAA-MM-JJ.tar.gz -C /opt
```
```bash
sudo chown -R remotestation:remotestation /opt/remote-station && sudo systemctl start remote-station
```

---


**Carnet en base SQLite** : `backup.sh` en fait d'abord une copie cohérente (`VACUUM INTO`, sans arrêter le service), mise dans l'archive sous le nom `logs/logbook.db` ; la base vivante et ses fichiers `-wal` / `-shm` ne sont pas archivés tels quels. À la restauration, ces fichiers `-wal` / `-shm` sont retirés ; une archive plus ancienne (carnet `logbook.json` seulement) met la base actuelle de côté (`logbook.db.avant-restauration-…`) et le serveur reprend le `logbook.json` restauré.

## 15. Fichiers secrets

Ces fichiers restent **sur le VPS** (et dans vos sauvegardes privées), jamais dans le dépôt GitHub, dans une archive de version ni dans un message :
`config.json` (jeton), `users.json`, `comptes-*.csv`, `sessions.json`, `macros.json`, `profiles.json`, `logs/logbook.json`, `logs/logbook-config.json`, `logs/station-sessions.json`, `logs/lotw-agents.json`, `logs/sdr-agents.json`, `logs/*.log`, `logs/usage-*.jsonl`, `sstv/`. Sur le PC d'un membre : `agent-lotw.json` (jeton d'appairage de l'Agent LoTW).
Le certificat LoTW et son mot de passe ne quittent jamais le PC où TQSL est installé.
Les mots de passe SSH, les clés et le jeton ne s'envoient jamais par e-mail ni par chat.

---

## 16. Problèmes fréquents

| Symptôme | Solution |
|---|---|
| L'ancien design s'affiche | Refaire la mise à jour en supprimant d'abord `public` et `lib` (section 3) |
| « permission denied » avec `adduser.js` | `sudo chown -R remotestation:remotestation /opt/remote-station` |
| Page Station : bandeau « Firefox n'a pas le port série » | Ouvrir la page dans **Chrome** ou **Edge** |
| FTDX10 / FTDX101 : voyant TRX vert puis orange toutes les 2 s | Menu du TRX : **CAT RTS sur OFF** |
| « Port ouvert, pas de réponse » | Mauvais port (Enhanced, pas Standard), mauvaise vitesse, ou autre logiciel sur le port |
| Voyant TRX **jaune** sur le dashboard | Station en ligne mais TRX muet (éteint, câble) : la page rouvre le port dès qu'il répond |
| « Station hors ligne » alors que la page Station dit « Connecté » | Coupure réseau silencieuse : la page se reconnecte en 15 s ; sinon « Enregistrer et reconnecter » |
| « Station hors ligne (page Station fermée ou quittée) » | L'onglet de la page Station a servi à autre chose : la garder **seule dans sa fenêtre** |
| Page Station « mise en pause » ou « déchargée par Chrome » | Chrome → Performances → garder `remote.op0p.be` actif ; économiseur d'énergie coupé ; Windows : veille Jamais |
| « Remplacée par une autre page Station » | Une autre page Station est ouverte ailleurs : la fermer, puis « Enregistrer et reconnecter » |
| Plus de son du TRX (alerte orange sur le dashboard) | Carte son USB figée : relancée seule par la page Station après 45 s de silence (assistant installé, une fois / 10 min) ; sinon menu STATION → « Relancer la carte son du TRX » (responsables). Assistant **version 2** (refaire `installer-carte-son.cmd` une fois) : coupe aussi la mise en veille USB de Windows à chaque démarrage (`powercfg` suspension sélective USB, `MSPower_DeviceEnable` des concentrateurs et cartes son USB) |
| Onglet Synchro : « Serveur : NTP » NON SYNCHRONISÉ ou écart > 50 ms | Le VPS est la référence de tous les décodages et de l'instant d'émission. Vérifier `timedatectl` ; pour la milliseconde, installer chrony : `sudo apt install chrony` (remplace systemd-timesyncd), puis `chronyc tracking` (« System time » doit être de l'ordre de quelques ms) |
| Heure de Windows du PC du club décalée (NetTime installé à la main) | Assistant carte son **version 4 et plus** (version 5 conseillée : priorité basse, surveillance une fois par minute) : règle le service Windows Time (be.pool.ntp.org, europe.pool.ntp.org, time.cloudflare.com, interrogés toutes les 1 à 4 min), resynchronise au démarrage, toutes les heures et sur « ⟳ Mettre à l'heure » (onglet Synchro). L'écart du PC du club est de toute façon corrigé pour l'émission ; désinstaller NetTime pour éviter deux réglages concurrents |
| Raies verticales régulières (tous les 25 Hz) sur toute la cascade | Deux captures du son envoyées en même temps par la page Station (relances successives) : corrigé en 0.37.176 ; en attendant, recharger la page Station (Ctrl+F5) et n'en garder qu'un seul onglet ouvert |
| Carte son du TRX disparue de Windows (« Périphérique USB composite » en **Error**, plus d'« USB Audio CODEC » dans le Gestionnaire de périphériques) | Assistant **version 3** : la retire et la fait redétecter seul (surveillance toutes les 20 s, au plus une fois / 5 min ; aussi sur « Relancer la carte son du TRX »). La page Station ne prend jamais une autre carte son à sa place : alerte « Carte son du TRX absente », reprise automatique au retour. À la main (PowerShell administrateur) : `Get-PnpDevice \| Where-Object InstanceId -like 'USB\VID_0D8C*'` puis `pnputil /remove-device "<InstanceId>"` pour chaque ligne et `pnputil /scan-devices`. Si l'erreur revient souvent : câble USB court blindé avec ferrites, autre prise USB du PC (arrière, sans hub) |
| Phonie : « le TRX n'a pas répondu à la lecture du menu… » | Liaison CAT perturbée ou TRX occupé : réessayer ; vérifier le modèle choisi sur la page Station |
| Phonie : pas de modulation | Page Station : sortie son vers le TRX choisie ? « Niveau phonie à distance » assez haut ? Le membre a-t-il activé son micro (point vert) ? |
| Equalizer TRX sans effet | FTDX10 / FTDX101 : bouton **MIC EQ** en service |
| GAIN MICRO grisé quelques secondes | Normal : le TRX n'a pas encore donné sa valeur |
| Un membre n'a pas la main alors qu'il est connecté | La main appartient à un onglet : fermer les autres onglets ou « Prendre la main ici » |

---

## 17. Installation complète d'un nouveau serveur

### Quel système choisir

| | Serveur Linux (VPS ou PC) | PC Windows 10 / 11 |
|---|---|---|
| Pour qui | **Conseillé pour un club** (HTTPS, accessible de partout) | Station seule sans VPS, sur le PC du TRX |
| Fichier | `remote-station-X.Y.Z.tar.gz` | `RemoteStation-Setup-X.Y.Z.exe` |
| Installation | `install.sh` (ci-dessous) | installateur, partie « Serveur Remote Station » ([windows/LISEZMOI-WINDOWS.md](windows/LISEZMOI-WINDOWS.md)) |
| Mises à jour | 🔔 du dashboard (`deploy/update.sh`, installé par `install.sh`) | relancer un installateur plus récent (données gardées) ; la 🔔 ne fait que signaler |

**Linux** : **Debian 12 / 13** ou **Ubuntu 22.04 / 24.04 LTS**, **64 bits x86-64** (le script utilise `apt-get`). Node.js 20 au minimum, **22.13 ou plus** pour le carnet SQLite (`install.sh` ajoute NodeSource 22 si la version du système est trop ancienne). Les programmes natifs (`lib/bin` : wsjtxd, jt65, jttyd, jttygen, drmd, drmgen, drmrs) sont des binaires **statiques x86-64** : aucune exigence de version de glibc. **ARM (Raspberry Pi)** : déconseillé — sans programmes natifs, FT8 / FT4 passent par ft8_lib (moins sensible), et JT65, JTTY et DRM sont absents.

**Windows** : **10 ou 11, 64 bits**. Node.js 20 ou plus (proposé par l'installateur avec winget). Les mêmes programmes en `.exe` (MinGW-w64, liés au CRT universel fourni avec Windows 10 / 11). L'installateur n'est pas signé : SmartScreen → « Informations complémentaires » → « Exécuter quand même ». Le DRM sous Windows demande un installateur 0.43.63 ou plus récent (`WIN_INSTALLER` dans `server.js` = dernier installateur construit).

### En une commande avec `install.sh` (recommandé)

Sur un VPS Debian / Ubuntu neuf, le nom du site (enregistrement DNS A) déjà pointé vers ce serveur. Copier l'archive avec WinSCP, puis :

```bash
sudo tar -xzf /home/on6dp/remote-station-X.Y.Z.tar.gz -C /opt
```
```bash
sudo bash /opt/remote-station/deploy/install.sh --domaine remote.op0p.be --email on6dp@on6dp.be --admin ON6DP --sauvegarde 03:30
```

Le script installe Node.js (22 si celui du système est trop ancien), nginx et certbot ; crée l'utilisateur `remotestation` ; crée `config.json` avec un **jeton neuf, jamais affiché** (la page Station le reprend toute seule) ; crée l'administrateur (mot de passe demandé) ; installe le service systemd, le site nginx et le certificat HTTPS ; installe la sauvegarde quotidienne ; puis vérifie que le serveur répond.

| Option | Rôle |
|---|---|
| `--domaine NOM` | Nom du site (nginx + certificat) |
| `--email ADRESSE` | Adresse pour Let's Encrypt (sinon certbot la demande) |
| `--admin INDICATIF` | Premier administrateur |
| `--port N` | Port interne (9000 par défaut ; nouveau serveur seulement) |
| `--sauvegarde HH:MM` | Sauvegarde automatique quotidienne (section 14) |
| `--sans-https` | Pas de certificat (essais seulement : Chrome refuse alors le port série et le micro) |

Ensuite : régler `clubName`, `stationCall`, `stationGrid` dans `config.json` (section 5), créer les membres (section 4). Pour reprendre un ancien serveur : `backup.sh --restaurer` avec une sauvegarde de l'ancien (section 14).
Le script ne supprime jamais rien : relancé sur un serveur existant, il fait une simple mise à jour.

### À la main

Sur un VPS Debian neuf (accès PuTTY / WinSCP) :

```bash
sudo apt update && sudo apt install -y nodejs nginx certbot python3-certbot-nginx
```
```bash
sudo tar -xzf /home/on6dp/remote-station-X.Y.Z.tar.gz -C /opt
```
```bash
sudo useradd --system --home /opt/remote-station --shell /usr/sbin/nologin remotestation
```
```bash
sudo chown -R remotestation:remotestation /opt/remote-station
```
```bash
cd /opt/remote-station && sudo -u remotestation node init-config.js
```

`init-config.js` crée `config.json` avec un jeton de station neuf. Régler ensuite `clubName`, `stationCall` et laisser `"allowTx": false` (section 5).

```bash
sudo -u remotestation node /opt/remote-station/adduser.js ON6DP --admin
```
```bash
sudo cp /opt/remote-station/deploy/remote-station.service /etc/systemd/system/ && sudo systemctl daemon-reload && sudo systemctl enable --now remote-station
```
```bash
sudo cp /opt/remote-station/deploy/remote.op0p.be.nginx /etc/nginx/sites-available/remote.op0p.be && sudo ln -s /etc/nginx/sites-available/remote.op0p.be /etc/nginx/sites-enabled/
```
```bash
sudo nginx -t && sudo systemctl reload nginx && sudo certbot --nginx -d remote.op0p.be
```

- Le **HTTPS est obligatoire** (Chrome n'autorise le Web Serial et le micro que sur une page sécurisée).
- Le site nginx fourni transmet l'adresse réelle des membres (`X-Forwarded-For $remote_addr`), utilisée par le journal et la règle « un compte, un PC ».
- Pour récupérer comptes, carnet et réglages d'un ancien serveur : restaurer une sauvegarde (section 14) au lieu de `init-config.js` et `adduser.js`.
- Test : https://remote.op0p.be/station → connexion administrateur → « Tester sans radio (simulation) », puis le dashboard dans un autre onglet.

---

*Concept ON6DP, Paul (on6dp@on6dp.be) & IA Claude — Ultimate Remote.*

### Clusters telnet au choix de chaque membre

- Le menu **DX Cluster ▾** du dashboard propose, sous les deux clusters web, une liste de clusters telnet : chaque membre choisit celui de ses propres spots (carte de bande, pages des modes).
- La liste vient de `lib/data/clusters.json` (tableau `{ "name", "host", "port", "info" }`, environ 225 clusters d'après la liste « DX-Cluster – Realtime status » de novembre 2026 : clusters belges en tête, puis ordre alphabétique ; port 23 quand la liste n'en donne pas ; le nombre d'utilisateurs affiché est celui du relevé) ; une case **Chercher** filtre la liste du menu (indicatif, préfixe, adresse) ; on peut en ajouter dans `config.json` avec `clusterList` (même format). Le cluster du club (`clusterHost` / `clusterPort`, nom `clusterName`, par défaut « OP0P ») est toujours en tête et reste celui par défaut.
- Le choix de chaque indicatif est gardé dans `logs/cluster-pref.json` (à ne pas publier). Une seule liaison par cluster, partagée ; fermée 10 minutes après le départ du dernier membre qui l'utilise. Les commandes `clusterCmds` (ex. `set/skimmer`) ne sont envoyées qu'au cluster du club.
- Les spots envoyés par les membres (case « Spot cluster », bouton SPOT) partent toujours au cluster du club.
