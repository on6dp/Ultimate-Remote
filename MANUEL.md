<!-- Fichier produit par native/manual2md.js à partir de public/aide.html : modifier la page HTML, puis relancer le script. -->

# Ultimate Remote — manuel d’utilisation

*Version en ligne : bouton **HELP** du dashboard ou https://remote.op0p.be/aide — [English version](USER-MANUAL.md)*

- [1. Avant de commencer](#intro)
- [2. Petit lexique](#lexique)
- [3. Se connecter](#connexion)
- [4. Premiers pas guidés](#premiers)
   - [4.1 Écouter une bande](#p-ecoute)
   - [4.2 Un QSO en phonie (BLU) avec votre micro](#p-phonie)
   - [4.3 Un QSO en FT8](#p-ft8)
   - [4.4 Noter le QSO dans le carnet](#p-log)
- [5. L'écran en un coup d'œil](#ecran)
- [6. Prendre et passer la main](#main)
- [7. Piloter le TRX](#trx)
   - [7.1 Les écrans VFO](#vfo)
   - [7.2 Ligne Step et bandes](#step)
   - [7.3 Colonne de gauche](#gauche)
   - [7.4 Colonne de droite](#droite)
   - [7.5 Trafic en SPLIT](#split)
- [8. Écouter](#ecoute)
- [9. Émettre et sécurités](#emission)
   - [9.1 Phonie et contests : le TRX SSB](#ssbcontest)
- [10. Opérateurs et discussion](#operateurs)
- [11. Disposition et fenêtres séparées](#disposition)
   - [11.1 Faces avant des TRX](#face)
   - [11.2 Page SDR (comme SmartSDR)](#sdr)
- [12. Modes numériques](#numeriques)
   - [12.1 FT8 · FT4 · FT2](#ft8)
   - [12.2 JT65 et MSK144](#jt65)
   - [12.3 RTTY](#rtty)
   - [12.4 WSPR](#wspr)
   - [12.5 JTTY](#jtty)
   - [12.6 CW](#cw)
   - [12.7 SSTV](#sstv)
   - [12.8 Synchro](#synchro)
   - [12.9 QO-100](#qo100)
   - [12.10 FreeDV](#freedv)
   - [12.11 FreeDATA](#freedata)
- [13. Correspondant, macros et balises](#messages)
- [14. Logbooks (carnet de trafic)](#logs)
   - [14.1 Enregistrer un QSO](#l-fiche)
   - [14.2 La liste des QSO](#l-liste)
   - [14.3 Exporter](#l-export)
   - [14.4 Synchronisation (LoTW, eQSL, Club Log, QRZ)](#l-sync)
   - [14.4 bis Pas à pas : régler et vérifier chaque service](#l-sync-pas)
   - [14.4 ter Pas à pas : l’Agent LoTW (LoTW et logbook de votre PC)](#l-agent-pas)
   - [14.5 Configuration](#l-config)
   - [14.6 Réseau : log commun et contests à plusieurs stations](#l-net)
- [15. Raccourcis clavier](#clavier)
- [16. Problèmes fréquents](#problemes)
- [17. Pour les administrateurs](#admin)
- [18. Le PC de la station (page Station)](#club)
- [19. Installer Remote Station (Windows ou Linux)](#installer)

> [!NOTE]
> Le dashboard fonctionne dans **Google Chrome** ou **Microsoft Edge**, sur PC, Mac, tablette ou téléphone. Il est prévu pour un écran de **1920 × 1080** ou plus ; sur un écran plus petit, les cadres se placent les uns sous les autres. Après une mise à jour du serveur, appuyez sur `Ctrl` + `F5` pour recharger la page.

<a id="intro"></a>
## 1. Avant de commencer

**Ultimate Remote** permet aux opérateurs autorisés d'utiliser le **transceiver (TRX) de la station** depuis chez eux, avec un simple navigateur. Le TRX (un Yaesu FTX-1, FTDX10, FT-710, FTDX101D / MP ou FTDX5000, un Icom IC-7300 ou IC-7760) est à la station, relié à un PC. Ce PC est relié par internet au serveur **Ultimate Remote**, et c'est ce serveur que vous ouvrez dans votre navigateur.

1. Vous cliquez sur un bouton du dashboard (par exemple « 20M »).
2. Le serveur transmet l'ordre au PC de la station.
3. Le PC de la station envoie la commande au TRX par son câble USB (la « liaison CAT »).
4. Le TRX change de bande, et tous les membres connectés voient la nouvelle fréquence.

Le son du récepteur fait le chemin inverse : il arrive dans votre navigateur, et les modes numériques (FT8, RTTY, CW…) sont décodés sur le serveur.

> [!TIP]
> **Les règles d'or**
> - **Une seule personne pilote** le TRX à la fois : celle qui « a la main ». Les autres regardent et écoutent.
> - **Tout ce que vous réglez agit sur le vrai TRX de la station**, pour tout le monde. Si vous n'êtes pas sûr d'un réglage, laissez-le tel quel.
> - Après un changement de bande, faites toujours un `TUNE` avant d'émettre (accord de l'antenne).
> - Respectez votre licence : bandes et puissance autorisées. Le serveur le vérifie de toute façon.
> - En partant, **libérez la main** et coupez le SPLIT si vous l'avez mis.

<a id="lexique"></a>
## 2. Petit lexique

Les mots qui reviennent souvent dans ce manuel et sur l'écran.

| Mot | Signification |
|---|---|
| TRX | Transceiver : l'émetteur-récepteur de la station. |
| Avoir la main | Être l'opérateur qui pilote le TRX en ce moment. Sans la main, on peut regarder et écouter, mais pas régler ni émettre. |
| VFO | Le « bouton de fréquence » du TRX. Il y en a deux, **A** et **B** (sur le FTX-1 : **MAIN** et **SUB**), chacun avec sa fréquence et son mode. |
| MAIN / SUB | Les deux récepteurs du FTX-1. MAIN correspond au VFO A, SUB au VFO B. Le « côté actif » est celui qu'on écoute et qu'on règle. |
| PTT | Push To Talk : le bouton qui met le TRX en émission tant qu'on le maintient. |
| CAT | La liaison par câble USB entre le PC de la station et le TRX, qui sert à le commander. |
| BF | Basse fréquence : le son qui sort du récepteur (ce que vous entendez, et ce que le décodeur analyse). |
| Mode | La façon de transmettre : **LSB / USB** (BLU, la phonie en HF), **CW** (morse), **AM**, **FM**, **DATA-U** (modes numériques par la carte son du TRX), **RTTY**… |
| BLU | Bande latérale unique (SSB en anglais) : la phonie en HF. LSB en dessous de 10 MHz, USB au-dessus. |
| Bande | Une plage de fréquences : 80 m, 40 m, 20 m… (plus le chiffre est petit, plus la fréquence est haute). |
| SWR / ROS | Rapport d'ondes stationnaires : indique si l'antenne est bien accordée. 1,0 est parfait, jusqu'à 1,5 c'est très bien, au-delà de 2,5 l'émission est coupée. |
| TUNE / tuner | Le tuner (boîte d'accord) adapte l'antenne à la fréquence. TUNE lance cet accord : le TRX émet une porteuse quelques secondes. |
| ALC | Indicateur qui montre si l'émetteur est « poussé » trop fort. En modes numériques, l'ALC doit rester très faible. |
| S-mètre | Indique la force du signal reçu, de S1 (très faible) à S9, puis S9+10, +20… dB (très fort). |
| Filtre / BW | Largeur de la « fenêtre » d'écoute. Plus étroite = moins de bruit et de stations voisines, mais il faut être bien calé. |
| SPLIT | Écouter sur une fréquence et émettre sur une autre (pour les expéditions DX). |
| RIT / XIT | Petit décalage de la fréquence de réception (RIT) ou d'émission (XIT), sans toucher au VFO. |
| Cascade (waterfall) | L'image qui défile dans les onglets numériques : chaque trait coloré est un signal ; plus il est clair ou rouge, plus il est fort. |
| QSO | Un contact radio entre deux stations. |
| Correspondant | La station avec qui vous faites le QSO (DX en abrégé). |
| Report / RST | Le compte rendu de réception qu'on se donne : **59** ou **599** en phonie / CW / RTTY, un nombre de **dB** (−15, +03…) en FT8. |
| Locator | Position en carré Maidenhead (ex. JO20 pour la région liégeoise). |
| TX call | L'indicatif sous lequel partent les émissions numériques et sous lequel le QSO est noté : un indicatif de la station ou le vôtre. |
| UTC | L'heure universelle utilisée en radio (heure belge − 1 h en hiver, − 2 h en été). |
| ADIF | Format de fichier standard pour échanger des QSO entre logiciels de carnet (.adi). |
| LoTW, eQSL, Club Log, QRZ | Sites où l'on envoie ses QSO pour obtenir des confirmations (QSL électroniques) et des diplômes. |
| DXCC | La liste officielle des « pays » radioamateurs (entités). Le préfixe (ON, F, DL…) indique le pays d'un indicatif. |

<a id="connexion"></a>
## 3. Se connecter

1. Ouvrez l'adresse de votre station (donnée par son administrateur) dans Chrome ou Edge.
2. Entrez **votre indicatif** et **votre mot de passe** (donnés par un administrateur de la station), puis cliquez `Se connecter`.
3. Le navigateur reste connecté **7 jours** : en rechargeant la page, vous revenez directement au dashboard.
4. `Déconnexion` (en haut à droite) ferme la session et oublie le navigateur : à faire sur un PC qui n'est pas le vôtre.

- **Qui peut se connecter** (0.44.49) : tout radioamateur du monde, avec **son indicatif** comme identifiant (ON4ABC, F4ABC, DL1ABC, K1ABC…), ainsi que les écouteurs belges (ONL…). Pas d'identifiant libre : BONJOUR, ADMIN, ROOT… sont refusés. Chacun émet conformément à la licence de son pays. Le compte est toujours créé par un administrateur de la station.
- Les indicatifs d'**écouteurs** (ONL…) peuvent tout voir et tout écouter, mais pas émettre ni régler la puissance.
- Après **15 minutes sans aucune action**, vous êtes déconnecté. Un avertissement apparaît une minute avant, avec un bouton `Rester connecté`. Cela n'arrive jamais pendant une émission.
- Le bouton `HELP` en haut à droite ouvre ce manuel dans un nouvel onglet.

<a id="premiers"></a>
## 4. Premiers pas guidés

Quatre « recettes » pour démarrer. Le détail de chaque bouton se trouve plus loin (sections 7 à 14).

<a id="p-ecoute"></a>
### 4.1 Écouter une bande

1. À droite, cadre **RX audio** : cliquez `🔊 Activer BF TRX`. Réglez le curseur **Volume** juste en dessous (il n'agit que chez vous).
2. Pour changer de bande ou de fréquence, il faut **avoir la main** : cliquez `Prendre la main` en haut (si personne ne l'a).
3. Cliquez une bande, par exemple `40M`, dans la ligne des bandes sous les VFO.
4. Choisissez le mode dans le cadre **Mode** à gauche : `LSB` pour la phonie sur 40 m, `USB` sur 20 m et au-dessus.
5. Tournez la fréquence : placez la souris sur les chiffres du **VFO A** et utilisez la **molette**. Chaque chiffre se règle séparément ; le chiffre sous la souris monte ou descend.
6. Une station trop forte ? Baissez le **RF GAIN** (cadre RF front end) ou allumez l'`ATT`. Beaucoup de bruit ? Essayez `DNR` (réducteur de bruit).

<a id="p-phonie"></a>
### 4.2 Un QSO en phonie (BLU) avec votre micro

Votre micro (celui de votre PC, un micro-casque, un micro USB…) part vers le TRX pendant l'appui sur PTT : c'est la **phonie à distance**. Elle marche en **LSB / USB** (et en AM / FM sur le FTX-1 et l'IC-7300). Un micro-casque donne le meilleur résultat (pas d'effet Larsen, voix proche).

1. Prenez la main, choisissez la bande et le mode LSB ou USB. Ensuite, à chaque changement de bande, le dashboard remet tout seul **LSB sous 10 MHz** et **USB au-dessus** (USB sur 60 m) ; les modes DATA, CW, AM et FM ne sont pas touchés.
2. Ouvrez la page **TRX SSB** (onglet `SSB` de la ligne MODES du dashboard, ou bouton SSB de la face avant) ; le micro s'ouvre tout seul (ligne **SSB configuration** ; il ne part vers le TRX qu'au PTT). La première fois, Chrome demande l'accès au micro : **Autoriser** (si l'accès a été refusé, le bouton `MICRO` réapparaît pour réessayer). Choisissez votre micro dans la liste s'il y en a plusieurs.
3. Le dashboard **reconnaît le type de micro** d'après son nom (micro-casque, micro USB de studio, webcam, Bluetooth, micro du PC…) et propose un réglage d'égaliseur adapté. Parlez : la barre de niveau doit rester dans le **vert**, jamais dans le rouge (**SAT**).
4. `MICRO EQ` : coupe-bas, trois bandes réglables (fréquence, niveau, largeur), coupe-haut, gain du micro, réduction de bruit. Écoutez-vous **au casque** avec `🎧 MONITORING` (curseur **Volume** juste dessous), puis `Enregistrer pour ce micro` : ces réglages reviennent tout seuls chaque fois que vous utilisez ce micro, sur n'importe quel PC.
5. Cadre **Accord** : `TUNE`, puis vérifiez le **SWR** et la **puissance**.
6. Écoutez que la fréquence est libre, puis maintenez `PTT` (ou la barre `Espace`) et **parlez quand le voyant TX passe au rouge** (environ une demi-seconde au premier appui, aussitôt aux suivants). Relâchez pour écouter : pendant que vous parlez, l'écoute du TRX est coupée chez vous.

> [!NOTE]
> À la station, la page Station met le menu « source de modulation » du TRX sur USB juste avant votre émission, puis le remet comme avant 20 s après votre dernière émission ou dès que vous rendez la main : le micro de la station refonctionne. Le niveau de votre voix à l'entrée du TRX se règle sur la page Station (« Niveau phonie à distance ») : l'ALC doit à peine bouger.

> [!NOTE]
> **Voix hachée ou robotique sur l'air** (corrigé dans la 0.43.70) : la page Station lit maintenant la phonie à distance et les mémoires vocales avec un **lecteur continu** (plus de raccord toutes les 20 ms) et une **file d'attente** de 0,15 s qui grandit toute seule (0,6 s au plus) si le son arrive par à-coups : un seul petit silence au lieu d'une voix hachée. Les mémoires vocales partent avec 0,5 s d'avance. Si le son est quand même arrivé par à-coups, un message le dit à la fin de l'émission (nombre de trous, file d'attente atteinte). **Page Station à recharger à la station** pour en profiter. Pendant une mémoire vocale, votre micro n'est plus mélangé à la mémoire.

**Égaliseur du TRX** (FTX-1, FTDX10, FT-710, FTDX101) : bouton `TRX EQ` du même cadre. Ce sont les menus PRMTRC EQ1 à EQ3 du TRX (PROC coupé, puis PROC en service). Prenez la main, `Lire le TRX`, réglez, `Essayer sur le TRX`, puis `Enregistrer mon profil` : votre profil est mis au TRX chaque fois que vous prenez la main, et le réglage de la station est remis quand vous la rendez. Les administrateurs peuvent enregistrer le réglage de la station.

<a id="p-ft8"></a>
### 4.3 Un QSO en FT8

Le FT8 est le mode le plus simple à distance : tout se fait à la souris et le dashboard gère la séquence comme WSJT-X.

1. Prenez la main. Dans la barre du haut, à droite de **DÉCONNEXION** (0.44.34 ; sur un écran moins large : à droite de 👁 SUIVRE L'OPÉRATEUR), choisissez le **TX call** : un indicatif de la station ou le vôtre. Un opérateur qui a d'autres indicatifs personnels les voit en plus dans sa liste, et lui seul (0.43.73) : réglé par un administrateur sur le serveur (guide des administrateurs).
2. Onglet `FT8 · FT4 · FT2` au centre, bouton `FT8`, puis choisissez une bande dans la liste des fréquences (ex. « 14.074 · 20m »). Le TRX y va tout seul, en DATA-U.
3. Faites un `TUNE` (cadre Accord), puis réglez une puissance raisonnable (20 à 40 W suffisent en FT8).
4. Attendez une ou deux périodes de 15 s : les stations entendues s'affichent dans **Activité de bande**. Les appels **CQ** sont en vert.
5. **Pour répondre à un CQ** : cliquez sur l'**indicatif** de la station (souligné en pointillé) ou double-cliquez sur sa ligne. Le TRX émet votre appel dès le début de la période suivante.
6. Laissez faire : la **séquence avance toute seule** (report, R-report, RR73, 73). La barre sous les listes est rouge pendant l'émission, verte en réception.
7. Dès que le correspondant envoie RR73, la fiche **« Enregistrer le QSO »** s'ouvre déjà remplie : vérifiez et enregistrez.
8. Pour appeler vous-même : cliquez `Tx6` (CQ). Quand une station vous répond, double-cliquez sur son message : le QSO continue tout seul.
9. Pour tout arrêter : `■ Arrêter` (ou la barre `Espace`).

<a id="p-log"></a>
### 4.4 Noter le QSO dans le carnet

1. Après un QSO numérique, la fiche s'ouvre toute seule (FT8) ou avec le bouton `Log QSO` (JTTY, CW ; aussi sur la ligne des onglets, à droite de Logbooks) ; en RTTY, `LOG ↵` de la ligne du QSO l'enregistre tout de suite.
2. Pour un QSO en phonie : onglet `LOGS`, tapez l'indicatif (l'heure UTC se met toute seule), cliquez `⇩ TRX` pour reprendre fréquence et mode, complétez les reports.
3. `Enregistrer le QSO` (ou `Entrée`). Le QSO apparaît dans la liste. Sous un indicatif de la station, il est aussi envoyé aux carnets en ligne si les administrateurs l'ont prévu.
4. Pour récupérer vos QSO dans votre propre logiciel : **Import/Export ▾ → Mes QSO (.adi)**.

<a id="ecran"></a>
## 5. L'écran en un coup d'œil

### Bandeau du haut

Les boutons du bandeau du haut, les onglets des panneaux et la barre du carnet ont tous le même format (hauteur 32 px, coins arrondis, texte en capitales). Le décompte `⏱` est à gauche du bouton `👥 n`. Le bandeau tient sur **une seule ligne** (0.44.23) : 👥, votre indicatif, 🌐 la langue (0.44.29), PRENDRE LA MAIN, DÉCONNEXION, `👁 SUIVRE L'OPÉRATEUR`, puis STATS, la taille, FENÊTRE, INSTALLER et HELP à droite ; si la fenêtre est trop étroite, ce groupe passe sur une 2ᵉ ligne.

| Élément | Ce que c'est | Ce qu'il fait |
|---|---|---|
| `● Serveur` | Voyant de liaison entre votre navigateur et le serveur. | Vert = connecté. Rouge ou gris : vérifiez votre internet, la page se reconnecte toute seule. |
| `● Station` | Voyant de la page Station du PC de la station. | Vert = le PC de la station est en ligne. Pour les administrateurs, un clic ouvre le menu du TRX (section 17). |
| `● FTDX5000` | Le TRX en service (FTX-1, FTDX10, FT-710, FTDX101D / MP, FTDX5000, IC-7300 ou IC-7760). La liste des TRX est dans le menu **Station** (administrateurs). | Vert = le TRX répond par le CAT ; rouge = le TRX émet. |
| Cadre au centre (fond bleu nuit) | Logo, nom de la station et lieu. Les indicatifs de la station sont dans le titre de l'onglet du navigateur. | — |
| `👥 n` | Nombre de membres connectés. | Ouvre le volet **Opérateurs** : qui est là, qui a la main, discussion (section 10). Un point rouge signale un nouveau message. |
| Votre indicatif | Le compte avec lequel vous êtes connecté. | — |
| Deux cadres `UTC` · jour | Heure UTC (cadre cyan, celle du log, à la seconde) et date UTC avec le jour. Plus d'heure locale (0.44.27). | — |
| Nom et version (ex. « Ultimate Remote V.0.44.27 », 0.44.27) | Version de Remote Station installée sur ce serveur : à comparer avec celle d'une autre station, ou à donner quand on signale un problème. **Administrateurs** : un clic dessus cherche tout de suite une nouvelle version sur GitHub (« à jour », ou le bouton 🔔 Mise à jour apparaît). Sinon, le serveur cherche tout seul toutes les 15 minutes, et à chaque connexion d'un administrateur. | — |
| `Prendre la main` / `Libérer la main` | Grand bouton de pilotage, coloré selon l'état : **vert** qui pulse doucement = la main est libre ; **orange** = vous avez la main ; **ambre** (administrateur) = « Reprendre la main » à celui qui l'a ; **gris** = un autre membre a la main. | Vous devenez l'opérateur, ou vous rendez la main (section 6). |
| `DX Cluster ▾` | Liaison du TRX avec un cluster DX de la station (barre du carnet, juste à gauche de 🏆 Diplômes, 0.44.29 ; le menu s'ouvre vers le haut s'il manque de place). | Clic : choix de **dx.op0p.be** (Ultimate Cluster) ou **cluster.op0p.be** (CC-Cluster OP0P), ouvert dans sa propre fenêtre (à poser sur le 2ᵉ écran) ; s'il est déjà ouvert, sa fenêtre revient devant. Inscription DX CLUSTER en vert = un cluster de ce navigateur est connecté (« ● relié » dans le menu si vous avez la main ; sans la main, « ● ouvert, prenez la main » : ses spots ne calent le TRX qu'avec la main) ; jaune = aucun cluster ouvert. Sens unique : la liaison s'ouvre seulement depuis le dashboard (membre connecté) ; depuis la page du cluster, rien n'ouvre ni ne pilote le dashboard sans lui. |
| Menu `DX Cluster ▾` : « Vos spots… votre cluster telnet » | Sous les deux clusters web, la liste des clusters telnet (comme dans CC Cluster de VE7CC) : plus de 200 clusters, les belges en tête ; la case **Chercher** filtre la liste (indicatif, préfixe comme ON, DL, W…, ou adresse). Chaque membre choisit **son** cluster pour **ses** spots (carte de bande, pages des modes) ; ● vert = celui en service. Choix gardé par le serveur pour votre indicatif. | Par défaut : le cluster de la station. Les spots que vous envoyez partent toujours au cluster de la station. |
| Clic sur un spot de dx.op0p.be / cluster.op0p.be | Le TRX se cale sur la station. | Ouvrez le cluster dans une autre fenêtre (2ᵉ écran) **du même navigateur** que le dashboard. Un clic sur un spot : FT8 / FT4 / FT2, JT65, JTTY, WSPR → l'onglet du mode s'ouvre, le VFO A va sur la fréquence d'appel et la réception sur le signal ; RTTY → onglet RTTY, décodeur de l'émission sur le signal ; CW → onglet CW, VFO sur la station (CW-L sous 10 MHz, CW-U au-dessus) ; phonie (SSB, AM, FM) → VFO choisi (A ou B) et mode (LSB sous 10 MHz, USB au-dessus). L'indicatif passe dans Correspondant. Il faut avoir la main ; refusé pendant une émission. Le site du cluster doit être autorisé (`qsyOrigins` dans config.json) et servi en https. Un badge **Remote Station DX Cluster** (visible seulement pour les membres déjà connectés au dashboard dans ce navigateur), en haut de la colonne Alert / Show Only / Hide sur dx.op0p.be, en bas à droite ailleurs (ou dans un élément `id="rs-qsy-badge"` de la page) : DX CLUSTER en vert = dashboard ouvert avec la main, **orange** = dashboard ouvert sans la main, rouge = pas de dashboard ; après un clic, il indique « TRX calé sur le spot » ou ce qui manque. |
| `Auto 100 %` | Taille du dashboard. | **Auto** (conseillé) : le dashboard est dessiné pour un écran 1920 × 1080 ; sur un écran plus grand, il est agrandi dans la même proportion pour remplir l'écran, sans rien déplacer (2560 × 1440 : environ 130 % ; 4K 3840 × 2160 : 200 %). C'est la **hauteur** qui décide : un écran très large mais de 1080 de haut (2560 × 1080) reste à 100 %, la largeur en plus élargit la cascade et les fenêtres. Le haut du menu indique l'écran du PC et la taille choisie par Auto. Si Windows agrandit déjà l'affichage (Paramètres › Affichage › Échelle, souvent 125 % ou 150 % sur un écran 2560 × 1440 ou 4K), Auto en tient compte et n'ajoute que le complément : 125 % × 105 % ≈ 131 %, la même taille qu'un écran 2560 × 1440 à 100 % avec Auto à 133 %. Le menu permet aussi de choisir la taille soi-même, de **50 % à 200 %** : en dessous de 100 %, tout est plus petit et on en voit plus (utile sur un portable) ; les tailles plus grandes que l'écran (en gris) restent permises, mais la mise en page se serre et certaines colonnes défilent. Réglage gardé dans ce navigateur. Sur un écran plus petit que 1920, la mise en page s'adapte déjà toute seule ; `Ctrl` + `−` de Chrome peut aider. **Pages des modes** (0.43.43) : les pages CW, SSB, des modes numériques, le carnet en grand et la page Propagation suivent le même réglage, tout de suite, même déjà ouvertes (même navigateur). |
| `HELP` | Le manuel. | Ouvre cette page (français ou anglais selon votre navigateur). |
| `Déconnexion` | Fin de session. | Ferme la session et oublie ce navigateur. |

### Les zones de l'écran

1. **Colonne de gauche** : Antenne, RF front end (réception), Mode, Filtres, Station meters (mesures).
2. **Centre, en haut** : les deux écrans VFO (A / MAIN et B / SUB), la ligne **Step** (pas d'accord, choix du VFO, SPLIT…) et la ligne des **bandes**.
3. **Centre, en bas** : la ligne des onglets (sans titre au-dessus) : l'intitulé **MODES** (cadre jaune), puis FT8 · FT4 · FT2, SSB, RTTY, WSPR, JT65, JTTY, CW, SSTV (un clic sur un mode ouvre sa page : **TRX SSB**, **TRX CW**, ou **TRX DIGI** sur ce mode, avec en haut un bandeau de titre comme la page SSB : TX call, puis le nom de la page selon l'onglet, par exemple « ON4ABC - FT8/FT4/FT2 », « ON4ABC - RTTY », « ON4ABC - WSPR » (TX call, tiret, mode ; depuis la 0.43.8)… La fenêtre n'a plus d'onglets des modes (le mode se choisit dans le dashboard) : à leur place, comme sur la page SSB, `SYNCHRO` (nouveau clic : retour au mode), **TX CALL**, la **fréquence du VFO choisi** (VFO d'émission de la page en double réception, en rose pour le VFO-B), le mode (orange s'il ne convient pas : DATA attendu en FT8, CW en CW…), puis, comme en haut du dashboard, **👥 nombre de membres connectés** (liste au survol), votre indicatif et le bouton de la main (`PRENDRE LA MAIN` / `LIBÉRER LA MAIN` / « Main : indicatif ») — le même dans les pages TRX SSB et TRX CW —, puis l'état de la BF et du décodage avec l'heure UTC, juste à gauche de « RETOUR » ; avec la main, le TRX passe dans le mode ; chaque fenêtre — TRX SSB, TRX CW, TRX DIGI, carnet — se rouvre **à la place et à la taille** qu'elle avait à sa fermeture (le TRX DIGI descend en plus jusqu'en bas de l'écran : listes de messages et cartes de bande plus hautes), et défile avec la molette si elle est plus haute que l'écran), puis Logbooks (le dashboard s'ouvre sur le **carnet de trafic**, qui reste affiché pendant que les modes sont dans leurs pages), le bouton `Log QSO` et Synchro ; `👁 Suivre l'opérateur` est en haut, sous **PRENDRE LA MAIN** (0.44.9 : une ligne de gagnée sous les onglets ; STATS, taille, FENÊTRE, INSTALLER et HELP à droite de cette 2e ligne). À droite, la **carte de bande** (spots du DX cluster), dans tous les onglets de modes sauf SSTV.
4. **Page Propagation** (bouton **PROPAGATION** à droite de **LOG QSO**, 0.44.40 ; de la 0.44.30 à la 0.44.39 elle était au centre du dashboard) : la page s'ouvre dans sa propre fenêtre (à poser sur un 2ᵉ écran ; elle se rouvre à la même place, un nouveau clic la ramène devant) et passe par la connexion du dashboard (spots du cluster pour les ouvertures, les barres et la VHF ; recherche d'un indicatif ou d'un préfixe pour la prévision de trajet). Ouverte seule (favori), elle montre les indices et les calculs, sans les spots ; un locator se tape toujours. En haut : la carte Ultimate Remote (heure UTC, date) à gauche, le titre au centre (0.44.41). Le dashboard s'ouvre sur le carnet (0.44.39). Contenu : à la place du journal de la station, tout pour la propagation, calculé pour **votre locator** (case **LOCATOR** en haut, gardée dans ce navigateur ; vide = votre station). **Indices** : flux solaire, Kp, soleil à votre locator (lever, coucher, ligne grise), MUF de l'ionosonde la plus proche de vous, indice A, rayons X, Bz / Bt, vent solaire, échelles NOAA, bruit, taches, protons, aurore. **Bandes HF depuis votre locator** : pour chaque bande de 160 m à 6 m, **F2 3 000 km** (ouverte sous 85 % de la MUF, limite, fermée ; « absorbée le jour » pour les bandes basses en plein jour), **NVIS** (courte distance, sous foF2), prévision **hamqsl** du jour ou de la nuit chez vous, et les **ouvertures entendues près de chez vous** : par continent (EU, NA, SA, AF, AS, OC, AN), le nombre de stations différentes spotées ces 30 dernières minutes par des spotters à moins de 2 000 km de votre locator (plus c'est vert, plus il y en a). **Carte** : nuit et ligne grise, votre locator (étoile), cercles d'un et deux bonds F2 (3 000 et 6 000 km), MUF de toutes les ionosondes à jour (couleur selon la MUF, survol : foF2, âge de la mesure). **Courbes** : Kp des dernières heures et sur 7 jours, flux solaire et taches, MUF max, Kp max et indice A jour par jour. **VHF et ionosphère** : aurore, E sporadique, foF2, MUF, facteur M(3000)F2, champ géomagnétique, bruit. **Images** (rafraîchies tous les quarts d'heure, chargées depuis leurs sites) : le Soleil (NASA SDO, 193 Å et taches en lumière visible), l'aurore (NOAA) ; une image qui ne vient pas fait disparaître son cadre (0.44.35 ; l'absorption HF D-RAP, jamais affichée, est retirée). « F2 » et « NVIS » sont une estimation simple d'après l'ionosonde la plus proche ; « Page Propagation ↗ » ouvre la page complète. **Prévision de trajet HF** (0.44.31) : case **VERS** (un locator comme FN42, un indicatif ou un préfixe comme W, VK, ZS) ou un des boutons de destination (W1, W6, PY, ZS, JA, VK, ZL, UA9). Pour chaque heure UTC d'aujourd'hui : la **MUF** du trajet (vert), la **FOT** (85 % de la MUF, en tirets bleus) et la **LUF** estimée (rouge), puis une grille bande par heure : **vert** = bande conseillée (entre la LUF et la FOT), **orange** = possible (entre la FOT et la MUF, ou juste sous la LUF), la colonne jaune est l'heure actuelle. Au-dessus : distance, azimut (et long chemin), nombre de bonds F2, lever et coucher du soleil chez vous et là-bas. C'est une **estimation** (pas VOACAP) : foF2 tirée du nombre de taches et de la hauteur du soleil aux points de réflexion, recalée sur l'ionosonde réelle la plus proche quand il y en a une, facteur M de la géométrie du bond. **VHF près de chez vous** : les spots 6 m, 4 m, 2 m, 70 cm et 23 cm de la dernière heure dont le DX ou le spotter est à moins de 1 200 km de votre locator, avec la distance (lue dans les locators des commentaires, ex. JO20<ES>IN83) et le mode de propagation (ES, TROPO, MS, AURORA, EME… indiqué par le spotter, sinon « ES ? » ou « TROPO ? » d'après la distance). Liens vers la prévision tropo de William Hepburn et la carte DXMaps. **Lune** : position depuis votre locator (azimut, hauteur, visible ou non), lever et coucher, phase, distance, pertes EME à 144, 432 et 1296 MHz et l'écart par rapport au périgée. **Étoiles filantes** : les prochains essaims (pic, ZHR, « actif » pendant l'essaim) pour le meteor scatter (MSK144). Le titre de l'onglet du navigateur commence par **Ultimate Remote** sur toutes les pages (0.44.31). **Bandes depuis JO20** (0.44.33, les 4 premiers caractères de votre locator) : une barre par bande, de 160 m à 6 m. Bouton **Maintenant** : d'après les spots réels du DX cluster (skimmers compris) des 15 dernières minutes entre votre région (moins de 2 000 km) et le reste du monde, dans les deux sens (ce que les stations près de chez vous entendent, et les stations de chez vous entendues au loin) : **Large** (au moins 3 continents et 6 000 km), **Ouverte** (3 000 km ou plus), **Moyenne**, **Faible**, **Silence** (aucun spot, ce qui ne veut pas dire que la bande est fermée) ; la hauteur de la barre suit le nombre de stations et la distance, le survol donne le détail. Bouton **Prévision vers le DX** : pour l'heure actuelle, vers la destination choisie dans la prévision de trajet (case VERS) : **Excellente** ou **Bonne** (entre la LUF et la FOT, meilleure près de la FOT), **Possible** (entre la FOT et la MUF), **Faible** (juste sous la LUF), **Fermée**. Cyan = ouverte, jaune = moyenne, gris = rien. Le choix du bouton est gardé dans ce navigateur. **Disposition** (0.44.32) : les cadres s'emboîtent comme un mur de briques, chacun à la hauteur de son contenu, sans trou : les indices sur deux lignes équilibrées, puis les bandes et la carte côte à côte, la prévision de trajet et la VHF, puis la Lune, les étoiles filantes, les courbes et les images. La grille des bandes par heure prend toute la largeur du cadre.
5. **Colonne de droite** : RX audio (écoute), DSP (antiparasites), Accord (tuner), TX (PTT et puissance).
6. **🌐 Langue** (0.44.19) : bouton juste à gauche de `👁 SUIVRE L'OPÉRATEUR` (dashboard, page des modes, pages TRX SSB, CW et FreeDV, face avant ; dans le dashboard et la face avant : juste à droite de votre indicatif, 0.44.29). Au choix : **Français**, **English**, **Nederlands**, **Deutsch**, **Español**, **Italiano**. Le choix est gardé dans ce navigateur et suivi tout de suite par toutes les pages ouvertes ; HELP ouvre alors l'aide en anglais. **1re étape** : boutons, libellés, menus, titres de colonnes et textes d'exemple des cases sont traduits ; les bulles d'aide (au survol) et les messages restent en français pour l'instant. Les données (indicatifs, messages décodés, carnet) ne sont jamais traduites. Dictionnaire : `tools/i18n/*.tsv` (une ligne par texte : français, puis les 5 langues), à compléter puis `python3 tools/i18n/build.py`. **0.44.42** : traduits aussi le rappel du spectre BF (« Cliquez « 🔊 Activer BF TRX » »), le menu DX Cluster, les réglages des TRX (Niveau NB, Niveau DNR, Fréquence CONTOUR, Fréquence APF, Préampli…), les notes des modes numériques et toute la fenêtre « Configuration de carnets de trafic en ligne » ; le menu Synchronisation ▾ s'élargit pour garder chaque entrée sur une ligne. « Antenne » est le bon mot en néerlandais et en allemand. **0.44.43** : les **infobulles** (le petit texte qui apparaît quand la souris reste sur un bouton) sont traduites aussi : dashboard, VFO, voix, clé, propagation, carnet et pages des modes numériques. Les intitulés des colonnes du carnet sont plus grands, et une colonne n'est plus jamais plus étroite que son intitulé. **0.44.44** : traduits aussi les titres restés en anglais dans la version française (Station meters, RF front end, RF gain, IF shift, Step, Logbooks, Log QSO…) et les infobulles de la Carte DX, des pages TRX CW, TRX SSB, FreeDV, de la face avant et de la page Station.
7. Sous les onglets : la ligne **QSO** (la station contactée et ses reports ; le **TX call** est dans la barre du haut, à droite de DÉCONNEXION (0.44.34 ; le bouton SYNCHRO n'est plus sur le dashboard : il est sur la page TRX DIGI) ; un seul, celui du dashboard — 0.44.7 : le second « TX CALL » vide qui pouvait apparaître sous les onglets est supprimé), dans les onglets des modes et Synchro ; elle est masquée dans les onglets **Modes** et **Logbooks**, où la fiche du carnet (DÉTAILS QSO) donne l'indicatif et les reports.

- **Replier un cadre** : cliquez sur son titre (par exemple « DSP ») ; un deuxième clic le rouvre. Votre choix est retenu.
- **Fenêtre séparée** : le bouton `⧉` d'un cadre l'ouvre dans sa propre fenêtre (section 11).
- Sous la ligne des bandes, une ligne de messages affiche les confirmations et les refus (« Prenez la main… », « PTT refusé : … »).

<a id="main"></a>
## 6. Prendre et passer la main

- Une seule personne **a la main** (pilote le TRX) ; tout le monde voit et entend la même chose.
- `Prendre la main` (bandeau du haut) : possible si personne ne l'a. Le bouton devient `Libérer la main`.
- Si quelqu'un l'a déjà : ouvrez le volet `👥` et cliquez `Demander la main à …`. L'opérateur reçoit la demande (son volet s'ouvre) et peut cliquer `Passer la main à …`. Vous pouvez aussi lui écrire un message dans la discussion.
- **Équité** : si l'opérateur a la main depuis **45 min** et qu'un autre membre l'a demandée (demande valable 15 min), il est prévenu ; la main passe au demandeur **2 min** plus tard, jamais au milieu d'une émission (à la fin de celle-ci). Sans demande en attente, on peut garder la main aussi longtemps qu'on est actif (libérée après 15 min sans aucune action).
- **🔔 Mise à jour X.Y.Z** (administrateurs, en haut à droite, bouton jaune dont la cloche sonne) : une nouvelle version de Remote Station est publiée. Clic : les nouveautés, puis `Installer maintenant` — le VPS télécharge la version officielle, vérifie son empreinte et l'installe (station coupée environ une minute, membres prévenus) ; ensuite Ctrl+F5. La première fois, la mise à jour se fait à la main (voir le guide administrateur).
- **📊 STATS** (administrateurs, en haut à droite) : page des statistiques d'utilisation — **par opérateur** (temps avec la main et temps connecté, émission, sessions, jours, QSO, bandes et modes), **par indicatif** (TX call sous lequel on a émis : indicatifs de la station, le sien… — temps avec la main sous ce TX call (relevé depuis la 0.42.32), émission, nombre de QSO, jours, **opérateurs** qui l'ont utilisé avec leur nombre de QSO, bandes et modes des QSO, dernier QSO ; avec un opérateur choisi : seulement ses QSO), graphique par jour, carte jours de la semaine × heures (heure belge), journal des sessions (qui, quand, combien de temps, bandes, modes, TRX), export CSV pour Excel ; période et indicatif au choix. Relevé minute par minute dans `logs/usage-AAAA-MM.jsonl` ; avant cette version, durées estimées d'après le journal des prises de main.
- **Un compte, un opérateur** : votre compte peut être ouvert dans plusieurs onglets ou sur plusieurs appareils **du même réseau** (même adresse internet). Une connexion depuis une **autre adresse** ferme les sessions ouvertes ailleurs (elles devront retaper le mot de passe) et les administrateurs sont prévenus : ne prêtez pas votre compte.
- **Décompte** : à gauche du bouton `👥 n` des connectés, `⏱ 14:58` donne le temps restant avant que la main soit libérée (et la session fermée) sans aucune action ; chaque réglage ou émission le remet à 15 min ; orange sous 2 min, « ⏱ en émission » pendant une émission, « ⏱ TX auto FT » quand l'émission automatique FT est en service (TX activé, CQ, GUET), même en réception entre deux émissions (0.43.82), « ⏱ CW en cours » pendant un envoi CW. Quand un membre attend la main (équité), il devient un badge rouge `⏱ main → ON4XXX dans 1:45`.
- **En partant**, cliquez `Libérer la main`. Sans action pendant **15 minutes**, la main est libérée automatiquement.
- Le bouton du bandeau affiche `Main occupée` quand quelqu'un d'autre l'a, et `Prendre la main ici` si vous l'avez déjà dans un autre onglet ou un autre navigateur. Un administrateur voit `Reprendre la main` : il peut la reprendre en cas de besoin, après confirmation.
- Sans la main, les commandes sont grisées et un message rappelle « Prenez la main ».
- **Suivre l'opérateur** (pour une formation à distance) : bouton `👁 Suivre` juste après les onglets des modes numériques. Allumé (vert), votre écran affiche le même onglet que celui qui a la main (RTTY, FT8, CW…) et en change avec lui. Cliquer vous-même sur un autre onglet arrête le suivi ; un clic sur `👁 Suivre` le relance. Ce bouton n'apparaît pas chez celui qui a la main. Il s'enclenche **tout seul** quand vous arrivez alors qu'un autre membre a la main, et chaque fois qu'un autre membre prend la main ensuite.

<a id="trx"></a>
## 7. Piloter le TRX

Toutes les commandes de cette section demandent d'**avoir la main**, sauf l'écoute et le volume. Elles agissent sur le vrai TRX de la station et tout le monde voit le résultat. Certaines n'existent que sur un TRX : elles sont grisées ou absentes sur les autres. Quand un bouton est allumé (en couleur), la fonction est en service ; un clic l'éteint.

<a id="vfo"></a>
### 7.1 Les écrans VFO

En haut au centre, deux écrans : **VFO A (MAIN)** à gauche et **VFO B (SUB)** à droite. Ils ressemblent à l'afficheur du TRX.

| Élément | Ce qu'il montre | Ce qu'un clic (ou la molette) fait |
|---|---|---|
| `RX` | Vert : ce VFO est celui qu'on écoute. | Clic : ce VFO devient celui de réception (comme la touche MAIN / SUB du TRX ; pas sur l'IC-7300). |
| `TX` | Rouge foncé : l'émission partirait sur ce VFO. Rouge vif avec halo : émission en cours. | Clic sur le TX de l'autre VFO : SPLIT (on écoute sur un VFO et on émet sur l'autre, section 7.5). Clic sur le TX du VFO écouté : SPLIT coupé. |
| `BW 2.4K` | Largeur du filtre de réception de ce VFO. | **Molette** dessus : vers l'avant = plus large, vers soi = plus étroit, cran par cran parmi les largeurs que le TRX propose dans ce mode (sur les Yaesu : 300 Hz à 4 kHz en BLU, 50 Hz à 4 kHz en CW, RTTY et DATA). « FIX » en AM / FM (largeur fixe), « NAR » quand NARROW est enclenché (la molette est alors refusée, avec un message). IC-7300 : la molette passe de FIL1 à FIL2 et FIL3. Sur le VFO B (FTX-1, FTDX101) : largeur du côté SUB. |
| `SFT −40` et le petit filtre | Décalage du filtre (IF SHIFT, ou centre du TWIN PBT sur les Icom), à côté de `BW` au-dessus du S-mètre. Sous le S-mètre, à gauche de la fréquence, un petit graphique encadré de blanc, comme sur les Icom, montre la bande passante (en orange, bord bas rouge, bord haut bleu) autour de 1500 Hz (700 Hz en CW), sur une échelle fixe de 7 kHz comme l'IC-7300 (filtres étroits sous 1 kHz agrandis, AM 20 kHz) : sa largeur suit le BW et sa position le SFT, chacun indépendamment ; avec le TWIN PBT décalé, les deux filtres sont dessinés en trait rouge et bleu et l'orange est leur partie commune. En bas, en blanc gras, les bords bas · centre · haut en Hz. NOTCH enclenché : entaille en V bleue dans le filtre, repère ▼ au-dessus et sa fréquence (« N 1100 ») ; elle suit FRÉQ. NOTCH et la molette sur le badge NOTCH. **Molette** sur la case **BW** du dessin : largeur du filtre ; sur la case **SFT** ou sur le dessin : décalage (IF SHIFT ; Icom : les deux PBT) — les curseurs BW / IF SHIFT de la colonne de gauche suivent. Sur les Icom, le badge montre la largeur réelle « BW 2.8K » (au lieu de FIL1). À côté (ou en dessous si la place manque), un cadran à aiguille comme sur l'écran des TRX : échelles S (S1…S9 en blanc, +20…+60 en bleu), PO en watts (pleine échelle du TRX connecté), puis SWR ; la **molette** sur le cadran passe à l'écran suivant : S / PO / SWR → S / PO / COMP → S / SWR / ALC → Po / Id / Vd (en réception, l'aiguille montre alors la tension Vd) ; à côté, un 3ᵉ cadre **spectre BF** du son reçu (avec « 🔊 Activer BF TRX »), le filtre en rouge, le NOTCH (creux, trait et carré orange) et le CONTOUR (demi-cercle bleu), comme le petit cadre de l'écran du FTDX101 ; la **molette** sur ce spectre déplace le NOTCH (FRÉQ. NOTCH de la colonne de droite suit). Les trois cadres sont sur une ligne, à côté de la fréquence ou en dessous si la place manque ; un **clic** sur l'un d'eux (filtre, cadran ou spectre) l'**agrandit au milieu de l'écran** pour mieux voir, avec au-dessus un bandeau qui rappelle le VFO (« VFO A · MAIN » en vert, « VFO B · SUB » en rose), sa fréquence, son mode, sa bande et le nom du cadre (la molette y marche toujours) ; un nouveau clic dessus, un clic à côté ou Échap le remet à sa place ; l'aiguille suit le S-mètre en réception et la puissance en émission. Les échelles changent avec le TRX. | Réglage avec les curseurs BW / IF SHIFT de la colonne de gauche. Pour lui laisser la place, les chiffres de la fréquence sont un peu plus petits ; le graphique disparaît quand la fenêtre est étroite, et en FM. |
| **Cadran à aiguille** (trois échelles) | Molette : S / PO / SWR → S / PO / COMP → S / SWR / ALC → PO / Id / Vd ; clic : agrandi. **En réception**, l'aiguille rouge montre le **signal reçu** (S-mètre ; tension Vd sur l'écran PO / Id / Vd) ; **en émission**, elle disparaît et ce sont les **repères de niveau** de chaque échelle qui se lisent (depuis la 0.42.43) (petit triangle sous l'arc, de la couleur de son nom : S, PO, SWR, COMP, ALC, Id, Vd) : les mesures d'émission (PO, SWR, COMP, ALC, Id, Vd) se lisent en même temps. En réception, seul le repère Id reste (le S est montré par l'aiguille). |
| « TX VFO-A (MAIN) » / « TX VFO-B (SUB) » | Rappel du VFO sur lequel partirait l'émission : encadré orange, **fond orange plein quand le SPLIT est enclenché** ; le bouton **SPLIT** passe aussi sur fond orange, SPLIT en blanc gras. | — |
| MAIN / SUB · 20M | Côté du TRX et bande de ce VFO. | — |
| S-mètre (S1 … +60) | Force du signal reçu. Grisé sur le VFO qu'on n'écoute pas. | — (en émission, regardez Station meters). |
| Chiffres de la fréquence | La fréquence en MHz. Rouge pendant l'émission ; grisée si ce VFO ne sert ni à recevoir ni à émettre. | **Molette** sur un chiffre (vers l'avant = monter) ou **glisser** vers le haut / le bas (un pas tous les 14 pixels ; au doigt sur une tablette) : ce chiffre monte ou descend, des MHz jusqu'au dernier chiffre, le hertz ; les retenues se font toutes seules (7,099 → 7,100). **Simple clic sur un chiffre**, sans bouger : ce chiffre devient le **pas** de la ligne Step, des flèches ◀ ▶ et des touches `↑` `↓` (il est souligné). **Clic** ailleurs sur l'écran : ce VFO devient celui que règlent les flèches, le clavier et les bandes (sa lettre est soulignée). La fréquence reste toujours dans la couverture du TRX. |
| Mode (USB, DATA-U…) | Le mode de ce VFO. | Il se change dans le cadre **Mode** à gauche. |
| `RIT` | Décalage de la réception seulement. | Sur les deux VFO, **chacun le sien** (RIT, XIT, CLEAR et décalage indépendants) sur le FTX-1, le FTDX101 et le FTDX5000 — sur ces deux derniers, le TRX ne règle que le côté sélectionné : un clic sur RIT / XIT / CLEAR d'un VFO le sélectionne d'abord (MAIN ou SUB) ; si le TRX n'a qu'un clarifier (FTDX10, IC-7300…), celui du VFO B est le même que celui du VFO A. Clic : marche / arrêt. **Molette** sur la valeur affichée (+0.00 kHz) : ± 10 Hz, ± 100 Hz avec `Maj`. Utile si le correspondant dérive un peu. |
| `XIT` | Décalage de l'émission seulement. | Clic : marche / arrêt. Molette sur la valeur : comme RIT. Utile pour un petit split de quelques kHz. |
| `CLEAR` | — | Remet le décalage RIT / XIT à zéro. |
| `ATT` | Atténuateur d'entrée. | Clic : marche / arrêt. Pour une station locale très forte ou une bande saturée (le bruit baisse aussi). Grisé en 2 m / 70 cm. Sur le FTDX10 : OFF, 6, 12 ou 18 dB. |
| `IPO` / `AMP1` / `AMP2` | Préamplificateur (HF et 6 m). IPO = sans préampli. | Chaque clic passe au suivant. AMP1 / AMP2 aident sur les bandes hautes calmes (15, 10, 6 m) ; sur 80 / 40 m, IPO suffit en général. |
| `AMP` | Préampli en 2 m / 70 cm. | Clic : marche / arrêt. |
| `NB` | Noise blanker : antiparasite pour les bruits d'impulsions (moteurs, clôtures électriques). | Clic : marche / arrêt (le niveau se règle dans le cadre DSP). |
| `DNR` | Réducteur de bruit numérique (souffle). | Clic : marche / arrêt ; niveau dans le cadre DSP. |
| `NOTCH` | Filtre manuel qui creuse une fréquence (un sifflement). | Clic : marche / arrêt ; sa fréquence se règle dans le cadre DSP. |
| `DNF` | Notch automatique : supprime tout seul les porteuses qui sifflent. | Clic : marche / arrêt. À éviter en CW et en modes numériques (il peut supprimer le signal utile). |
| `NAR` | Filtre étroit (NARROW). Enclenché, le TRX impose sa largeur étroite : le curseur BW du cadre Filtres est grisé et affiche « NARROW ✕ ». | Clic : marche / arrêt. Un clic sur « NARROW ✕ » du cadre Filtres le coupe aussi et rend le curseur BW. |
| `AGC AUTO` | Rappel du réglage d'AGC. | Il se change dans RF front end (pas de clic sur ce badge). |
| `RFG 80` | Rappel : le RF GAIN est baissé (ici à 80 %). Absent quand il est au maximum. | Se remonte avec le curseur RF GAIN du cadre RF front end. |
| `LOCK` | La face avant du TRX au club est verrouillée. | Se coupe avec `LOCK` de la ligne Step. |

> [!TIP]
> **Les badges cliquables (ATT, IPO / AMP, NB, DNR, NOTCH, DNF, NAR)**
> - **Gris** = fonction coupée ; **en couleur** = en service (vert pour ATT et préampli, orange pour NB, DNR, NOTCH, DNF, bleu pour NAR). Au survol, le badge s'éclaircit et se cerne de pointillés, sans changer de couleur : on voit son état sous la souris.
> - **Un seul clic** suffit : le nouvel état s'affiche aussitôt, puis la relecture du TRX le confirme dans la seconde. Si le badge revient à l'état d'avant, le TRX a refusé (fonction sans effet dans ce mode, par exemple) : le message sous les bandes le dit.
> - **Molette de la souris** sur `NB`, `DNR` (ou NR) : change leur niveau (affiché dans le badge, « NB 5 », et dans « Niveau NB / DNR » de la colonne de droite) ; sur `NOTCH` : la fréquence du notch. Il faut avoir la main.
> - Il faut avoir la main ; refusé pendant une émission. Au survol, une bulle rappelle le nom du réglage et ce que fait le clic.
> - NB et DNR : le clic allume au dernier niveau utilisé (ou au milieu) et éteint ; le niveau exact se règle dans le cadre DSP. IPO / AMP1 / AMP2 et ATT à plusieurs crans (FTDX10, FTDX101 : 6 / 12 / 18 dB) : chaque clic passe au cran suivant.

> [!TIP]
> **FTX-1 : les deux côtés MAIN et SUB**
> - L'écran du VFO B règle NB, DNR, NOTCH, DNF et NAR du côté SUB.
> - ATT et préampli sont propres à chaque côté, mais le TRX ne les donne que pour le côté actif : un clic sur ceux de l'autre VFO fait passer le TRX de ce côté 2 à 3 s, sans émettre, puis revenir. Tant qu'ils n'ont jamais été lus, ils affichent « ? ».
> - Les cadres RF front end, Filtres et DSP règlent le **VFO choisi** avec les touches `VFO A` / `B` (ou MAIN / SUB), comme les modes : leur titre indique « A · MAIN » ou « B · SUB ». Sur le FTDX101 et le FTDX5000, choisir B règle le côté SUB sans changer le côté actif du TRX (MAIN reste allumé) ; sur le FTX-1, ils suivent le côté actif du TRX.
> - **FTDX101D / MP** (vrai double récepteur) : l'écran du VFO B règle directement le côté SUB (ATT, IPO / AMP, NB, DNR, NOTCH, DNF, NAR, BW), sans changer de côté ni d'état du TRX.
> - **FTDX5000** (vrai double récepteur aussi) : même principe que le FTDX101 pour le VFO B ; `DUAL RX` écoute MAIN et SUB ensemble. Le SPLIT est l'émission sur l'autre VFO (le TRX n'a pas de commande SPLIT à part). Préampli IPO1 / AMP1 / AMP2 / IPO2, puissance 5 à 200 W. Pas encore : CONTOUR / APF, macros CW au clavier, double décodage des modes numériques (le son ne vient que d'un récepteur).
> - **IC-7760** (en essai, deux vrais récepteurs) : MAIN = VFO A, SUB = VFO B, comme le FTDX101. `DUAL WATCH` écoute MAIN et SUB ensemble, `MAIN` / `SUB` choisit le récepteur du grand bouton, `A ⇄ B` échange MAIN et SUB, `A = B` les égalise ; le SPLIT émet sur le SUB. Chaque récepteur a ses réglages (badges sous chaque VFO) : FIL1 / FIL2 / FIL3 et largeur, PBT, ATT (3 à 45 dB), P.AMP1 / P.AMP2, AGC, NB, NR, NOTCH, AUTO NOTCH, antenne ANT 1-4 ; S-mètre de chaque côté ; puissance 5 à 200 W. Le scope du TRX (MAIN) va vers la page, la CW passe par le manipulateur du TRX. À vérifier au premier essai : puissance en watts, son USB (une voie ou MAIN | SUB en stéréo). Page face avant : **/ic7760**.

<a id="step"></a>
### 7.2 Ligne Step et ligne des bandes

Sous les écrans VFO.

| Commande | Ce qu'elle fait | Quand s'en servir |
|---|---|---|
| `1 Hz` … `100 kHz` (Step) | Choisit le pas des flèches ◀ ▶ et des flèches `↑` `↓` du clavier ; le chiffre correspondant de l'écran VFO est souligné. Un simple clic sur un chiffre d'un écran VFO choisit aussi le pas. Réglage gardé dans votre navigateur. | 100 Hz à 1 kHz pour chercher en BLU ; 10 Hz pour un réglage fin, 1 Hz pour le plus fin (RTTY, modes numériques, battement nul en CW) ; 10 à 100 kHz pour traverser une bande. |
| `A` / `B` (VFO) | Choisit le VFO que règlent les flèches et les bandes. Sur le FTX-1, fait aussi passer le TRX sur ce côté (comme MAIN / SUB). | Pour travailler sur le VFO B. |
| `◀` `▶` | Descend / monte la fréquence d'un pas. | Recherche pas à pas. |
| `MAIN` / `SUB` | Côté actif du TRX (réception et émission ensemble), comme la touche de la face avant, sans émission. Prend 1 à 2 secondes. **FTX-1 : seulement en double réception (DUAL RX, un VFO en 144 / 430 MHz).** En réception simple, le dashboard refuse : le TRX est passé en émission (constaté au club les 24 et 25/10). Pour écouter la fréquence du VFO B en HF : `A ⇄ B`. Un administrateur peut l'autoriser pour des essais (`ftx1SubSingle`). | FTX-1 : écouter et émettre sur le VFO B. |
| `SPLIT` | Émettre sur l'autre VFO que celui qu'on écoute. | Expéditions DX (section 7.5). |
| `TXW` | **Maintenir** le bouton (ou la touche `W`) : on écoute la fréquence d'émission ; relâcher = retour sur le DX. Les VFO sont remis en place tout seuls (aussi après 15 s ou si la liaison se coupe). Le PTT est refusé tant que TXW est enfoncé. | En SPLIT, pour écouter le pile-up et trouver un trou. |
| `DUAL RX` | FTX-1 : double réception (MAIN et SUB entendus ensemble) ou réception simple. Le FTX-1 refuse la double réception avec les deux VFO en HF / 50 MHz, même sur la même bande (essayé au club : 20 m + 15 m, puis 7,074 + 7,090 MHz) ; il faut qu'un des VFO soit en 144 / 430 MHz. Le bouton est alors grisé (explication au survol). Pour suivre deux stations d'une même bande HF : les deux décodeurs de l'onglet RTTY. | Surveiller deux fréquences. En modes numériques, coupez-le pour ne décoder que le côté actif. |
| `A → B` / `B → A` | Recopie la fréquence et le mode d'un VFO sur l'autre. | Préparer un SPLIT. |
| `A ⇄ B` | Échange les deux VFO. | Passer rapidement d'une fréquence à l'autre. |
| `LOCK` | Verrouille les boutons de la **face avant du TRX au club**. Le dashboard reste utilisable. Sur le FTDX101, il agit sur le **VFO choisi** (VFO A / MAIN ou VFO B / SUB) : chacun a son propre LOCK. | Pour qu'une personne au club ne dérègle rien pendant votre trafic. |
| **Bands** : `160M` … `70CM` | Change de bande, sur le VFO choisi (A / B) : le FTX-1 et le FTDX101 reprennent la dernière fréquence et le dernier mode utilisés sur cette bande (comme leur touche BAND) ; le FTDX10 et l'IC-7300 vont sur la fréquence habituelle de la bande (ex. 7,100 MHz en LSB, 14,200 MHz en USB). Seules les bandes du TRX branché sont proposées : `4M` (70 MHz) avec le FTDX10, le FTDX101 et l'IC-7300, `2M` et `70CM` seulement avec le FTX-1. La bande en cours est en surbrillance. Le petit `⧉` dans le coin en haut à droite du cadre l'ouvre dans une fenêtre séparée. | Changer de bande. Un rappel « **TUNE obligatoire** » clignote ensuite à droite jusqu'au prochain TUNE. |
| `Mode auto` | Vert = en service. Quand le VFO entre dans une autre portion de la bande (touche de bande, molette, flèches), le TRX prend le **mode du plan de bande IARU Région 1** : CW dans la portion CW, DATA-U dans la portion des modes numériques et sur les fréquences FT8 / FT4 / WSPR / JT65 / JTTY et SSTV (ex. 7,074, 14,230), phonie en **LSB sous 10 MHz** et **USB au-dessus** (USB sur 60 m), FM en haut du 10 m, en 2 m et en 70 cm. Exemple sur 20 m : 14,000–14,070 CW, 14,070–14,099 DATA-U, 14,101–14,350 USB, sauf 14,227–14,236 (SSTV) en DATA-U. **Votre choix l'emporte** : un mode choisi à la main reste tant que vous restez dans la même portion (USB sur 14,004 par exemple) ; un onglet numérique ou un spot du cluster impose aussi le sien. Balises et segments mixtes : rien ne change. Un clic coupe ou remet ce réglage (gardé dans votre navigateur). | Laisser en service : on arrive toujours dans le bon mode. |

**BANDES et STEP sur une ligne** (0.44.38) : sur un écran large, la ligne passe en une seule ligne, au besoin avec des boutons un peu plus étroits (50 px) ; le rappel de changement de bande ne prend plus de place (il est posé sur le bord du cadre).

**BANDES au-dessus de STEP** (0.44.36) : la ligne **BANDES** vient en premier, la ligne **STEP** dessous ; les boutons des bandes et des pas ont les mêmes caractères (blanc gras) et la même largeur, alignés sous les intitulés. Sur un écran très large, les deux lignes se suivent sur une seule ligne (BANDES puis STEP).

**STEP et BANDES sur une ligne** (0.44.35) : le bandeau qui était à droite des lignes Step et Bandes est retiré ; quand l'écran est assez large, la ligne **BANDES** (160M … 70CM, MODE AUTO) prend sa place, à droite de LOCK, et le cadre ne fait plus qu'une ligne (plus de place pour l'onglet du centre). Sinon, BANDES reste sous STEP. Les indices (SFI, Kp…) et les barres « Bandes depuis JO20 » sont dans la propagation (bouton PROPAGATION) ; les indices restent aussi dans le titre des pages TRX DIGI, SSB et CW.

**Propagation et météo spatiale** (depuis la 0.43.0 ; sur le dashboard jusqu'à la 0.44.33, maintenant dans la propagation (bouton PROPAGATION) et dans le titre des pages des modes) : une tuile par mesure, avec une pastille **verte** (bon), **orange** (moyen) ou **rouge** (mauvais), dans l'ordre : flux solaire (SFI), indice Kp en temps réel, **lever et coucher du soleil en UTC (GMT)** au locator de la station (pastille verte de jour, orange pendant la ligne grise, grise la nuit ; aube et crépuscule civils au survol), **MUF** mesurée par l'ionosonde la plus proche à jour (**Dourbes** en premier ; nom et distance au survol ; bond de 3 000 km : MUF = foF2 × facteur M(3000)F2, les deux au survol ; « Jusqu'au 20 m » = bande la plus haute qui passe), indice A, rayons X, champ Bz / Bt, vent solaire, échelles NOAA (R : coupure radio, S : protons, G : orage), bruit de fond, taches solaires, protons, aurore — celles qui ne tiennent pas en largeur sont cachées. Le même bandeau est dans les fenêtres **TRX DIGI**, **TRX SSB** et **TRX CW**, sur la ligne du titre, à droite (depuis la 0.43.5 ; titre en plus grand, sur fond bleu nuit depuis la 0.43.6). Détail au survol ; mise à jour toute seule toutes les 5 minutes (NOAA SWPC, KC2G / GIRO) et toutes les 30 minutes (hamqsl.com). **Clic** : la **page Propagation** (adresse **/prop**, fenêtre à part) : toutes les tuiles en grand, le Kp des dernières heures et des 7 derniers jours, l'évolution jour par jour (SFI, taches, MUF max, Kp max, indice A ; relevée par le serveur, gardée 120 jours), les conditions HF par bande (jour / nuit), la VHF et la foF2.

**Horloges** (0.43.26) : les pages des modes (CW, SSB, numériques), le carnet en grand et la page Propagation ont, à côté de leur titre (pages des modes : juste après le titre, à la place de l'ancien sous-titre « Remote Station · … », 0.43.35), la même carte que le bandeau du dashboard (0.43.34) : logo, « Ultimate Remote » et la version (0.44.27), puis les cadres `UTC` (heure du log) et le jour avec la date UTC. Sur une fenêtre étroite, le nom puis le logo s'effacent et seules les horloges restent.

**Déconnexion depuis une page des modes** (0.43.39) : dans les pages CW, SSB et des modes numériques, le bouton rouge `DÉCONNEXION` est à droite de `PRENDRE / LIBÉRER LA MAIN`. Il libère la main, déconnecte le dashboard (retour à l'écran de connexion, mot de passe demandé la prochaine fois) et ferme la page. Pensez à vous déconnecter en fin de trafic, même si vous êtes sur une page des modes.

La ligne grise sous les bandes rappelle les gestes utiles ; la ligne de messages juste en dessous affiche les confirmations et les refus.

**Zoom de la fenêtre des modes numériques** : Ctrl + / Ctrl − / Ctrl 0 (ou Ctrl + molette) agrandissent ou réduisent cette fenêtre seule, sans toucher à la face avant ni au dashboard (réglage gardé pour la fenêtre).

<a id="gauche"></a>
### 7.3 Colonne de gauche

**Antenne**

| Commande | Ce qu'elle fait |
|---|---|
| `ANT 1` / `ANT 2` | Choisit la prise d'antenne de l'ampli SPA-1 (FTX-1), ou ANT 1 / ANT 2 / ANT 3 sur le FTDX101. Refusé pendant une émission. Le FTDX10 et l'IC-7300 ne permettent pas ce choix à distance (boutons grisés). Après un changement d'antenne, refaites un TUNE. |
| **Commutateur** : `1 …` à `6 …` (0.44.80) | Seulement si le club a un **commutateur d'antennes externe** réglé sur la page Station (carte relais, Antenna Genius 4O3A ou clone) : un bouton par antenne, avec son nom ; à droite de « Commutateur », l'antenne en service. Il faut avoir la main ; refusé pendant une émission. Pendant le changement, le bouton choisi clignote et l'émission est bloquée (une seconde au plus). `RX` devant le nom = antenne de **réception seule** : l'émission est refusée tant qu'elle est en service. « ⚠ en défaut » : le dernier changement a raté (position incertaine) ; l'émission reste bloquée jusqu'à un nouveau choix d'antenne. Après un changement d'antenne, refaites un TUNE. |

**RF front end** (l'entrée du récepteur)

| Commande | Ce qu'elle fait | Conseil |
|---|---|---|
| **RF GAIN** | Sensibilité du récepteur (0 à 100 %). | Laissez au maximum en général ; baissez-le si une bande est très bruyante ou si une station proche sature. |
| **AGC** `OFF` `FAST` `MID` `SLOW` `AUTO` | Commande automatique de gain : vitesse à laquelle le récepteur baisse le volume après un signal fort. | AUTO convient presque toujours. FAST en CW, SLOW en BLU. OFF à éviter (son très fort et distordu). |
| Préampli, ATT | Comme les badges de l'écran VFO (section 7.1). | — |

**Mode**

| Bouton | Utilisation |
|---|---|
| `LSB` / `USB` | Phonie BLU : LSB sous 10 MHz (160, 80, 40 m), USB au-dessus (20 m…). |
| `CW-L` / `CW-U` | Morse. Les deux s'emploient ; le dashboard choisit tout seul **CW-L sous 10 MHz** et **CW-U au-dessus** quand il change lui-même le mode (spot du DX cluster, carte de bande, liste de fréquences de l'onglet CW), comme LSB / USB en phonie. |
| `RTTY-L` / `RTTY-U` | RTTY décodé par le TRX lui-même. Pour le RTTY du dashboard, utilisez DATA-U. |
| `DATA-L` / `DATA-U` | Modes numériques par la carte son du TRX : **DATA-U** pour FT8, FT4, FT2, RTTY, JTTY, WSPR, JT65, SSTV du dashboard. |
| `PSK` | PSK31 décodé par le TRX. |
| `AM` / `AM-N`, `FM` / `FM-N`, `DATA-FM` | Modulation d'amplitude, de fréquence (N = étroit), numérique en FM (relais, packet…). |
| IC-7300 : `CW` / `CW-R`, `RTTY` / `RTTY-R`, `USB-D` / `LSB-D`, `AM-D`, `FM-D` | Noms Icom : CW = CW-U, CW-R = CW-L (inversé) ; **USB-D** remplace DATA-U pour les modes numériques du dashboard. |

La pastille du titre (**A · MAIN**, **B · SUB**, ou **A** / **B** sur un TRX sans SUB) indique quel VFO change de mode : celui choisi avec A / B, comme dans les cadres Filtre et DSP.

**Filtres**

| Commande | Ce qu'elle fait | Conseil |
|---|---|---|
| **BW** (WIDTH) | Largeur du filtre de réception. FTDX101 : jusqu'à 4,0 kHz, et tout en bas de l'échelle **« défaut »** (badge « BW DEF ») : le TRX reprend sa largeur par défaut et son indicateur WIDTH s'éteint. | BLU : 2,4 à 2,7 kHz ; CW : 300 à 500 Hz ; FT8 : 3 kHz (toute la bande audio). |
| **ROOFING** (FTDX101D / MP) | Filtre de toit (R.FIL du TRX) : 12k, 3k, 1.2k, 600, 300 Hz. 1.2k et 300 seulement si le filtre optionnel est monté. Comme BW, il règle le VFO indiqué dans le titre du cadre (A · MAIN ou B · SUB). | 12k ou 3k en BLU et en numérique ; 600 ou 300 en CW pour résister à une station forte toute proche. |
| **IF SHIFT** | Fait glisser la bande passante vers le haut ou le bas sans changer de fréquence. | Écarter une station gênante d'un côté. Remettez à 0 ensuite. |
| `CONTOUR` | Correcteur de tonalité qui atténue une partie du son. | Rendre une voix plus lisible. |
| `APF` | Filtre audio de pointe, en CW seulement. | Faire ressortir un signal CW faible. |
| `NARROW` | Filtre étroit : il s'allume et se coupe avec le badge `NAR` de l'écran VFO. Enclenché, le TRX impose sa largeur étroite : le curseur BW est grisé et affiche `NARROW ✕` (explication au survol) ; un clic sur `NARROW ✕` coupe NARROW et rend le curseur BW. | Bande encombrée. Si BW est grisé sur un VFO et pas sur l'autre, c'est que NARROW est enclenché de ce côté. |
| IC-7300 : **FILTRE**, **PBT** | FIL1 / FIL2 / FIL3 (large, moyen, étroit) et Twin PBT (rétrécir par les deux bords). | — |

**Station meters** (mesures, surtout utiles en émission)

| Mesure | Signification | Valeur normale |
|---|---|---|
| RX / TX | État du TRX ; à droite, durée de l'émission en cours. | — |
| **Po** | Puissance émise (watts). | Celle réglée dans le cadre TX. |
| **SWR** | Accord de l'antenne. | Sous 1,5 ; au-delà de 2,5, l'émission est coupée. |
| **ALC** | L'émetteur est-il poussé trop fort ? | Modes numériques : le plus bas possible (idéalement 0). Phonie : un peu d'ALC sur les pointes. |
| **Id** / **Vd** | Courant et tension de l'étage final. | Pour les responsables (surveillance). |
| **COMP** | Compression du processeur de modulation (phonie). | Quelques dB quand PROC est en service. |
| **S** | S-mètre du côté actif. | — |

<a id="droite"></a>
### 7.4 Colonne de droite

**RX audio**

| Commande | Ce qu'elle fait | Pour qui |
|---|---|---|
| `🔊 Activer BF TRX` | Fait entendre le son du récepteur dans votre navigateur. Un deuxième clic coupe. | Vous seul (pas besoin de la main). |
| `🎧 STÉRÉO` | TRX à deux récepteurs (FTDX101…), en DUAL RX : VFO A (MAIN) dans l'oreille gauche, VFO B (SUB) dans l'oreille droite ; éteint : les deux mélangés. Le spectre BF de chaque écran VFO montre son propre récepteur. Même réglage que STÉRÉO de la page SSB. | Vous seul. |
| **Volume** | Volume de votre écoute (0 à 150 %). | Vous seul. |
| **AF LEVEL** | Volume du haut-parleur du TRX au club. | Tout le monde (avec la main). N'influence pas votre écoute ni les décodeurs. |
| **SQUELCH** | Silencieux : coupe le son tant qu'aucun signal ne dépasse le seuil. | Tout le monde. Utile en FM ; laissez-le à 0 en HF et en numérique, sinon les décodeurs n'entendent plus rien. |
| « ⚠ Plus de son du TRX sur le PC du club » | Alerte orange : depuis 45 s, la page Station ne reçoit plus de son du TRX alors qu'il est connecté (carte son USB du TRX figée). | Tout le monde la voit. ON6DP et ON4LUC ont le bouton `Relancer la carte son` (section 18). Elle disparaît dès que le son revient. |

**DSP** (traitement du signal)

| Commande | Ce qu'elle fait |
|---|---|
| **NB** | Niveau de l'antiparasite (OFF, puis 1 à 10). Commencez bas et montez jusqu'à ce que les claquements disparaissent. |
| **DNR** | Niveau du réducteur de bruit (OFF, puis 1 à 10 ; jusqu'à 15 sur le FTDX10). Trop haut, la voix devient « métallique ». |
| `NOTCH` + **Fréq. NOTCH** | Allume le notch manuel et règle sa fréquence (10 à 3200 Hz) : tournez jusqu'à ce que le sifflement disparaisse. |
| `DNF` | Notch automatique. |

**Accord (tuner)**

| Commande | Ce qu'elle fait |
|---|---|
| `TUNER` | Met en service ou hors service la boîte d'accord (celle du SPA-1 pour le FTX-1). Elle est remise en service toute seule à la connexion du TRX et à chaque changement de bande HF / 6 m. |
| `TUNE` | Lance l'accord : le TRX émet une porteuse quelques secondes, le tuner cherche le meilleur réglage. **Obligatoire après un changement de bande** ; vérifiez ensuite le SWR. Le rappel « ⚠ Changement de bande : TUNE obligatoire… » s'affiche **5 secondes**, en rouge gras clignotant, posé sur le bord haut du cadre BANDES / STEP (0.44.38) ; « ⛔ TUNE sans accord (HI-SWR) : émission bloquée » reste affiché tant que l'émission est bloquée. TUNE compte comme une émission : il faut avoir la main et l'émission autorisée. |

**TX**

| Commande | Ce qu'elle fait |
|---|---|
| Voyant `RX` / `TX` | État réel du TRX (vert en réception, rouge en émission). |
| `PTT` | **Maintenir** pour émettre (ou la barre `Espace`) ; relâcher = retour en réception. Le petit texte en dessous dit pourquoi le PTT est indisponible (« Prenez la main pour émettre »…). |
| **Puissance** `−` `+` | Baisse ou monte la puissance du TRX, d'un pas par clic : 5 W (0,5 W sur le FTX-1 sans l'ampli SPA-1). Plages : FTX-1 0,5 à 10 W seul, 5 à 100 W avec le SPA-1 ; FTDX10, FTDX101D et IC-7300 5 à 100 W ; FTDX101MP 5 à 200 W. Votre limite de licence est affichée en dessous (ON2 : 100 W, ON3 : 25 W) ; au-delà, la puissance est ramenée automatiquement. **Licence ON3** : émission seulement sur 80, 40, 30, 20, 15, 10 m, 2 m et 70 cm (refusée sur 160, 60, 17, 12, 6 et 4 m, avec la raison affichée) ; la réception reste libre partout. |
| **Fréquence CONTOUR / Fréquence APF** | Cadre **FILTRES**, sous les boutons CONTOUR et APF : fréquence du contour (10 à 3200 Hz, FTDX5000 : 100 à 4000 Hz) et de l'APF (en CW). Suit le VFO sélectionné (MAIN / SUB). |
| **Gain micro** | Dans la page **TRX SSB**, cadre **MICRO DU TRX** (avec PROC, MIC EQ, niveau PROC et VOX). Niveau du **micro du club** en phonie (menu MIC GAIN du TRX). La phonie à distance a son propre niveau (page Station, « Niveau phonie à distance »). Grisé quelques secondes à l'ouverture, le temps que le TRX donne sa valeur. |
| `PROC` + **Niveau PROC** | Processeur de modulation (compresseur) : la voix « porte » mieux dans le bruit. Niveau modéré, sinon la modulation est désagréable. Sur l'IC-7300 : COMP. |
| `MIC EQ` (FTDX10, FTDX101) | Met en service ou coupe l'égaliseur paramétrique du TRX (réglé avec `TRX EQ`). |
| `VOX` | Émission déclenchée par la voix : peut seulement être **coupé** à distance, jamais activé. |
| **SSB CONFIGURATION** | Phonie à distance (section 4.2) : `Configuration micro` (votre micro vers le TRX ; point vert = actif ; nouveau clic = coupé), `TRX EQ` (menus PRMTRC du TRX, votre profil), choix du micro et type reconnu, barre de niveau (restez dans le vert, jamais **SAT**), `MICRO EQ` (égaliseur de votre micro dans le navigateur), ligne d'état, `🎧 MONITORING` (au casque) et son **Volume** (0 à 300 %, sans effet sur ce qui part vers le TRX). |

<a id="split"></a>
### 7.5 Trafic en SPLIT (émission et réception sur deux fréquences)

Le SPLIT sert surtout pour une **expédition DX** qui écoute ailleurs que sur sa fréquence (« UP 5 », « listening 14 200 to 14 210 »). On **écoute le DX sur le VFO A** et on **émet sur le VFO B**.

1. Réglez le **VFO A** sur la fréquence du DX, dans le bon mode. Vérifiez que `RX` est vert sur le VFO A.
2. Cliquez `A → B` : le VFO B prend la même fréquence et le même mode.
3. Réglez la **fréquence d'émission sur le VFO B** avec la molette sur ses chiffres, par exemple +5 kHz pour « UP 5 ». Sur le FTX-1, la molette sur le VFO B ne change pas le côté écouté : vous restez sur A.
4. Cliquez `SPLIT` (ou `TX` sur l'écran du VFO B). Le voyant **TX** et le cadre lumineux passent sur le VFO B ; le rappel indique « Émission sur B ».
5. Écoutez le DX sur A ; **maintenez TXW** (ou `W`) pour écouter le pile-up sur votre fréquence d'émission. Pour l'appeler, **PTT** : l'émission part sur le VFO B (chiffres en rouge). En relâchant, retour en réception sur A.
6. Pour finir : cliquez de nouveau `SPLIT` (ou `TX` du VFO A). Le voyant TX revient sur A.

> [!TIP]
> **Bon à savoir**
> - Règle des TRX : sans SPLIT on émet sur le VFO où l'on écoute ; avec SPLIT, sur l'autre.
> - **FTX-1** : le SPLIT est géré par le dashboard, par échange des VFO. Au PTT, la page Station échange A et B sur le TRX (A ⇄ B), émet du côté actif sur la fréquence et dans le mode du VFO d'émission, puis, une fois la réception confirmée, remet les VFO en place. Sur l'écran du TRX, les fréquences s'échangent pendant l'émission : c'est normal ; le dashboard, lui, montre les VFO à leur place. Un appui très court (moins d'un quart de seconde) n'émet pas. Un SPLIT mis sur la face avant est suivi par le dashboard.
> - La fréquence **réellement émise** (VFO B, XIT compris) est contrôlée : hors des bandes autorisées, le PTT est refusé.
> - Petit écart (quelques kHz) : `XIT` sur le VFO A suffit, sans SPLIT.
> - En **FT8 / FT4 / FT2**, inutile de mettre SPLIT : l'émission se place dans la bande audio avec le repère TX de la cascade (clic droit).
> - Coupez le SPLIT en fin de pile-up : sinon, le prochain opérateur émettrait sur le VFO B sans le savoir.

<a id="ecoute"></a>
## 8. Écouter

- Cadre **RX audio** → `🔊 Activer BF TRX`, puis réglez votre **Volume**. Tout le monde peut écouter, même sans la main.
- Le son arrive avec un petit retard (une fraction de seconde) : c'est normal sur internet.
- **Émission numérique** (FT8, FT4, RTTY…, 0.43.83) : le son de la bande est coupé dès que le signal est parti (retard de l'audio compris) et revient à la fin de l'émission. Avant, on entendait encore la bande au début du cycle d'émission.
- Si rien ne s'entend : vérifiez le volume de votre PC, puis le voyant Station. La page Station du club doit avoir l'audio activé (section 18). Le message sous le bouton indique ce qui manque.
- **AF LEVEL** et **SQUELCH** agissent sur le TRX lui-même, pour tout le monde.
- Plus de son, cascade muette avec seulement un ronflement tout à gauche, et l'alerte orange « Plus de son du TRX » : la carte son USB du TRX s'est figée. Un responsable la relance à distance (bouton `Relancer la carte son`), sinon il faut éteindre et rallumer le TRX au club (section 18).

<a id="emission"></a>
## 9. Émettre et sécurités

1. **Avoir la main** et un compte autorisé à émettre (les écouteurs ONL ne peuvent pas).
2. Être dans une **bande autorisée** pour votre licence.
3. Après un changement de bande : `TUNE`, puis vérifier le **SWR**. Un rappel clignote à droite de la touche 70CM jusqu'au TUNE (en 2 m et 70 cm, pas de tuner : seulement « vérifiez le SWR »). Le tuner du SPA-1 ne travaille qu'en HF et 6 m, et l'ampli doit être allumé.
4. Régler la **puissance** (cadre TX).
5. Émettre : `PTT` maintenu (ou `Espace`), ou les boutons d'émission des modes numériques.

> [!WARNING]
> **Sécurités automatiques** (impossible de les contourner depuis le dashboard) :
> - Émission seulement dans les bandes autorisées, vérifiée sur la fréquence réellement émise (SPLIT et XIT compris).
> - Durée maximale d'une émission : **120 s**, puis coupure ; relâchez le PTT avant de réémettre.
> - Coupure immédiate si vous perdez la liaison, si le PC du club perd internet ou si la page Station se ferme.
> - **ROS** supérieur à 2,5:1, ou **HI-SWR** signalé par le TRX : émission coupée et PTT refusé sur cette fréquence (± 25 kHz) jusqu'à un TUNE réussi. Le bouton `TUNE` reste, lui, toujours permis (c'est le remède).
> - **TUNE sans accord** : si le FTX-1 signale HI-SWR à la fin d'un TUNE, l'émission est **bloquée sur toute la bande** (sauf TUNE) pour protéger l'ampli. Un message rouge s'affiche à droite des bandes. Le blocage tombe dès qu'un TUNE réussit ; sinon, essayez l'autre antenne ou prévenez un responsable.
> - Au club, le TRX repasse en réception s'il émet sans modulation pendant 2 min (**20 s en modes numériques** : DATA, RTTY, PSK — carte son figée pendant une série FT8…) ou 5 min sans interruption.
> - Puissance ramenée à la limite de votre licence ; indicatifs d'écouteurs : aucune émission.

L'émission n'est possible que si les administrateurs l'ont autorisée sur le serveur.

<a id="ssbcontest"></a>
### 9.1 Phonie et contests : le TRX SSB

Onglet `SSB` de la ligne des onglets du dashboard, ou bouton `SSB` de la ligne **MODES** de la face avant : une page à part (adresse **/ssb**), raccrochée à la page qui l'a ouverte (même connexion, même main), comme le TRX CW (bouton `RETOUR` en haut à droite : fermer la page et revenir à la page d'origine, aussi dans le TRX CW) ; avec la main, le TRX passe en LSB (sous 10 MHz) ou en USB s'il n'était pas en phonie BLU. En haut : fréquence et mode du TRX (orange hors LSB / USB), qui a la main (`PRENDRE LA MAIN`), et tout à droite `RETOUR` (pas de voyant RX / TX : le PTT devient rouge en émission). À côté de PRENDRE LA MAIN : `👁 SUIVRE L'OPÉRATEUR` (formation à distance), le même que celui du dashboard, de la page TRX DIGI et de la face avant : vos pages montrent le même mode et les mêmes repères que celui qui a la main, et l'en-tête indique le mode où il se trouve (« Main : ON4LUC · sur FT8 ») ; grisé chez celui qui a la main. Juste dessous, la **phonie** comme sous la face avant : le grand bouton `PTT` (maintenir, ou la barre d'espace quand le curseur n'est pas dans une case ; il devient **rouge** dès que le TRX émet, aussi pendant une mémoire vocale) et la ligne **SSB CONFIGURATION** (`MICRO EQ`, niveau du micro, `TRX EQ`, puis les réglages micro du TRX **GAIN MICRO**, **NIVEAU PROC**, **VOX** (pas de bouton PROC : **NIVEAU PROC à 0 = PROC coupé** (« OFF »), au-dessus de 0 le PROC se met en service tout seul — seulement en SSB ou AM sur le VFO d'émission ; `TRX EQ` est **vert** quand l'égaliseur du TRX est en service, sur **fond noir** quand il est coupé ; MIC EQ se met en service ou se coupe dans la fenêtre TRX EQ), sur la même ligne que SSB CONFIGURATION (curseurs GAIN MICRO et NIVEAU PROC plus courts, 0.44.18) ; depuis la 0.44.19, `Profil de …` est à la place de VOX (plus de bouton VOX dans cette page), et `🔊 ÉCOUTER LE TRX` avec son **Volume TRX** est dans l'en-tête, à droite de SUIVRE L'OPÉRATEUR (aussi dans la page FreeDV) ; **Entrée** et **Sortie** son en jaune, `🎧 MONITORING` et son volume, puis `🔊 ACTIVER BF TRX` : la BF du TRX dans votre casque (vert pendant l'écoute ; nouveau clic : arrêt) et son **Volume TRX** (le même curseur que dans le dashboard ; le « Volume » à côté de MONITORING est celui de votre propre voix)). Le micro s'ouvre tout seul à l'ouverture de la page (plus de bouton MICRO ; il ne réapparaît que si le navigateur a refusé le micro) ; la **Sortie** choisie sert aussi à l'écoute du TRX ; la voix part par la connexion de la page d'origine, mêmes sécurités que le PTT de la face avant. À gauche de la page (et du TRX CW), la **carte de bande** : spots du DX cluster de la bande du TRX, partie phonie (TRX SSB) ou CW (TRX CW) de la bande, trait rouge = fréquence du TRX ; indicatif en vert, barré en rouge s'il est déjà dans le log du contest sur cette bande, grisé après 20 min ; `−` / `+` : plage plus étroite / plus large, molette : parcourir, double-clic : revenir ; clic sur un spot : l'indicatif dans la page et, avec la main, le TRX sur sa fréquence (LSB / USB ou CW). Dans la page TRX DIGI, la carte de bande est aussi à gauche. En haut de la page, **au-dessus du PTT** (depuis la 0.44.17, comme la page RTTY ; aussi dans le TRX CW, au-dessus du manipulateur, et dans la page FreeDV), le cadre des **deux VFO** (TRX à deux VFO) : sans SPLIT, seulement le VFO actif ; en SPLIT, VFO A et VFO B côte à côte avec leur fréquence et leur mode, **RX** en vert sur le VFO de réception, **TX** en rouge sur celui d'émission (fond rouge pendant l'émission) ; `SPLIT ON / OFF` (réception sur un VFO, émission sur l'autre ; le dashboard affiche le même SPLIT), `A ⇄ B` (échange), `A → B` (copie), **B = A** `−1` `+1` `+2` `+5` `+10` kHz (VFO B à côté du VFO A, SPLIT mis tout seul), et une case **kHz** par VFO pour taper une fréquence (Entrée). Pour émettre sur votre fréquence en écoutant ailleurs : votre fréquence dans le VFO B (émission), la fréquence écoutée dans le VFO A (réception), SPLIT ON. Avec la main, hors émission. Le titre commence par le **TX call** (indicatif sous lequel on émet, par exemple « ON5VL - SSB » ou « ON6DP - SSB ») : sans contest, celui choisi dans la case TX CALL de la fiche ; en contest, celui de la station (TX call choisi avec la main). Même chose dans le TRX CW. À côté du titre, la liste **TX CALL** (aussi dans le TRX CW ; la page TRX DIGI l'a dans la barre de chaque mode) : avec la main, l'indicatif sous lequel on émet **et** sous lequel les QSO vont dans le carnet (ON5VL, OR0L de la station, le vôtre et vos autres indicatifs personnels), donc dans les exports ADIF et Cabrillo ; la fiche du carnet le reprend.

**Écrans des VFO** : les mêmes que ceux du dashboard (RX / TX, BW, SFT, S-mètre, fréquence, filtre, cadran, spectre audio, RIT / XIT, mode, ATT, NB, NOTCH, AGC…), recopiés en direct ; un clic ou la molette sur un écran agit comme dans le dashboard (molette sur un chiffre de la fréquence, sur BW, sur les badges…) ; un clic sur le filtre, le cadran ou le spectre l'**agrandit** au milieu de l'écran, comme au dashboard (clic ou Échap pour le refermer). Juste dessous : SPLIT, A ⇄ B et A → B.

**Les deux VFO, DUAL RX et écoute en stéréo** (TRX à deux récepteurs : FTDX101, IC-7760, FTDX5000, FTX-1) : au milieu du cadre des VFO, sous SPLIT, `DUAL RX ON / OFF` (avec la main) met en service les deux récepteurs ; les deux VFO s'affichent alors côte à côte, **VFO A · MAIN** en vert et **VFO B · SUB** en rose. `🎧 STÉRÉO` (FTDX101 et FTX-1, qui envoient leurs deux récepteurs séparément) : écoute au casque avec le **VFO A (MAIN) dans l'oreille gauche** et le **VFO B (SUB) dans l'oreille droite** (« 🎧 G » / « 🎧 D » dans les VFO) ; il met DUAL RX en marche si besoin (avec la main) et lance l'écoute du TRX du dashboard. Chacun choisit sa stéréo pour lui-même (pas besoin de la main) ; nouveau clic = les deux récepteurs mélangés dans les deux oreilles. FTX-1 : double réception seulement si l'un des VFO est au-delà de 118 MHz.

**Carte de bande** (spots phonie du DX cluster) à gauche ; avec un TRX à deux vrais récepteurs (IC-7760, FTDX101, FTDX5000…), une 2e carte à droite : à gauche la bande du **VFO-A** (MAIN), à droite celle du **VFO-B** (SUB). Un clic sur un spot : l'indicatif dans la fiche et, avec la main, ce VFO-là sur sa fréquence.

**Sans contest** (« — pas de contest — ») : cadre **LOG DU QSO**, la fiche du carnet de trafic comme dans l'onglet Logbooks (indicatif, date et heure UTC, ⟳ Maintenant, fréquence repris du TRX, mode **USB ou LSB seulement** (celui du TRX, sinon LSB sous 10 MHz et USB au-dessus), ⇩ TRX, RST, TX call, QO-100, nom, QTH, locator, puissance, remarque, références IOTA / WWFF / POTA / BOTA / LLOTA, ＋ Ma référence) et `ENREGISTRER LE QSO` : le QSO va dans le carnet général. Les doublons sont demandés dans cette page seulement ; la fiche du dashboard n'est pas touchée. Sous la fiche, jusqu'en bas de la page : les **derniers QSO en phonie hors contest** (SSB, LSB, USB) du carnet général, le plus récent en haut (date, heure, indicatif, bande, fréquence, reports, nom, QTH, pays, TX call, opérateur) ; cadre **LOG SSB** comme le LOG RTTY : un clic sur le titre **LOG SSB ⤢** l'agrandit au centre de la page (Échap : retour) ; `EXPORTER ▾` : **Mes QSO SSB (.adi)** = vos QSO en phonie hors contest, **ADIF (.adi)…** = avec des filtres (TX call, opérateur — tous les opérateurs pour un administrateur —, phonie hors contest ou toute la phonie, dates du / au). En contest, la page ne montre que les QSO du contest choisi (log à droite : UTC, bande, indicatif, report envoyé **Env.** puis l'échange envoyé **TX #** (n° de série, zone… selon le règlement), report reçu **Reçu** puis **RX #**, **DXCC**, **Pts** = points du QSO selon le règlement (0 pour un doublon, barré), nom du contest) ; ils sont aussi dans le carnet général, avec le nom du contest dans la colonne **Contest**. **Corriger un QSO** : un clic sur son indicatif dans le log du contest ouvre ses détails juste en dessous (par-dessus les QSO suivants) : indicatif, date et heure UTC, fréquence, mode, reports, échanges TX # / RX #, nom, contest, remarque ; `ENREGISTRER` corrige le QSO dans le carnet général, `SUPPRIMER` l'en retire (après confirmation), `FERMER` ou Échap. Un membre ne corrige que ses propres QSO (un administrateur, tous).

**Propagation** (sans contest, à droite de la liste des QSO) : flux solaire **SFI**, taches, indices **A** et **K**, rayons X, vent solaire, Bz, champ géomagnétique, bruit (vert = bon, jaune = moyen, rouge = mauvais ; survol : explication), puis les **conditions HF** calculées par groupe de bandes, jour et nuit — la colonne du moment à la station (jour ou nuit au locator du club) est en surbrillance — et l'état VHF (aurore, E sporadique en Europe). Source : hamqsl.com (N0NBH, données NOAA), relue par le serveur toutes les 30 minutes.

- **Contest** : liste des contests en phonie avec, pour chacun, l'**échange** à donner par une station belge et les **catégories** d'inscription ; à côté de la liste, la date habituelle, une note et le lien `RÈGLEMENT ↗` (le règlement officiel du contest choisi dans un nouvel onglet ; s'il n'est pas connu, une recherche « nom du contest + rules + année »). Les contests marqués ***** ont des catégories « habituelles » : vérifiez le règlement de l'année.
   - CQ WW DX SSB : **59 + zone CQ (14)** ; catégories mono-op HP / LP / QRP, multi-single HP / LP, multi-two, multi-multi, multi-distribué, checklog ; overlays Classic, Rookie, Youth.
   - CQ WPX SSB : **59 + n° de série** ; mono-op HP / LP / QRP (36 h sur 48), multi-one HP / LP, multi-two, multi-multi, multi-distribué ; overlays Tribander-wires, Rookie, Classic, Youth.
   - ARRL DX SSB : **59 + puissance** (100, 400, KW…) ; on ne contacte que les W / VE ; mono-op HP / LP / QRP, multi-single, multi-two, multi-multi.
   - IARU HF : **59 + zone ITU (27)** (les sièges IARU donnent leur sigle) ; mono-op phonie, mono-op mixte, multi-single, multi-two.
   - WAE DX SSB (DARC) : **59 + n° de série** ; mono-op LP / HP, multi ; les QTC ne sont pas gérés par la page.
   - UBA DX SSB : **59 + n° de série + section UBA** (LGE pour le club ; XXX pour un non-membre) ; CH / CL (24 h), BH / BL (12 h), AH / AL (6 h), D multi-op, E QRP, BASE (ON3).
   - ON Contest SSB : **59 + n° de série + section** (LGE) ; catégories A et A2.
   - EU HF Championship : **59 + année de la première licence** (« 00 » à remplacer) ; SSB HP / LP, mixte HP / LP, illimité, QRP.
   - Les autres (RDXC, SP DX, HA DX, OK/OM, YO DX, El Rey de España, Helvetia, PACC, WAG, Coupe du REF, ARI, Ukrainian DX, CQ-M, ARRL 10 m : 59 + n° de série ; CQ 160 m, JIDX : 59 + zone CQ ; LZ DX : 59 + zone ITU ; All Asian : 59 + âge) et « Autre contest ».
- **Catégorie** : celle de l'inscription ; selon le contest s'y ajoutent **Puissance** (quand la catégorie ne la fixe pas), **Bande** (mono-bande), **Assisté** (spots du DX cluster utilisés) et **Overlay**. Elle est écrite dans l'en-tête du fichier Cabrillo (CATEGORY-OPERATOR, -POWER, -BAND, -ASSISTED, -MODE, -TRANSMITTER, -OVERLAY, -TIME). Gardée par contest dans ce navigateur.
- **Échange** : modifiable (`<CNTR>` n° de série, `<CQZ>` zone CQ, `<ITUZ>` zone ITU) ; en vert, ce qu'il faut annoncer au micro. **N°** : numéro de série, **+1 automatique à chaque QSO enregistré** (seulement si l'échange contient `<CNTR>`), `−1` / `+1` pour corriger ; même numéro que le TRX CW et le contest RTTY.
- **Log du contest** (à la manière de N1MM) : ligne **Indicatif · RS · Envoyé · RS · Reçu** (**Envoyé** est rempli tout seul avec ce qu'il faut annoncer : la zone, la puissance… ou le **n° de série de ce QSO**, qui passe au suivant dès que le QSO est enregistré ; vous pouvez le changer à la main), `LOG ↵`, `EFFACER` (`Alt`+`W`), `Espace` = champ suivant ; **DUPE** clignotant sur fond rouge si l'indicatif est déjà dans le log du contest sur la même bande (survol : heure du QSO précédent) ; rien d'affiché = QSO valable ; case **Spot cluster** (voir ci-dessous) ; à droite, les QSO, les compteurs par bande, la cadence (QSO / h), **Depuis** (date de début) `ADIF` (fichier .adi des QSO du contest) et `CABRILLO` (fichier du contest avec la catégorie choisie). Les QSO vont dans le **carnet général** (contest, échange envoyé et reçu, LSB / USB selon le TRX). Un spot cliqué dans une carte de bande met l'indicatif dans la case **Indicatif**.
- **Score** (sous les mémoires vocales) : par bande, les QSO, les points et les multiplicateurs, puis le **score estimé** d'après le règlement du contest (CQ WW, CQ WPX, ARRL DX, IARU HF, WAE, UBA DX, ON Contest, EU HF ; survol du score : la règle appliquée ; autres contests : règle générique, « estimation »). Doublons non comptés ; QTC du WAE et bonus de l'UBA DX non comptés. **Évolution** : heure par heure (UTC), les QSO de l'heure, le cumul et le score à la fin de l'heure.
- **Indicatifs probables** : en tapant le début d'un indicatif (2 caractères ou plus), les indicatifs connus qui le contiennent : ceux du log du contest, puis la liste **Super Check Partial** (MASTER.SCP, indicatifs actifs en contest, téléchargée chaque semaine par le serveur), en vert s'ils ne sont pas encore dans le log, barrés si déjà contactés sur la bande ; un clic le met dans la case Indicatif. Case vide : les **stations spotées en SSB** sur la bande du TRX (DX cluster), les plus récentes d'abord ; un clic met l'indicatif et, si vous avez la main, le TRX sur sa fréquence.
- Le **log du contest** (à droite) descend jusqu'en bas de la page ; chaque QSO est aussi dans le carnet général, colonne **Contest**.
- **Spot cluster** (case à côté de LOG ↵, aussi sous la fiche « LOG DU QSO » sans contest, dans les pages TRX CW et TRX DIGI et dans le carnet) : cochée, chaque QSO **au moment où il est enregistré** est aussi spoté sur le DX cluster de la carte de bande (indicatif, fréquence, mode et contest, ou « TNX QSO »), sous **votre indicatif d'opérateur** (votre compte, ex. ON6DP) — pas le TX CALL. Même réglage dans toutes les pages. Réservé aux comptes qui émettent ; au plus un spot toutes les 20 s et 30 par heure ; le résultat s'affiche (« Spot envoyé au cluster de ON6DP… » ou la raison du refus).
- **Touche Entrée** (ESM) : **RUN** (vous appelez CQ) : case vide → mémoire vocale **T1** (CQ) ; indicatif tapé → curseur dans **Reçu** (annoncez l'échange au micro) ; échange reçu tapé → QSO enregistré, puis **T3** (TU / QRZ) si elle est enregistrée. **S&P** (vous répondez) : indicatif → **T4** (votre indicatif) ; échange reçu → QSO enregistré.
- `🎙 Ma voix` (à côté du titre Mémoires vocales, **tous les TRX**) : enregistre T1 … T8 avec **votre voix**, au micro de ce PC. Mettez d'abord votre micro en service (`Configuration micro`), puis pour une mémoire : `● REC`, parlez (30 s au plus), `■ STOP` ; `▶` la réécoute dans ce PC (rien n'est émis), `✕` l'efface, la case de gauche lui donne un **nom** (16 caractères, affiché sur la touche F). La colonne d'état dit d'où vient chaque mémoire : **votre voix** (vert), **synthèse EN / FR** (bleu) ou **vide**. Les mémoires sont gardées sur le serveur, pour vous seul (vous les retrouvez sur tout PC) ; une mémoire enregistrée à votre voix remplace le message de synthèse de la même mémoire. Pas d'enregistrement pendant une émission. Conseil pour un contest : CQ, votre indicatif et « QRZ ? » à votre voix ; le report et le numéro se disent au micro.
- `🗣 Config. Macros` (à côté du titre Mémoires vocales, aussi sans contest) : 8 messages standard en **anglais** ou en **français**, dits par une voix de synthèse naturelle du serveur, avec votre **TX call** épelé en alphabet phonétique.
   - **Ligne du haut** (libellés en jaune) : **Langue** (un jeu de messages par langue ; en français, messages pour la Coupe du REF : CQ Coupe du REF, appel général, merci / QRZ, indicatif, répétez, votre numéro, fréquence occupée ?, 73), **Voix**, `▶ Écouter` (bouton bleu : le message T1 joué dans votre PC, rien n'est émis), **Vitesse** (100 à 320 mots par minute ; 170 à 200 donne un débit de contest) et **Espacement des lettres** (petite pause entre les mots épelés de l'indicatif, 0 à 300 ms).
   - **Voix** : groupe « Voix Kokoro (les plus réalistes) » (anglais US et GB, hommes et femmes — George, Michael, Emma, Bella… ; en français : Siwis) et groupe « Voix Piper » (dont, en français, Tom, Gilles, Pierre, Jessica, Siwis). Installées sur le serveur par un administrateur : Kokoro par `sudo bash /opt/remote-station/deploy/install-kokoro.sh`, Piper par `install-voix.sh`. Les voix espeak-ng (trop hachées) ne sont plus proposées.
   - **{CALL}** = le **TX call** épelé : en anglais ON6DP → « Oscar November Six Delta Papa » ; en français « Oscar Novembre Six Delta Papa », chiffres dits en français (six, huit et cinq dits en entier, même devant une lettre), mois dits en français (octobre, novembre…), abréviations à la française (CQ = « cé kiou », QRZ = « cu ère zède », QSO = « cu esse o ») ; en anglais, le Z de QRZ se dit « zed ».
   - Cadre **Prononciations** : « mot=dit comme », une ligne par mot (ex. `Romeo=Roméo`), pour corriger un mot mal dit, gardé pour chaque langue.
   - En anglais : T1 CQ contest, T2 CQ, T3 Thank you / QRZ, T4 votre indicatif, T5 Again please, T6 Your number again, T7 Is this frequency in use, T8 73. Textes et noms modifiables.
   - Cochez les mémoires voulues puis `GÉNÉRER` : le serveur fabrique la voix **une seule fois** et la garde comme mémoire T1 … T24 ; ensuite la touche ou le bouton l'émet **tout de suite**, sans attendre. Quand le TX call change, ces messages sont **refaits tout seuls** avec le nouvel indicatif (ou au moment de l'émettre, 1 à 3 s cette fois-là) ; une mémoire réenregistrée au micro n'est plus refaite. `✕ Fermer` ferme le cadre sans générer ; les réglages sont gardés.
   - **Même voix partout** (0.43.71) : chaque mémoire garde la voix et la langue avec lesquelles elle a été fabriquée ; seules les mémoires **cochées** sont refaites par GÉNÉRER. À droite de chaque ligne : la voix actuelle de la mémoire, en **orange** si ce n'est pas la voix choisie (ancienne génération, autre langue, ancienne voix espeak robotique) ; les touches concernées portent un **⚠** et un cadre orange. `Tout cocher` puis `GÉNÉRER` les refait toutes avec la voix choisie. Une ancienne mémoire espeak refaite au changement de TX call prend la dernière voix naturelle choisie.
   - **24 mémoires en 2 lignes de 12** (0.43.76 – 0.43.78) : 1re ligne, chaque bouton **encadré en rouge** : **F1 à F12** (T1 … T12) ; 2e ligne, chaque bouton **encadré en bleu** : **Ctrl+F1 à Ctrl+F12** (T13 … T24). Chaque bouton montre la touche **en vert** et la durée enregistrée, puis le texte ; bouton plus pâle = mémoire vide. Si la place manque (mode contest, petit écran), 6 boutons par ligne : F1–F6 et F7–F12 en rouge, Ctrl+F1–F6 et Ctrl+F7–F12 en bleu. Un clic sur le bouton fait la même chose que la touche. Config. Macros et « 🎙 Ma voix » ont 24 lignes (T9 à T24 vides au départ, à écrire ou à enregistrer). « Messages par défaut » ne remet que T1 à T8. **Ctrl+F4** est gardé par Windows (il ferme la fenêtre) : pour T16, cliquer sur le bouton. Si Chrome garde aussi une autre touche pour lui (F11 plein écran, F12 outils), le bouton reste toujours possible. La face avant (VOICE TX) garde T1 à T8.
   - Niveau : les messages sont fabriqués au niveau d'une voix au micro (−18 dB environ), avec 0,4 s de silence au début (passage en émission) et une fin nettoyée ; sur l'air, coupez le processeur (**PROC**) pour ces mémoires et réglez au besoin le **TX LEVEL** de VOICE TX : une voix de synthèse trop poussée sort « robotique ».
- **Mémoires vocales** `F1` … `F8` = vos mémoires **T1 … T8** (aussi **sans contest** : elles passent alors au-dessus de la fiche du carnet, les textes se changent dans « Config. Macros ») (avec **votre propre voix** : `🎙 Ma voix`, pour tous les TRX ; ou la voix de synthèse : `🗣 Config. Macros` ; sur l'IC-7300, aussi MENU → VOICE → REC sur la face avant), durée sous le nom ; la touche devient rouge pendant l'émission, `Échap` l'arrête. Le reste se dit au micro avec le `PTT` de la page qui a ouvert le TRX SSB. Mêmes sécurités qu'en phonie.

<a id="operateurs"></a>
## 10. Opérateurs et discussion

- Le volet **Opérateurs** s'ouvre et se ferme avec le bouton `👥` du bandeau. Un point rouge sur `👥` signale un nouveau message. À l'arrivée d'un message d'un autre membre, `👥` **clignote** (jusqu'à l'ouverture du volet), l'indicatif de l'auteur clignote dans la liste pendant 20 s, le message s'affiche en bas de l'écran et un **bip-bip** retentit ; `🔔` à côté de « Envoyer » coupe ou remet le bip (🔕 = coupé), réglage gardé dans ce navigateur.
- ON6DP, ON4LUC et ON5VL (le compte de la station elle-même) ne sont **jamais déconnectés** pour inactivité (seulement par « Déconnexion ») ; la main leur est quand même libérée après 15 min sans action. Réglage `idleExempt` du serveur.
- Il montre les membres connectés et qui a la main.
- **Discussion** : tapez un message dans « Message aux connectés… » puis `Envoyer` (ou `Entrée`). Tous les connectés le voient. Les messages ne sont pas gardés après un redémarrage du serveur.
- Les boutons `Demander la main à …` et `Passer la main à …` y apparaissent quand c'est utile (section 6).
- L'onglet **Modes** (au centre, premier onglet) est le journal de la station : connexions, prises et passages de main, émissions (fréquence, mode, puissance, durée), accords, coupures de sécurité, station en ligne, TRX connecté…

<a id="disposition"></a>
## 11. Disposition et fenêtres séparées

- Bouton `⧉` en haut à droite d'un cadre : le cadre s'ouvre dans **sa propre fenêtre**, à placer où vous voulez (sur un 2e écran…). Dans cette fenêtre, `⧉ Ramener` le remet dans le dashboard. Les écrans **VFO A (MAIN)** et **VFO B (SUB)** ont chacun le leur (depuis la 0.43.10) : chacun peut aller dans sa propre fenêtre, séparément.
- Le bouton `⧉` à droite des onglets (tout au bout de la ligne, après **TX CALL** ; sur la même ligne depuis la 0.44.11 sur un écran 1920 × 1080) ouvre **tous les modes numériques** dans une fenêtre séparée. `RETOUR` (ou `Ramener ici` dans le dashboard) les remet en place.
- La barre `Espace` (PTT) fonctionne aussi depuis une fenêtre séparée.
- La disposition est retenue : au chargement suivant, les fenêtres se rouvrent à leur place si Chrome **autorise les fenêtres pop-up** pour remote.op0p.be (icône à droite de la barre d'adresse → Toujours autoriser).
- **Replier un cadre** : clic sur son titre (ou `Entrée` quand le titre a le focus) ; un deuxième clic le rouvre. Retenu dans ce navigateur.
- **Tout le dashboard dans sa propre fenêtre** : bouton `⧉ Fenêtre` du bandeau. Le dashboard se rouvre dans une fenêtre à lui, sans barre d'adresse ni onglets, que vous placez et dimensionnez où vous voulez ; sa place et sa taille sont retenues pour la fois suivante. L'onglet d'origine affiche « Dashboard ouvert dans sa fenêtre » (bouton pour l'y ramener ou la remettre devant). Chrome doit **autoriser les fenêtres pop-up** pour remote.op0p.be.
- **L'installer comme une application** (Chrome, Edge) : bouton `⤓ Installer` du bandeau (ou l'icône d'installation à droite de la barre d'adresse). Remote Station reçoit alors son **icône sur le bureau** et dans le menu Démarrer, et s'ouvre toujours dans sa propre fenêtre. Le bouton disparaît une fois l'application installée ; pour la désinstaller : menu ⋮ de sa fenêtre → Désinstaller.
- **Taille de tout le dashboard** : menu `Auto 100 %` du bandeau (section 5), de 50 à 200 %.
- **Poignées à glisser** (double-clic : taille d'origine, retenue dans ce navigateur) : sous la cascade (hauteur de la cascade et des listes), entre les deux listes FT8 et entre les deux décodeurs RTTY (largeurs), sur le bord gauche de la carte de bande (sa largeur), au bord droit des titres de colonnes du carnet (largeur des colonnes).
- **Carte de bande** : sur un écran de 1920 × 1080 et plus, elle forme une colonne à part, **tout à droite**, sur toute la hauteur (la colonne RX audio / DSP / Accord / TX se place juste à sa gauche). Elle n'apparaît que sur les onglets qui ont des spots (FT8 · FT4 · FT2, JT65, RTTY, WSPR, JTTY, CW). Sur un écran plus petit, elle reste au bord droit de la fenêtre centrale.

<a id="face"></a>
### 11.1 Faces avant des TRX

Chaque TRX pris en charge a sa **face avant dans le navigateur** : une page séparée où **chaque touche et chaque bouton fait la même chose que sur le TRX**, avec les **modes numériques** comme dans le dashboard (sous la face avant, ou dans sa page « digi »). Le dashboard reste la page principale (carnet, phonie à distance…).

- **Même connexion** que le dashboard (pas de mot de passe à retaper dans le même navigateur), même bouton `Prendre la main`, mêmes sécurités.
- La page ne sert que si **ce TRX est celui en service** ; sinon, elle l'indique.
- **Adresse** : celle de votre serveur suivie du chemin du tableau, par exemple **https://votre-serveur/ftdx101**.
- Une touche qui n'a **pas de commande CAT** ne marche pas à distance : un message l'explique, le réglage se fait à la station.

| TRX | Face avant | Modes numériques | Récepteurs |
|---|---|---|---|
| [**FTDX101D / MP**](#face-ftdx101) | /ftdx101 | sous la face avant | 2 : MAIN et SUB |
| [**FTDX5000**](#face-ftdx5000) (en essai) | /ftdx5000 | /ftdx5000/digi.html | 2 : VFO-A (MAIN) et VFO-B (SUB) |
| [**FTDX10**](#face-ftdx10) | /ftdx10 | /ftdx10/digi.html | 1 |
| **FT-710** (en essai, 0.44.61) | pas encore (pas de photo de sa face avant) | dans le dashboard | 1 |
| [**FTX-1**](#face-ftx1) (tête Field et ampli Optima) | /ftx1 | /ftx1/digi.html | 2 : SUB à gauche, MAIN à droite |
| [**IC-7300**](#face-ic7300) | /ic7300 | /ic7300/digi.html | 1 |
| [**IC-7760**](#face-ic7760) (en essai) | /ic7760 | /ic7760/digi.html | 2 : MAIN et SUB |

La face avant du FTDX101MP ; dessous, les modes numériques (FT8, RTTY, WSPR, JT65, JTTY, CW, SSTV, Synchro) comme dans le dashboard. Ce que fait chaque commande :

| Sur la face avant | Ce que ça fait |
|---|---|
| Touches **1.8 … 70/GEN** | Changent de bande sur le récepteur actif (MAIN ou SUB). Voyant blanc sous la touche : bande du MAIN ; bleu au-dessus : bande du SUB. |
| **MAIN** / **SUB**, **MAIN/SUB** | Choisissent le récepteur sur lequel agissent le grand bouton, les touches de bande et de mode. La touche du récepteur choisi est éclairée comme sur le TRX : MAIN en blanc (texte noir), SUB en bleu. |
| **RX** / **TX**, **MAIN⇆SUB** | RX du SUB : double réception en marche / arrêt. TX MAIN / TX SUB : VFO d'émission (voyant rouge ; en SPLIT, sa fréquence s'affiche en rouge). SPLIT en marche : l'émission passe sur le VFO non sélectionné (MAIN sélectionné → TX SUB ; SUB sélectionné → TX MAIN) ; SPLIT arrêté : elle revient sur le VFO sélectionné. MAIN⇆SUB : échange des fréquences ; **appui d'au moins 1 s** : copie MAIN → SUB. |
| **MODE**, **SSB**, **CW**, **BK-IN** | MODE : mode suivant ; **appui d'au moins 1 s** : le tableau de tous les modes (LSB, USB, CW-L, CW-U, AM, AM-N, FM, FM-N, DATA-L, DATA-U, DATA-FM, D-FM-N, RTTY-L, RTTY-U, PSK), clic sur le mode voulu. SSB : LSB ⇄ USB ; CW : CW-U ⇄ CW-L (en passant en CW depuis un autre mode, BK-IN est mis en service d'office) ; BK-IN : break-in CW, à couper ou remettre à tout moment sans changer de mode. |
| **SPLIT**, **CLAR RX** / **TX**, **CLAR**, **LOCK**, **FAST**, **FINE TUNING** | SPLIT ; clarifier RIT / XIT ; grande touche CLAR : RIT (« CLAR RX ±…Hz » en rouge au-dessus de la fréquence ; la **bague extérieure du grand bouton** règle alors le décalage, 10 Hz par cran), et **appui long** : décalage à zéro ; LOCK ; grand bouton : 100 Hz par cran, FAST : 1 kHz, FINE : 1 Hz. |
| **NB**, **DNR**, **DNF**, **NOTCH**, **CONT**, **APF** | Rangée du haut : récepteur SUB ; rangée du bas : MAIN. Voyant orange quand la fonction est en service. **NB** et **DNR** : clic bref = en / hors service ; **appui d'au moins 1 s** = cadre « NB LEVEL » / « DNR LEVEL » sur l'écran, comme le TRX, réglable avec le bouton **MULTI** (comme sur le TRX), la molette de la souris sur le cadre, ou − / +. |
| Boutons rotatifs | **Molette** sur le bouton, ou **cliquer-glisser** vers le haut / le bas ; boutons doubles : le **bouton cranté** du milieu (cercle orange au survol) pour le bouton intérieur, l'**anneau à points** autour pour la bague (au survol : centre éclairé en orange, anneau en bleu, avec le nom du réglage). AF ◎ RF/SQL (SUB en haut, MAIN en bas), SHIFT ◎ WIDTH (WIDTH : toutes les largeurs du TRX, une par cran de molette (300 à 4000 Hz en SSB) ; SHIFT −1200 à +1200 Hz ; petit voyant orange au-dessus de SHIFT ou de WIDTH quand il n'est plus à sa position par défaut (WIDTH par défaut : 3000 Hz, comme le TRX) ; **appui d'au moins 1 s sur le centre** : SHIFT à 0 et WIDTH par défaut, voyants éteints, et le filtre de l'écran suit la largeur ; pendant le réglage, un cadre « SHIFT … Hz » / « WIDTH … Hz » s'affiche sur le scope comme sur le TRX, de même pour NOTCH, CONTOUR et APF ; ce cadre se règle aussi avec ses boutons − / + ou la molette, et reste affiché tant que la souris est dessus), NOTCH, MIC/SPEED ◎ PROC (**clic sans tourner** : KEYER en CW, PROC en SSB — voyant allumé ; nouveau clic : arrêt). Grand bouton : molette ou glisser en tournant ; flèches ↑ ↓ du clavier ; sa **bague extérieure** (bleue au survol) accorde l'**autre récepteur** que celui qui est sélectionné (SUB sélectionné → VFO-A, MAIN sélectionné → VFO-B), sauf CLAR en service (décalage) ou grande touche VC TUNE (présélecteur). |
| **MULTI** | Décalage du clarifier quand CLAR est actif ; sinon il règle la fonction affichée dans la dernière case de l'écran (« MULTI RF POWER » au départ), choisie dans FUNC. |
| **FUNC** | Ouvre le menu des fonctions dans l'écran, comme sur le TRX, mais à la souris : clic sur une case pour la choisir (cadre rouge ; COLOR, STEP DIAL, R.FIL, MIC EQ changent directement), puis clic sur **−** (à gauche dans la case) ou **+** (à droite), **molette sur la case** ou bouton **MULTI**. RF POWER, MONI LEVEL, DNR LEVEL, NB LEVEL, VOX GAIN, VOX DELAY, ANTI VOX, R.FIL, MIC EQ, STEP DIAL, et en FM RPT (SIMP / + / −), ENC/DEC (CTCSS / DCS), TONE FREQ (du VFO sélectionné) : valeurs lues sur le TRX ; SPEED, PEAK, MARKER, COLOR, LEVEL règlent la cascade de la page et, main prise, le scope du TRX (MAIN ou SUB, côté sélectionné ; les réglages faits à la station sont repris par la page) ; SPAN aussi (1 kHz à 1 MHz sur le TRX, la page montrant le son reçu, 5 kHz au plus). Cases **RADIO / CW / OPERATION / DISPLAY SETTING** : les **menus du TRX**, comme sur son écran — sous-menus à gauche (MODE SSB, KEYER…), réglages à droite avec leur valeur lue sur le TRX ; clic sur un réglage puis **−** / **+**, molette ou bouton **MULTI** (main prise) : la valeur part au TRX et est relue. **BACK** en bas : retour à l'écran FUNC. **STEP DIAL** : le bouton MULTI fait monter / descendre la fréquence par pas de canal (CH STEP du TRX, 2,5 kHz par défaut). Réglages en gris : lecture seule (liaison CAT, phonie et CW à distance, puissance maximale, étalonnage, égaliseur réglé par TRX EQ). EXTENSION SETTING (date, carte SD, remise à zéro…) : à la station seulement. Cases grises : pas disponibles à distance (mémoires, SCAN, DECODE, REC/PLAY). Comme sur le TRX, des cases se grisent selon le mode du VFO sélectionné : RPT, ENC/DEC et TONE FREQ hors FM ; MIC EQ en CW, DATA, RTTY et PSK ; DECODE en FM. |
| **MOX**, **PTT**, **MONI** | Sous la face avant, sur une ligne : le bouton **PTT** (maintenir, ou la barre d'espace) et **👁 Suivre l'opérateur** ; dessous, la ligne **MODES** (FT8/FT4/FT2, SSB, RTTY, WSPR, JT65, JTTY, CW, SSTV : clic sur SSB → le **TRX SSB** ; sur CW → le **TRX CW** ; sur un autre mode → le **TRX DIGI**, qui s'ouvre sur ce mode ou y passe s'il est déjà ouvert). La phonie à distance (micro, entrée et sortie son, égaliseurs, MONITORING, profil de l'opérateur) se règle dans la page **TRX SSB**, comme depuis le dashboard : la face avant tient ainsi entière à l'écran (sa largeur s'adapte à la hauteur de la fenêtre). **MOX** : émission maintenue (clic : émission, clic suivant : réception). **MONI** : entendre sa propre modulation (« MONITORING », dans la page TRX SSB, micro activé). |
| Modes numériques de la face avant | Ligne **MODES** : un clic sur un mode numérique ouvre le **TRX DIGI** (page des modes numériques, /ftdx101/digi.html) sur ce mode (SSB : TRX SSB ; CW : TRX CW) ; le bouton du mode affiché y est en **bleu clair**. Cette page utilise la connexion de la face avant. En haut : **LOGBOOKS** (le carnet de trafic s'ouvre dans **sa propre fenêtre** : saisie, liste, SYNCHRONISATION LoTW / eQSL / Club Log / QRZ, EXPORTER en ADIF ou Cabrillo ; tous les QSO vont dans le même carnet de la station), **SYNCHRO** (heure du PC, en FT8 / FT4 / FT2, WSPR, JT65 seulement) et **Suivre l'opérateur** (le même que le bouton SUIVRE de la face avant). Sur la ligne des onglets, juste après SYNCHRO : **TX call** en jaune fluo (indicatif sous lequel on émet : un indicatif de la station, ou le vôtre ; choisi par celui qui a la main, le même pour tous les modes). Les annonces s'affichent en jaune fluo et clignotent 1 s. Le pays DXCC, la distance et l'azimut d'une station s'affichent en passant la souris sur son indicatif. |
| FT8 / FT4 / FT2 sur MAIN et SUB | TRX en double réception (DUAL RX) : les deux récepteurs sont décodés en même temps. Deux cascades côte à côte (VFO-A · MAIN à gauche, VFO-B · SUB à droite) avec la fréquence de chaque VFO en grand — **sur fond rouge avec « TX »** pour celui qui émet — et son mode (vert en DATA-U / USB, orange sinon) ; quatre colonnes : **VFO-A · Activité de bande**, **VFO-A · Fréquence RX**, puis les mêmes pour le **VFO-B**, séparées par un trait gris, chacune avec son ascenseur. **Largeur de chaque VFO** (0.44.52) : glissez vers la gauche ou la droite la petite poignée claire posée au milieu du trait gris (entre les deux cascades, ou entre les colonnes du VFO-A et celles du VFO-B) : le VFO-A ou le VFO-B s'élargit, de 30 à 70 % de la largeur, cascade et colonnes ensemble ; le réglage est gardé dans ce navigateur et vaut aussi pour JT65, WSPR, JTTY et CW ; double-clic sur la poignée : moitié-moitié. Écran étroit (moins de 1100 px) : les cascades sont l'une sous l'autre, sans poignée. **Ligne TX** (0.43.89, page Station rechargée) : la colonne DT montre le **DT de votre émission**, celui que voient les autres stations (0,0 = signal parti à l'heure) ; en orange au-delà de 1,5 s (FT8) ou 0,8 s (FT4) : départ trop tardif, les autres décodent mal ou pas du tout votre message ; son infobulle dit d'où vient le retard (attente du décodage, page Station, TRX). Les listes restent **en bas**, sur le trafic récent ; remontées à la molette ou à l'ascenseur pour relire, elles y reviennent toutes seules 8 s plus tard (0.43.86). Chaque cascade a ses repères RX (clic gauche) et TX (clic droit ; drapeau TX en **bleu** sur le VFO qui n'émet pas), le **zoom à la molette** (vers soi : plage plus étroite autour de la souris, jusqu'à 300 Hz ; vers l'avant : jusqu'à 0–3000 Hz), **le même pour les deux cascades** (même largeur d'affichage pour les deux VFO), ses réglages (gain, zéro, plat, couleurs, vitesse) et une poignée pour la hauteur des cascades. **Émission sur le bon VFO** : un double-clic (ou un clic sur l'indicatif) dans une colonne VFO-B répond sur le SUB, dans une colonne VFO-A sur le MAIN ; les boutons **TX VFO-A / VFO-B** de la barre du haut le montrent et le changent (le TRX passe TX sur MAIN / SUB), et suivent le VFO d'émission choisi sur le TRX ou la face avant. **Deux cartes de bande** : celle du VFO-A à gauche, celle du VFO-B à droite (chacune avec ses filtres, son ascenseur et ses fréquences en blanc gras ; clic sur un spot de la carte B = réception du VFO-B sur ce signal). Le SUB n'a que les passes rapides du décodeur (pas la passe profonde). Même chose dans la page **TRX DIGI** ouverte depuis le **dashboard** (FTDX101 en DUAL RX) : les deux VFO peuvent être sur deux bandes différentes, chaque carte de bande montre la bande de son VFO. DUAL RX coupé, ou TRX à un seul récepteur (FTDX10, IC-7300…) : une seule cascade, deux colonnes et une seule carte de bande. |
| JT65, WSPR, JTTY sur MAIN et SUB | Même disposition qu'en FT8 en double réception : deux cascades côte à côte (VFO-A · MAIN, VFO-B · SUB, chacune avec sa fréquence, son mode et ses réglages), les décodages du VFO-A à gauche et ceux du VFO-B à droite (JT65 : activité de bande et fréquence RX de chaque VFO ; WSPR : stations entendues par chaque récepteur, avec les fréquences du VFO-B ; JTTY : activité et fréquence RX de chaque VFO ; double-clic sur un message du VFO-B : émission sur le VFO-B), et deux cartes de bande (VFO-A à gauche, VFO-B à droite). L'émission part sur le VFO d'émission du TRX. |
| CW sur MAIN et SUB | FTDX101 en double réception : deux récepteurs CW séparés. Deux cascades côte à côte (VFO-A · MAIN, VFO-B · SUB) et deux zones de réception, chacune avec son filtre, son silencieux, son niveau, sa tonalité et la vitesse lue. Dans chaque cascade : clic = se caler sur le signal le plus proche, bouton gauche maintenu = glisser le repère, clic droit = repère exactement là. Double-clic sur un indicatif reçu : il devient le correspondant et l'émission passe sur le VFO où il a été entendu. Le changement de filtre d'un décodeur règle aussi la largeur (BW) de son récepteur (avec la main, en CW). |
| CW : zoom et filtre du TRX | Molette sur une cascade CW (MAIN ou SUB) : zoom autour de la souris (vers soi = plus étroit, jusqu'à 200 Hz de large). Les deux barres bleu clair montrent le filtre du TRX (WIDTH, ou NAR) de ce VFO, centré sur la tonalité CW (pitch) et suivant l'IF SHIFT ; elles suivent les réglages faits sur le TRX. Avec la main : glisser une barre ou Ctrl + molette sur la cascade règle la largeur (BW) du TRX. |
| RX MAIN / RX SUB (face avant FTDX101) | Comme les touches RX du TRX : RX MAIN coupe ou remet le récepteur MAIN (par exemple pour n'écouter que le SUB), RX SUB met en marche ou arrête la double réception. Voyant vert = récepteur en service. |
| RTTY sur MAIN et SUB | Deux décodeurs, un par récepteur, avec chacun sa cascade (au même niveau, mêmes réglages qu'en FT) et sa carte de bande (VFO-A à gauche, VFO-B à droite). En haut de chaque décodeur : la fréquence du **VFO en grand, comme sur l'écran du TRX** (sur fond rouge « TX » pour le décodeur qui émet) et, en petit, celle du **signal** suivi (VFO + centre du décodeur, comme FLDIGI). À l'ouverture, les repères des deux décodeurs sont sur **1500 Hz**. La **règle des fréquences** au-dessus de chaque cascade **accorde le VFO** (le TRX suit) : molette (10 Hz par cran, 50 Hz en tournant vite) ou glisser, sur toute la bande ; pendant l'accord les repères restent en place, on les recale ensuite **dans la cascade** (clic ou glisser ; molette dans la cascade : zoom), comme FLDIGI et MixW. Poignée sous les fenêtres de décodage : leur hauteur, pour garder les macros en vue. Silencieux par défaut 9 dB (signaux faibles, environ −6 dB dans 3 kHz ; plus haut = moins de caractères au hasard sur le bruit). |
| Macros RTTY et contests | 12 macros (F1 à F12), personnelles (gardées sur le serveur sous votre indicatif) : clic droit ou ✎ pour les modifier. **F11 « TX »** émet le texte tapé dans la zone d'écriture, **F12 « RX »** repasse en réception. Dans l'éditeur, les **balises** (champs standardisés de FLDIGI) sont rangées par groupe — Émission, Station, Correspondant, Trafic, Heure et date, Contest — avec leur explication au survol et un aperçu du texte. **Contests** : sous les macros, choix du contest (liste de N1MM Logger+ : CQ WW, CQ WPX, ARRL Roundup, BARTG, SARTG, WAEDC, SP DX, Volta, Russian, Ukrainian… ou « autre »), **échange envoyé** modifiable (<EXCH> : 599 + zone CQ, numéro de série, locator, heure…), prénom, zones CQ / ITU, **numéro de série** : il passe tout seul au suivant avec la macro TU (une seule fois par correspondant ; renvoyer l'échange redonne le même numéro), boutons −1 / +1 et ↺ 001. Une 2e rangée de 12 **macros contest** (CQ, Échange, TU, Réponse, AGN?, NR?…, et par défaut **F10 TX** = émettre le texte tapé, **F11 RX** = retour en réception, **F12 Log** = fiche du QSO) répond aux touches F1 à F12 quand un contest est choisi ; à sa droite, `RÈGLEMENT ↗` ouvre le règlement officiel du contest (CQ WW RTTY, CQ WPX RTTY, ARRL RTTY Roundup, WAEDC RTTY), sinon une recherche « règlement » sur le web, dans un nouvel onglet. La fiche du QSO reprend l'échange envoyé, l'échange reçu et le contest (export Cabrillo). |
| **TUNE**, **VOX**, **PROC** | TUNE : coupleur d'antenne en service / hors service ; **appui d'au moins 1 s** : accord (après confirmation, avec les sécurités habituelles). VOX (ne peut être que coupé à distance) ; processeur de modulation. |
| Prise **PHONES**, `🎧 Stéréo MAIN \| SUB` | PHONES (ou `Activer BF TRX`) : écouter le TRX. **Stéréo** : met la double réception en marche (les deux récepteurs), puis le MAIN dans l'oreille gauche et le SUB dans l'oreille droite (pratique en SPLIT avec un casque) ; coupé : les deux mélangés. |
| Écran | Galvanomètres (S-mètre MAIN et SUB ; en émission PO et SWR) avec le filtre de chaque récepteur (en CW : sous le filtre, l'indicateur d'accord « − … + » comme sur le TRX : repère rouge au milieu = le pitch, petit trait gris = le signal le plus fort reçu à ± 200 Hz ; trait au milieu (blanc) = bien accordé, il reste au milieu en émission ; NOTCH en service : creux dans la bande passante à sa fréquence, qui se déplace quand on tourne le bouton NOTCH (10 Hz par cran), comme sur le TRX ; trait rouge pointillé si le notch est sur un flanc ou hors de la bande passante ; et trait rouge « N » sur le spectre avec MARKER ; CONT en service : petit « V » bleu peu profond dans le haut du filtre, à la fréquence du CONTOUR, qui suit le bouton CONT (le creux profond est celui du NOTCH), avec le cadre « CONT … Hz » comme sur le TRX), fréquences (clic : la taper), ANT / ATT / IPO / R.FIL / AGC (clic : valeur suivante), et à la place du scope du TRX (qui ne passe pas par la liaison CAT) le **spectre et la cascade de la BF** reçue (FAST : commute aussi la touche FAST du FTDX101 du côté sélectionné, MAIN ou SUB ; voyant lu sur le TRX), MAIN \| SUB côte à côte en double réception ; chaque partie va de 0 au haut de la bande passante de son filtre (sans dépasser le SPAN), pour remplir toute sa largeur ; dans les petits filtres près des S-mètres, le spectre est à l'échelle du filtre. Rangée du bas : SPAN (largeur 2 à 6 kHz), MONO (comme le TRX : un seul VFO à l'écran, celui qui est sélectionné — galvanomètre à gauche, filtre en grand à droite, fréquence, cases sur toute la largeur, un seul scope ; MONO écrit en bleu ; nouveau clic : MAIN et SUB), EXPAND (comme le TRX : galvanomètres réduits à leur partie haute, filtres aplatis, fréquences remontées et scope agrandi ; EXPAND écrit en bleu ; nouveau clic : affichage normal), MULTI (menu FUNC), HOLD (cascade figée). En haut à droite : **👥** et le nombre de membres connectés ; clic : leurs indicatifs (adresse IP de connexion pour les administrateurs), qui a la main, et les **messages** entre membres (bip 🔔 et pastille rouge à l'arrivée d'un message), comme dans le dashboard ; à côté de Prendre / Libérer la main, votre indicatif (et celui qui a la main si c'est un autre). **👁 Suivre** (Suivre l'opérateur, pour une formation à distance ; sous la face avant, à droite de Profil de …, grisé chez celui qui a la main) : votre face avant montre le même écran que celui qui a la main (DISP, MONO, EXPAND, MULTI, 3DSS, menu FUNC) ; il s'enclenche tout seul quand un autre membre a la main ; une de ces touches l'arrête, un clic sur 👁 Suivre le relance. Dans la page 📟 Numériques, le bouton du même nom fait suivre l'onglet des modes numériques. Juste après : **DX Cluster**, comme dans le dashboard : ouvre le cluster web de la station dans sa fenêtre, reliée au TRX (clic sur un spot : le VFO sélectionné y va, main prise ; DX CLUSTER en vert = relié avec la main, orange = ouvert sans la main) ; case « Ouvrir ce cluster automatiquement à chaque connexion » (il s'ouvre au premier clic dans la page, le navigateur exigeant un clic). Les spots du cluster du serveur arrivent d'office dans les cartes de bande. |
| **SYNC**, **KEYER** | SYNC (voyant allumé) : le SUB prend la fréquence du MAIN et le grand bouton accorde ensuite les deux récepteurs ensemble ; nouveau clic : arrêt. KEYER : manipulateur électronique en CW. |
| Écran : la cascade | Spectre plus fin (analyse sur 2048 points) : chaque colonne garde le pic le plus fort, une porteuse ou un signal CW reste net même avec SPAN large. |
| **Carte de bande** | Sur les onglets FT8, RTTY, WSPR, JT65, JTTY, CW : colonne tout à droite, sur toute la hauteur de la fenêtre. Bouton `⧉` de son en-tête : la carte part dans **sa propre fenêtre** (à mettre sur un autre écran, taille libre) ; `⧉ Ramener` ou fermer la fenêtre : elle revient à droite. La fenêtre est rouverte au prochain chargement de la page si Chrome autorise les fenêtres pop-up pour le site. |
| **Cartes de bande** VFO A / VFO B | À gauche du TRX, la bande du **VFO A** (MAIN) ; à droite, celle du **VFO B** (SUB) : spots du cluster autour de la fréquence du VFO (trait du VFO ; rouge si c'est le VFO d'émission), indicatifs en blanc (gardés 30 min), mode du spot en bleu. **Largeur** : poignée sur leur bord côté TRX (les deux cartes ensemble ; double-clic : largeur d'origine, retenue dans ce navigateur). **− / +** (ou **Maj + molette**) : plage affichée (5 à 200 kHz, ou **toute la bande** du VFO, au départ : tous les spots de la bande). Quand les indicatifs ne tiennent pas dans la hauteur, un **ascenseur** apparaît à droite : la **molette** fait alors défiler la liste ; la carte garde le VFO en vue, sauf pendant 15 s après un défilement à la main. **En SPLIT**, les deux cartes passent toutes seules à **±10 kHz** autour de leur VFO (− / + et molette restent possibles) ; hors SPLIT, chacune reprend sa plage. **Clic sur un indicatif** : ce VFO va sur sa fréquence (main prise). Sous le nom de la bande : **TOUS · FT8/4/2 · SSB · CW · RTTY** pour n'afficher que les spots de ce mode (mode écrit dans le spot, sinon skimmer = CW, fréquences d'appel FT8 / FT4, puis plan de bande IARU) ; nouveau clic sur le mode choisi : tous ; chaque carte garde son choix. |
| **Modes numériques** dans leur propre page | Bouton `📟 Numériques` en haut : FT8 / FT4, RTTY, WSPR, CW, SSTV… s'ouvrent dans leur propre fenêtre (à mettre sur un autre écran), avec leur carte de bande, sur la même connexion que la face avant. `✕ Fermer` dans cette fenêtre la ferme. |
| Bague **CONT/APF** (autour du bouton NOTCH) | Fréquence du **CONTOUR** (10 à 3200 Hz, 10 Hz par cran ; touche CONT pour le mettre en service) ; en CW avec l'**APF** en service : fréquence de l'APF (−250 à +250 Hz). Le centre du bouton règle le NOTCH. **Appui d'au moins 1 s sur le centre** : NOTCH 1500 Hz, CONTOUR 1000 Hz (et APF 0 Hz en CW), NOTCH, CONT et APF arrêtés. |
| Voyants au-dessus des touches | SYNC, SPLIT, CLAR RX, CLAR TX, FAST, LOCK : le petit voyant au-dessus de la touche s'allume en orange quand la fonction est en service. |
| **PROC**, **KEYER** (voyants) | PROC ne s'enclenche qu'en SSB ou AM sur le VFO d'émission (le MAIN, ou le SUB en SPLIT) : en DATA, FM ou CW, la page l'explique au lieu d'envoyer la commande que le TRX refuserait. Voyant **orange** au-dessus du bouton MIC/SPEED : allumé tant que le processeur (SSB) ou le manipulateur (CW) est en marche ; nouveau clic sur la touche ou sur le bouton : arrêt, le voyant s'éteint. |
| **DISP** | Comme sur le TRX, un clic après l'autre : cascade du MAIN → SUB au-dessus, MAIN en dessous → MAIN \| SUB côte à côte → filtres agrandis (largeur et décalage de chaque récepteur, avec le spectre de sa BF ; rangée du bas réduite à MULTI, HOLD) → retour. Pour voir le SUB : `🎧 Stéréo MAIN \| SUB`. |
| **MULTI** (case de l'écran, en bas) | Comme sur le TRX : scope du VFO sélectionné en haut, et en bas **OSCILLOSCOPE** (forme d'onde de la BF, 10 ms par division) et **AF-FFT** (spectre de la BF 0–4 kHz avec sa cascade) ; MAIN ou SUB selon la touche MAIN / SUB. Nouveau clic : retour à l'affichage normal. (Le bouton MULTI, lui, règle la fonction choisie dans FUNC.) |
| **VC TUNE** | **Petite touche** VC TUNE : présélecteur du récepteur actif (MAIN ou SUB) en marche / arrêt, avec son voyant orange (éteint à l'arrêt). **Grande touche** VC TUNE (autour du grand bouton), indépendante : comme sur le TRX (même voyant sur le TRX), la **bague extérieure** du grand bouton accorde alors le présélecteur (un pas par cran ; voyant orange à gauche de la touche) ; nouveau clic : la bague revient à la fréquence. Comme sur le TRX, une barre rouge « − … + » au-dessus du filtre montre la position du présélecteur (repère rouge), qui suit les réglages. Si le TRX répond que le VC TUNE n'est pas installé, la page le dit. |
| **S.MENU** | Le **SCOPE MENU**, comme sur le TRX, posé sur le haut de la cascade (qui reste visible) : **SPEED** (vitesse de la cascade), **PEAK** (crêtes du spectre gardées : OFF, LV1 longtemps … LV3 brièvement), **MARKER** (bande passante du filtre et repère central sur le spectre), **COLOR** (couleurs), **LEVEL** (clic à gauche −, à droite +, ou molette). Clic : valeur suivante. Il se ferme seul 3 s après la dernière action (reste ouvert tant que la souris est dessus). |
| Sans effet à distance | ON/OFF, ZIN/SPOT, QMB, C.S, mémoires : un message l'explique. |

L'image est la face avant dessinée par le logiciel Yaesu PCC-5000. Deux récepteurs : **VFO-A = MAIN**, **VFO-B = SUB**.

**Ce que montre la page**

- **L'afficheur de la face avant** vit avec le TRX : fréquence du VFO-A, clarifier, ANT / ATT / IPO / AGC de MAIN et SUB, cases TX, mode, BUSY, NAR, FAST, LOCK, NB, MONI, KEYER, BK-IN, PROC, TUNER, HI-SWR ; afficheur du VFO-B et petits afficheurs des filtres (BW, SHIFT). En émission, l'indicateur **TX** passe en case rouge vif.
- **Sous la face avant, à gauche : une réplique agrandie de l'afficheur**, disposée comme sur le TRX — VFO-A (MAIN) en haut, barre du S-mètre du VFO-B au milieu, VFO-B (SUB) en bas. Pour chaque VFO, toutes les valeurs ANT / ATT / FLT / IPO / R.FLT / AGC sont listées et celle du TRX s'allume en jaune. Grille d'état à droite (TX, LSB, USB, CW, BUSY, AM, FM, NAR, FAST, RTTY, PKT, LOCK, NB) : allumée en blanc, TX en rouge. Bande du haut : fréquences du VFO-A (en grand) et du VFO-B, clarifier, VFO actif. FLT (VRF / μ-T) reste éteint : pas de commande CAT.
- **À droite : l'écran de la page** — mètres, fréquences, scope ; touches CENTER, SPAN, 3DSS, MONO, MULTI, EXPAND, HOLD en bas. Pas de touche DISP sur le FTDX5000. Le scope et la cascade viennent du **son reçu** envoyé par la page Station.

**Commandes**

| Sur la face avant | Ce que ça fait |
|---|---|
| **A** / **B** | VFO du grand bouton. **ANT**, **ATT**, **IPO**, **R.FLT** et **AGC** agissent sur ce VFO, comme sur le TRX. |
| **A ► B**, **A ⇄ B** | Copie le VFO-A dans le VFO-B ; échange les deux VFO. |
| Bouton **CLAR/VFO-B** | Fréquence du VFO-B, ou décalage du clarifier avec RX CLAR / TX CLAR. |
| **RX** / **TX** sous l'afficheur du VFO-B | RX : double réception. TX : émission sur le VFO-B (SPLIT). |
| Bouton sous chaque VFO | Centre : SHIFT ; bague : WIDTH. |
| Boutons doubles | MIC ◎ RF PWR, SPEED ◎ PITCH, VOX ◎ DELAY, MONI ◎ PROC, NB ◎ SQL, AF ◎ RF GAIN : comme sur le TRX. |
| **CONT/APF** de chaque VFO | CONTOUR ON / OFF (en CW : APF ON / OFF ; une seule des deux à la fois), touche allumée en service. **Appui d'au moins 1 s** : fréquence du CONTOUR (100 – 4000 Hz, − / + ou molette). Aussi dans le dashboard, pour les deux VFO. |
| **R.FLT** (filtre de toit) | AUTO → 15 kHz → 6 kHz → 3 kHz → 600 Hz → 300 Hz sur le VFO-A (600 et 300 Hz : filtres en option) ; AUTO, 15k, 6k, 3k sur le VFO-B. L'afficheur allume le filtre en service ; la case R.FLT de l'écran et le dashboard le montrent et le règlent. |
| **MENU**, ou case **MULTI** en bas à droite de l'écran | Ouvre et ferme l'écran des réglages du FTDX5000 : RF POWER, MIC GAIN, PROC, MONI, VOX GAIN / DELAY, KEY SPEED, CW PITCH, NB, DNR, SQL, STEP DIAL. `Échap` le ferme aussi. Le menu numéroté 001 – 176 du TRX reste à la station. |
| Sans commande CAT | VRF, TXW, mémoires… : un message l'explique. |

Un seul récepteur : pas de MAIN / SUB, de DISP, de MONO ni de double réception.

- **Écran** : S-mètre, VFO-A en grand et VFO-B en petit (grisé), cases ATT / IPO / R.FIL / AGC, filtre (WIDTH, NAR, R.FIL 12k / 3k / 500 Hz, IF SHIFT, NOTCH, CONTOUR) et scope de la BF. Rangée du bas : CENTER, 3DSS, MULTI, EXPAND, SPAN, SPEED (vitesse de la cascade).
- **Voyants du haut** : TX, VFO-A et VFO-B (vert = réception, rouge = émission), FINE, STEP.

| Sur la face avant | Ce que ça fait |
|---|---|
| **BAND** | Tableau des bandes sur l'écran. |
| **A/B** | Échange les VFO ; appui long : A → B. |
| **STEP/MCH** | Accord rapide (voyant STEP). |
| **FINE** | 1 Hz par cran (la touche FINE du TRX suit). |
| **CONT/APF** | CONTOUR, ou APF en CW. |
| **VOX/MOX** | Clic : VOX ; appui long : MOX. |
| Bouton **FUNC** | Règle la fonction de la case à droite du VFO-B, choisie dans le menu FUNC (clic sur le bouton ou sur la case). |

Même écran que la face avant du FTDX101 (galvanomètres, filtres, fréquences, cases, scope, DISP, MONO…), mais comme sur le TRX **le SUB est à gauche et le MAIN à droite**. Les cartes de bande suivent : VFO-B (SUB) à gauche, VFO-A (MAIN) à droite.

**L'écran**

- Cases ANT, ATT, IPO, NAR, AGC ; fréquences avec les 3 derniers chiffres (Hz) plus petits ; filtres comme sur le TRX (trait blanc, intérieur gris, spectre dans la bande passante).
- **Toucher un S-mètre** : tableau METER (PO, COMP, ALC, VDD, ID, SWR ; TEMP pas à distance). La 2e échelle sous le S-mètre et l'aiguille en émission suivent ce choix.
- Barre d'état : « FINE » en noir sur blanc, « FAST » en bleu, « SPLIT » en noir sur blanc (il clignote 2 fois à la mise en service : ajout de la page), « S-DX » quand le Super DX est en service.
- Écran FUNC fermé, **tourner FUNC** règle la dernière case choisie, dont le nom est en haut à droite (ex. RF POWER), avec le cadre « RF POWER 83W » sur le scope, comme sur le TRX.

**Le scope** (rangée du bas)

| Touche | Ce que ça fait |
|---|---|
| **D-MODE** | CENTER : fréquence au milieu. CURSOR : fenêtre fixe où se déplacent ▼ vert (écoute) et ▼ rouge (émission). FIX : fenêtre au début de la bande, « R ▶ / T ▶ » au bord quand on en sort. |
| **SCOPE** | MAIN ou SUB (écrit dessous) : scope du VFO choisi. Ses réglages sont dans l'écran FUNC. |
| **SPAN** | 5 kHz à 1 MHz, lu sur le TRX et envoyé au TRX. Le scope du TRX ne passe pas par le CAT : la page montre le **son reçu** (3 kHz). En CENTER, dès que le SPAN dépasse 3 kHz, ce son occupe toute la largeur avec sa propre échelle (« son reçu : 3 kHz (SPAN … sur le TRX) » en haut à droite). En CURSOR / FIX : la vraie fenêtre du SPAN, avec le son reçu à sa fréquence. |
| **SPEED** | Tableau SLOW1, SLOW2, FAST1, FAST2, FAST3, STOP ; nouvel appui : fermé. |
| **3DSS**, **MULTI** | Comme sur le TRX. |

**À la souris sur le scope** (avec la main) :

- **Clic** sur le spectre ou la cascade : le VFO de ce scope va sur la fréquence cliquée, comme en touchant l'écran du TRX. Au survol : la fréquence sous la souris.
- En CURSOR / FIX, **glisser avec le bouton gauche** : le ▼ vert de l'écoute suit la souris (le son reçu se déplace avec lui).
- **Bouton droit** (clic ou glisser) : place la ligne rouge, la fréquence d'émission sur l'autre VFO, et met le SPLIT en service s'il ne l'est pas.
- **En SPLIT**, comme sur le TRX : en CURSOR / FIX, fenêtre fixe du SPAN, ▼ rouge à la fréquence d'émission et ▼ vert qui se déplace avec le grand bouton ; en CENTER, seul le trait rouge de l'émission se déplace.

**Touches**

| Sur la face avant | Ce que ça fait |
|---|---|
| **MAG BAND** | Appui bref : bande suivante (1.8 → 3.5 → 7 → 10 → 14 …). Appui d'1 s : tableau des bandes du TRX (1.8 à 430). AIR et 70/GEN : pas à distance. |
| **N/W MODE** | Appui bref : NARROW ⇄ WIDE (filtre du récepteur actif). Appui d'1 s : tableau des modes. |
| **SPLIT** | SPLIT virtuel, comme dans le dashboard : rien n'est envoyé au TRX avant l'émission. **Appui de plus d'1 s**, comme sur le TRX : l'autre VFO prend la même fréquence et le SPLIT se met en service — on émet là (▼ rouge, fixe) et le grand bouton déplace l'écoute (▼ vert, fréquence en orange). |
| **CLAR** | 1er appui CLAR RX, 2e CLAR TX, 3e CLAR RXTX, 4e arrêt. Les bandes autour du grand bouton passent au rouge et le **grand bouton règle le décalage** (10 Hz par cran, 1 Hz en FINE) ; en CLAR RX, la fréquence affichée suit. Appui long : décalage à zéro. |
| **DISP** | Comme sur le TRX, à chaque appui : écran normal → un VFO (le sélectionné) avec le scope → MAIN et SUB l'un sur l'autre, sans scope, avec leurs cases ATT / IPO / DNF / AGC (clic : changer) → filtres agrandis → retour. ATT et IPO du SUB : le CAT du FTX-1 ne les lit et ne les règle que du côté en service (« — » tant que le SUB ne l'a pas été) ; sinon, à la face avant du TRX. |
| **BACK** | Ferme le tableau ouvert. |
| **FINE/FAST** | Appui bref : FINE (accord fin). Appui d'1 s : FAST. Le TRX suit. |
| **LOCK** | Administrateurs seulement. |
| Voyants **BUSY/TX** SUB / MAIN | Rouge sur le VFO qui émet. |
| Pas à distance | QMB, V/M, M▸V, PMG, MOX, MESSAGE / PLAY / RECORD ; le VOX peut seulement être coupé. **S-DX** (Super DX, renfort des signaux faibles) : pas de commande CAT, à régler à la station. |

**Boutons**

| Bouton | Ce que ça fait |
|---|---|
| Grand bouton | Fréquence du récepteur actif. |
| **SUB DIAL** | Fréquence du VFO-B (SUB). Clic : récepteur actif MAIN ⇄ SUB, comme sur le TRX (en double réception seulement, par sécurité). |
| **SUB DSP** et **MAIN DSP** AF/RF/SQL | Centre : AF ; bague : RF. **Appui d'1 s** (ou clic sur le cadre de son filtre) : écran DSP de ce récepteur — grand filtre, onglets SHIFT, WIDTH, NOTCH, CONTOUR (APF en CW) ; tourner règle, pousser : onglet suivant, appui d'1 s : fermé. |
| **FUNC** | **Appui de 2 s** : écran FUNC (ci-dessous). Écran fermé : tourner règle la dernière case choisie. |

**L'écran FUNC** (appui de 2 s sur FUNC ; nouvel appui de 2 s : sortie)

- 3 pages SSB / CW / FM-C4FM, comme sur le TRX : D-LEVEL, ATT, IPO, DNF, AGC, MIC EQ, PROC LEVEL, TUNER, NB, DNR, ANT, TXW, RF POWER, MIC GAIN, AMC LEVEL, VOX GAIN / DELAY, MONI LEVEL, KEYER, BK-IN, CW SPEED / PITCH, BK-DELAY, ZIN, CW SPOT, RPT SHIFT, SQL TYPE, TONE FREQ…
- **Tourner FUNC** : déplace le cadre orange. **Pousser FUNC** : règle la case (tourner change la valeur, pousser à nouveau : fini). FWD / BACK : page suivante / précédente. À la souris : clic sur une case, puis − / + ou molette.
- Page 3 (FM / C4FM) : **SQL TYPE** dans tous les modes (OFF, ENC, TSQ, DCS, PR FREQ, REV TONE) ; **TONE FREQ** (67.0 à 254.1 Hz) et **DCS** (023 à 754) en FM, en gris dans les autres modes.
- **DTMF** : écran DTMF CODE du TRX — clavier à gauche, mémoires 1 à 10 à droite (▲ ▼), relues sur le TRX. Choisissez une mémoire, tapez le code (16 caractères au plus) : il part au TRX à la fin de la frappe (main prise). Une mémoire ne s'efface pas par le CAT ; rien n'est émis depuis cet écran.
- Au TRX seulement (pas de commande CAT) : APRS S.LIST / M.LIST, APRS BCN-TX, DG-ID TX / RX, HOME, REV, T-CALL.

**Les menus du TRX** (administrateurs)

- **RADIO**, **CW**, **OPERATION**, **DISPLAY**, **EXTENSION**, **APRS SETTING** (case du bas de la page 3) et **APRS BEACON** (case APRS BEACON, en FM) sont **réservés aux administrateurs** ; les autres opérateurs ont le message « réservé aux administrateurs », et le serveur le vérifie aussi.
- Comme sur le TRX : titre, sous-menus à gauche, 5 réglages à droite avec leur valeur relue sur le TRX (« lecture sur le TRX… » pendant la lecture) ; ▲ ▼, molette ou FUNC pour défiler ; BACK : retour à l'écran FUNC.
- **Clic sur un réglage** (cadre jaune) : ses valeurs possibles s'affichent dessous, l'actuelle en surbrillance ; − / +, molette ou FUNC : la valeur part au TRX et elle est relue. Tant que l'écran est ouvert, le sous-menu est relu toutes les 8 s.
- Les valeurs suivent l'écran du TRX (puissances de la tête Field en dixièmes de watt : 6.0W sur batterie, 10.0W en HF ; RPT SFT FREQ par pas de 50 kHz ; symboles APRS « /> (Car) »…).
- **DATE&TIME** : lus sur le TRX ; bouton « Mettre à l'heure de votre PC » (main prise). **PRMTRC EQ** (TX AUDIO) : étiquette TRX EQ, réglés par les profils (bouton « Ouvrir TRX EQ »).
- **Toujours bloqués**, même pour les administrateurs (ils couperaient la station) : liaison CAT-1 et CAT-3, MOD SOURCE, USB MOD GAIN, RPTT SELECT, PC KEYING, CW MEMORY 5, égaliseur d'émission (par les profils), AUTO POWER OFF.
- Relus mais à changer au TRX : les textes (MY CALL, CALLSIGN APRS, messages, statuts, groupes…). Pas de commande CAT : WIRES-X, DAY / MONTH… À la station seulement : SD CARD, SOFT VERSION, CALIBRATION, RESET.
- **Attention** : BEACON TYPE en AUTO ou SMART fait émettre le TRX tout seul.

| Menu | Sous-menus |
|---|---|
| RADIO | MODE SSB, AM, FM, DATA, RTTY, DIGITAL, WIRES-X |
| CW | MODE CW, KEYER |
| OPERATION | GENERAL, BAND-SCAN, RX-DSP, TX AUDIO, TX GENERAL, KEY/DIAL, OPTION |
| DISPLAY | DISPLAY, UNIT, SCOPE, VFO IND COLOR |
| EXTENSION | DATE&TIME, MY POSITION, SD CARD, SOFT VERSION, CALIBRATION, RESET |
| APRS SETTING | GENERAL, MSG TEMPLATE, MY SYMBOL, DIGI PATH |
| APRS BEACON | BEACON SET., AUTO BEACON, SmartBeac., BEACON TEXT |
| APRS FILTER | LIST SETTING, STATION LIST, POPUP, RINGER, MSG FIL. |

**Écoute et modes**

- Bouton **🎧 Stéréo MAIN | SUB** : double réception, MAIN dans l'oreille gauche et SUB dans la droite (le FTX-1 sort ses deux récepteurs en stéréo sur l'USB). La double réception n'est possible que si l'un des VFO est au-delà de 118 MHz, pas avec deux fréquences HF. Dans /ftx1/digi.html, le 2e décodeur RTTY lit alors le SUB, avec sa cascade.
- En CW-L / CW-U, le BK-IN se met en service tout seul à chaque passage en CW. L'émission FT8 automatique part toujours du VFO principal.

Un seul récepteur. L'écran est celui de l'IC-7300 ; pas de rangée de touches sous le scope.

**L'écran**

- **En haut** : TUNE ; l'indicateur **TX** (rouge sur noir en réception dans une bande amateur, blanc sur rouge en émission, barré hors des bandes amateur) ; le mode dans son badge bleu (clic : tableau des modes) ; le dessin du filtre (il suit FIL1 / 2 / 3 et le TWIN PBT) ; la case FIL (clic : FIL suivant) ; l'heure ; la case du bouton MULTI (« RIT ΔTX » quand ils sont en service) ; le badge orange **SPLIT** ; **RFG** en orange sous le mode quand le gain HF (RF/SQL) n'est pas au maximum.
- **Dessous** : voyants P.AMP, ATT, IP+, NB, NR, AN / MN, COMP, VOX, BK-IN, AGC ; bargraph **S/Po** (clic : S/SWR, S/ALC, S/COMP, S/Vd, S/Id, mesure montrée en émission) ; « VFO A » et la grande fréquence (clic : taper une fréquence). À sa droite : décalage RIT / ΔTX, ou en SPLIT la fréquence de l'autre VFO (en rouge pendant l'émission ; le VFO d'émission passe en grand).
- **Sous la fréquence**, par défaut : une bande de scope et les mesures, comme le METER du TRX (ALC, COMP, SWR, Id, Vd, TEMP — la température n'est pas relue par le CAT).
- Un réglage qui change (P.AMP, ATT, AGC, NB, NR, NOTCH, FILTER, COMP…) s'affiche un instant au milieu de l'écran, comme sur le TRX.

**Le scope du TRX**

- Le spectre et la cascade sont ceux de l'IC-7300 lui-même (CI-V 27 00, environ 10 images par seconde, relayés par la page Station seulement quand une page IC-7300 est ouverte) : 0 au milieu, échelle qui suit le SPAN (±2,5k → −2.0 … +2.0 ; ±250k → −200 … +200), bornes en FIX.
- **Clic sur le spectre ou la cascade** : le VFO va sur la fréquence cliquée (pas de 100 Hz, 10 Hz en CW ; avec la main).
- Réglage nécessaire sur le TRX : SET → Connectors → CI-V : « CI-V USB Port » = Unlink from [REMOTE] et « CI-V USB Baud Rate » = 115200. Sinon, la cascade montre le son reçu.

**Touches et boutons**

| Sur la face avant | Ce que ça fait |
|---|---|
| **TWIN PBT** (en haut à gauche) | Centre : PBT intérieur ; bague : PBT extérieur ; clic : CLR (les deux au milieu). Quand on le tourne ou le pousse (ici ou sur le TRX), le cadre **BW / SFT** s'affiche 2 s sur le scope : bande passante, décalage, dessin du filtre avec ses bords en Hz. |
| **P.AMP/ATT** | Clic : OFF → AMP1 → AMP2 ; appui long : ATT. |
| **MULTI** | Poussé : menu MULTI du mode (RF POWER, MIC GAIN, COMP, MONITOR ; en CW : KEY SPEED, CW PITCH), réglé en tournant le bouton. |
| **FUNCTION** | Écran FUNCTION : P.AMP/ATT, AGC, NOTCH, NB, NR, IP+, VOX (BKIN en CW), COMP, TBW (WIDE / MID / NAR), MONI, avec l'état sous chaque touche (cadre bleu clair = en service). Un clic change le réglage sur le TRX (VOX : seulement coupé à distance). |
| **MENU** | Écran MENU, 2 pages (boutons ① ② et ↩) : voir le tableau suivant. |
| **M.SCOPE** | Grand écran des mesures, sans scope (grande fréquence, grand S/Po, ALC, COMP, SWR, Id, Vd, TEMP) ; 2e appui : écran par défaut. |
| **QUICK** | QUICK MENU : BAND, SPLIT, A=B, A/B, TUNER, TUNE, LOCK. |
| **EXIT** | Ferme le tableau ouvert. |
| **▼ ▲** | Bande précédente / suivante. |
| **A/B** | Passe sur l'autre VFO (« VFO A » / « VFO B » au-dessus de la fréquence ; le CI-V ne dit pas quel VFO est en service : la page le suit quand on appuie sur A/B depuis le dashboard ou sur le TRX). Appui long : A = B. |
| **MPAD** | Note la fréquence dans le MEMO PAD de la page. |
| **CLEAR** | RIT / ΔTX à zéro. |
| **TRANSMIT** | Émission maintenue. |
| **XFC** | En SPLIT, tant que vous le tenez : les deux VFO sont inversés (écoute de votre fréquence d'émission), remis au relâchement. Hors SPLIT : rien. |
| **AUTO TUNE** (CW) | Accorde le TRX sur le signal CW le plus fort à ± 400 Hz de votre tonalité (pitch), trouvé dans la BF reçue (il faut écouter le TRX) ; RIT en service : c'est le RIT qui est corrigé. « AUTOTUNE » s'affiche un instant ; signal trop faible : un bip. |

**L'écran MENU**

| MENU → | Ce que ça fait |
|---|---|
| **SCOPE** | SPECTRUM SCOPE. Rangée <1> : **SPAN** (±2,5k … ±500k), **HOLD**, **CENT/FIX** (en FIX : EDGE 1 à 4, bords envoyés par le TRX, grille « …k/10dB », « << » / « >> » quand la fréquence en sort ; appui long : SCROLL-C / SCROLL-F), **EXPD/SET** (scope agrandi). Rangée <2> : **REF** (−20 à +20 dB au grand bouton ou à la molette, DEF = 0 dB ; nouveau clic : fin), **SPEED** (SLOW / MID / FAST), **MARKER** (repère T). **Appui long sur EXPD/SET** : SCOPE SET, 4 réglages par page comme sur le TRX (Scope during Tx, Max Hold, CENTER Type Display, Marker Position, VBW, Averaging, Waveform Type, Waterfall…, couleurs en lecture seule ; **Fixed Edges** : les 3 bords de la tranche en cours, clic = saisie « bas-haut » en kHz). Avec M.SCOPE, le scope se met sous le grand S/Po. |
| **AUDIO** | AUDIO SCOPE sous la bande du scope : FFT 0 – 4,0 kHz avec sa cascade, oscilloscope à droite. Touches **ATT** de la FFT (OFF, 10, 20, 30 dB ; appui long : OFF), **HOLD**, **LEVEL** de l'oscilloscope (0, −10, −20, −30 dB), **TIME** (1, 3, 10, 30, 100, 300 ms/Div ; 100 au départ). ATT, LEVEL et TIME n'ont pas de commande CAT : ils se règlent dans la page et sont retenus dans ce navigateur. **EXPD/SET** : AUDIO SCOPE agrandi ; appui long : AUDIO SCOPE SET relu sur le TRX (Waveform Type Fill / Line et Waterfall Display modifiables, couleurs en lecture seule). EXIT : retour. |
| **VOICE** (phonie) | VOICE TX. **T1 … T8 sont vos propres mémoires vocales**, enregistrées avec votre micro et gardées sur le serveur : vous les retrouvez sur tout PC (l'IC-7300 garde les siennes sur sa carte SD). **Clic sur T1 … T8** : la mémoire part en phonie, au rythme réel, avec les contrôles du PTT (main, bandes, puissance, VOX, ROS) ; **appui d'1 s** : répétée toutes les Repeat Time secondes, 2 minutes au plus ; un clic sur une touche T (ou le PTT) l'arrête. **TX LEVEL** : niveau d'émission des mémoires (50 % = niveau enregistré ; DEF = 50 %). **REC/SET → REC** : choisissez T1 … T8, ● REC (micro en service : bouton MICRO sous la face avant ; 30 s au plus), ■ STOP, ▶ pour écouter dans la page (rien n'est émis), NAME (16 caractères, affiché sous la touche), CLEAR. **REC/SET → SET** : Auto Monitor (vous entendez la mémoire pendant qu'elle part) et Repeat Time (1 à 15 s). |
| **KEYER** (CW) | Mémoires M1 … M8 du manipulateur du TRX, relues sur le TRX ; un clic émet la mémoire (« * » = numéro de concours, compté après l'envoi ; touche −1 pour revenir en arrière). Les mémoires se modifient sur le TRX. |
| **METER** | Les mesures sous la bande du scope. |
| **SWR** | SWR GRAPH : ROS relevé pendant vos émissions (TUNE, porteuse, phonie), en barres par fréquence, rouge au-dessus de 1.5 ; STEP 10k / 50k / 100k / 500k, BAR 3 à 13 barres ; RECALL : graphe centré sur la fréquence du dernier ROS relevé, sans bouger le VFO (nouveau clic : le graphe suit de nouveau le VFO). La mesure automatique ▷■ n'émet pas à distance. |
| **MEMORY** | Canaux mémoire du TRX relus par le CAT ; clic : fréquence et mode dans le VFO. |
| **SCAN** | Balayage PROGRAM (P1 – P2) ou ΔF (± ΔF SPAN), FINE ; en réception seulement ; nouveau clic sur PROG ou ΔF : arrêt. **SET** : SCAN Speed (Slow / Fast) et SCAN Resume (OFF / ON), relus sur le TRX ; un clic change la valeur. |
| **MPAD** | MEMO PAD : ▲ ▼, DEL, DEL ALL, **EXPAND** (10 lignes sur tout l'écran, sans le scope ; nouveau clic : normal). |
| **SET** | Réglages du TRX relus par le CI-V, 5 par page. **Modifiables** : Tone Control/TBW, Function, Display, Time Set (Date et Time réglés sur l'horloge de ce PC) — clic : valeur suivante, ou − à gauche / + à droite. La partie émission de Tone Control (SSB TX Bass / Treble, TBW WIDE / MID / NAR, AM et FM TX Bass / Treble) se garde aussi comme **profil de chaque opérateur** : bouton **TRX EQ** de la ligne SSB CONFIGURATION (« Lire le TRX », « Essayer », « Enregistrer ») ; il est mis au TRX quand vous prenez la main, et le réglage de la station est remis quand vous la rendez. **En lecture seule** : Connectors (liaison avec la station), langue, REF Adjust, Calibration Marker, Inhibit Timer ; Others : Information seulement (pas Touch Screen, Reset, Emergency). SD Card : pas à distance. |
| **RECORD**, **PRESET** | Pas de commande CAT. |

Photo de la tête de commande (Icom). Deux récepteurs : **MAIN à gauche**, **SUB à droite**. L'écran est celui du TRX à l'allumage.

**L'écran**

- **Colonne de gauche** : ANT, P.AMP, ATT, DIGI-SEL, IP+, AGC, COMP du récepteur sélectionné (clic pour changer ; barrette cyan à droite de la touche = en service, grise = OFF). **Appui d'1 s sur AGC** : tableau des constantes de temps AGC (SSB, CW, RTTY, PSK, AM, FM × FAST, MID, SLOW) — la case en cours se change au grand bouton ou à la molette, DEF = valeur d'usine, ↩ ou EXIT ferment ; un mode se règle quand le TRX y est. **Appui d'1 s sur DIGI-SEL** : colonne MULTI avec DIGI-SEL choisi (le bouton MULTI règle l'accord). En CW / RTTY / PSK, la 7e touche devient **1/4** : grand bouton 4 fois plus lent, 25 Hz par cran.
- **Chaque moitié** (MAIN, SUB) : en-tête **ANT · BW · SFT** (AN / MN ; case rouge NOTCH quand le NOTCH manuel est en service), S-mètre en barre (S · 1 · 3 · 5 · 7 · 9 · +20 +40 +60 dB ; en émission Po 0 – 200 W) et SWR, TX et puissance, « VFO [mode] [FIL] » et la grande fréquence. **RFG** en orange : le gain HF de ce récepteur n'est pas au maximum (tourner la bague extérieure de AF-RF/SQL, en général vers midi). DUAL-W / SPLIT au milieu.
- **Clic sur ANT, BW ou SFT** : fenêtre de réglage de ce récepteur — ANT 1 à 4 et RX ANT ; FIL1 / FIL2 / FIL3 et largeur (grand bouton, molette ou − / +) ; SFT : les deux PBT ensemble, CLR au centre.
- **Clic sur le mode** : fenêtre MODE (SSB — LSB sous 10 MHz, USB au-dessus —, CW ⇄ CW-R, RTTY ⇄ RTTY-R, PSK ⇄ PSK-R, AM, FM, DATA = USB-D1 même sous 10 MHz). Clic sur FIL : filtre suivant. ↩ ou EXIT ferment ces fenêtres.
- **Fréquence** : clic sur un chiffre des kHz ou des Hz → petit ▼ au-dessus ; le grand bouton et la molette (sur la fréquence) changent alors ce chiffre (nouveau clic sur le même chiffre : ▼ ôté). Appui d'1 s sur les MHz : pas de 1 MHz. **Clic sur les MHz** : BAND STACKING REGISTER (1.8 … 50, GENE : dernière fréquence et mode de chaque bande, retenus dans ce navigateur) et **F-INP** (clavier du TRX ou du PC : « 14.074 » puis ENT ; SPLIT met la fréquence tapée sur le SUB et le SPLIT en service ; MEMO pas à distance).
- **Petit écran de droite**, à tour de rôle avec la touche **SUB DISP** : le galvanomètre (S, Po, SWR, COMP, ALC, Vd ; clic : fenêtre METER — mesure de l'aiguille en émission, ou barres Multi-function), le filtre du récepteur sélectionné (grille, spectre et cascade du son reçu dans la bande passante ; FIL, SHARP / SOFT et MN apparaissent au toucher pendant 10 s), les touches de bandes (1.8 … 50, GENE, F-INP).
- Message « TRX muet : RF deck alimenté et relié à la tête ? » : le TRX ne répond pas. À la station : vérifier que le RF deck (le gros boîtier) est alimenté et relié à la tête de commande, puis redémarrer l'IC-7760.

**Le scope**

- SPECTRUM SCOPE : le scope du TRX, envoyé par le CI-V (sans lui : le son reçu). En **DUAL** : MAIN en haut, SUB en bas, chacun avec sa cascade, cadre orange autour de celui du VFO actif. Sans DUAL-W : un seul scope (celui du VFO en cours), galvanomètres à aiguille en haut (celui du SUB grisé), fréquences plus grandes.
- **Clic** : loupe ×3 autour du point cliqué ; clic dans la loupe : le VFO de ce scope va sur cette fréquence ; clic ailleurs : loupe fermée. Bouton **enfoncé et glissé** : la fréquence suit la souris.
- Bandeau comme sur le TRX, avec les réglages relus pour le récepteur sélectionné : M (Max Hold), S, T (Scope during Tx), HOLD, vitesse ▸▸▸ / ▸▸ / ▸, RBW et VBW, CENTER / FIX / SCROLL, MAIN (rouge) ou SUB (bleu), « Grid 5k/10dB ». Sous la cascade : fréquences en MHz et ±SPAN.
- Rangée **<MENU1>** : SPAN (EDGE en FIX), HOLD, CENT/FIX (appui long : SCROLL-C / SCROLL-F), MAIN/SUB (VFO actif), DUAL (un ou deux scopes), EXPD/SET — comme sur l'IC-7300. **Appui d'1 s sur <MENU1>** : rangée **<MENU2>** — REF (molette : ± 0,5 dB ; appui d'1 s : 0 dB), SPEED, RBW (WIDE / MID / NAR), VBW (NARROW / WIDE), MARKER ; nouvel appui d'1 s : retour. **Appui d'1 s sur EXPD/SET** : SCOPE SET, 3 pages dans l'ordre du TRX (dont Dual Scope Type, Dual Scope Auto Select, Fixed Edges de la tranche en cours). Colonne MULTI ouverte : EXPD/SET disparaît.

**Touches et boutons**

| Sur la face avant | Ce que ça fait |
|---|---|
| **MAIN** / **SUB** | Récepteur du grand bouton (bande courbe blanche au-dessus du grand bouton). NB, NR, NOTCH, APF/TPF, TWIN PBT et FIL agissent sur ce récepteur, comme sur le TRX. |
| **CHANGE** | Échange MAIN et SUB ; appui d'1 s : MAIN = SUB. |
| **DUAL-W** | Double réception (met aussi les scopes en DUAL). |
| **SPLIT** | Émission sur le SUB. |
| **XFC** | Tant qu'on le tient : écoute de la fréquence d'émission. |
| **RIT** / **ΔTX** / **CLEAR**, bouton **RIT/ΔTX** | Décalage RIT / ΔTX ; CLEAR : à zéro. |
| **TWIN PBT** | Bague : largeur (BW) ; bouton : décalage (SFT) du récepteur sélectionné. Un cadre BW / SFT s'affiche 2 s (à gauche pour le MAIN, à droite pour le SUB) ; voyant blanc dès que la bande passante est décalée ou rétrécie ; pousser (CLR) : remis au milieu. |
| **MAIN AF ◎ RF/SQL**, **SUB AF ◎ RF/SQL** | Volume et gain HF de chaque récepteur. |
| **NOTCH** | OFF → AN → MN (pas d'AN en CW). En MN : case MN à droite de FIL et colonne NOTCH à droite — POSITION au bouton MULTI ou à la molette, WIDTH : WIDE → MID → NAR ; repère « N » orange dans le petit écran. |
| **NB**, **NR** | Clic : ON / OFF. **Appui d'au moins 1 s** : colonne de réglages (NB : LEVEL, DEPTH 1 – 10, WIDTH 1 – 100 ; NR : LEVEL 0 – 15) ; clic sur une case puis bouton MULTI. |
| **APF/TPF** | Filtre audio de crête (CW) : OFF → WIDE → MID → NAR. |
| **TUNER** | Coupleur en service / hors service ; appui d'au moins 1 s : accord (émission courte, avec la main). |
| **VOX/BK-IN** | En CW : BK-IN OFF → SEMI → FULL. En phonie : VOX (à distance, seulement coupé). |
| **TRANSMIT** | Émission maintenue (clic : émission, clic suivant : réception). |
| **AUTOTUNE** (CW) | Accorde le récepteur sur le signal CW reçu, pour qu'il tombe sur votre tonalité (pitch). |
| **MULTI** | Clic : colonne MULTI à droite de l'écran — RF POWER, MIC GAIN, COMP, DIGI-SEL, MONITOR (en CW : RF POWER, KEY SPEED, CW PITCH, DIGI-SEL, SIDETONE ; en RTTY / PSK : RF POWER, DIGI-SEL, MONITOR). Clic sur une case puis tourner MULTI ; clic bref sur une case déjà choisie : ON / OFF (DIGI-SEL, COMP, MONITOR) ; ↩ : sortie. |
| **MENU** | Écran MENU du TRX : voir le tableau suivant. |
| **FUNCTION** | Panneau FUNCTION sous le scope (raccourci) : APF (CW), NOTCH, NB, NR, TRACKING / VOX (BK-IN en CW), TBW, MONI, DPD ; clic : valeur suivante ou ON / OFF, cadre bleu = en service. FUNCTION ou EXIT le ferme. |
| **M.SCOPE** | À chaque appui : scope + MULTI-FUNCTION METER → METER seul → scope seul. Un appui d'1 s sur l'échelle des mesures du grand écran affiche aussi le METER seul. EXIT ne change pas cet écran. |
| **QUICK** | Tableau des bandes. |
| **EXIT** | Ferme le tableau ou le menu ouvert. |
| Voyants | POWER bleu : TRX relié à la station. Blanc dans TUNER, NB, NR, APF/TPF, NOTCH : fonction en marche. Bleu dans VOX/BK-IN. TX/RX : vert en réception, rouge pour le VFO qui émet. |

**L'écran MENU**

| MENU → | Ce que ça fait |
|---|---|
| **METER** | MULTI-FUNCTION METER sous le scope raccourci : S, Po, ALC, COMP, SWR, Id, S du SUB, Vd (TEMP ne se lit pas par le CI-V) ; P-HOLD : maintien des crêtes. |
| **AUDIO** | L'écran M.SCOPE. |
| **SWR** | Relevé en émission. |
| **ANTENNA** | ANTENNA MEMORY : antenne 1 – 4 de chacune des 12 tranches de fréquences (tranche en cours en bleu clair ; clic : antenne suivante) ; [ANT] Switch Manual / Auto ; Temporary Memory ; TYPE ANT1 – ANT4, RX-ANT et tuner externe en lecture seule. Les réglages de l'ANTENNA MEMORY, TEMP-M et [ANT] SW sont réservés aux administrateurs. Sortie : ↩ ou EXIT. |
| **SET** | **Tone Control/TBW** : RX (SSB, AM, FM, CW, RTTY, PSK : RX HPF/LPF, RX Bass, RX Treble) et TX (SSB : TX Bass, TX Treble, TBW ; SSB-D : TBW ; AM, FM : TX Bass, TX Treble) — clic sur un réglage : fenêtre + / − (ou grand bouton, ou molette) ; ↩ ou EXIT envoie la valeur au TRX. **Display** (3 pages, dans l'ordre du TRX : LCD Backlight, LED Bright, Display Font, Meter Response / Type / Peak Hold, Memory Name, Filter Effect Screen, Screen Saver, External Display, Opening Message ; My Call et Display Language en lecture seule). Un réglage à liste ouvre une fenêtre de choix (valeur en service en bleu clair). **Others → Information** : versions du firmware (pas lisibles par le CI-V : relevées à la main, à mettre à jour après une mise à jour du TRX). **Network** : lecture seule, administrateurs ; jamais modifié à distance (cela couperait la liaison entre la tête et le bloc RF). DPD Adjustment, SD Card, USB Flash Drive : au TRX. |
| **MEMORY**, **SCAN**, **MPAD**, **RECORD**, **PRESET** | Grisés : pas encore à distance. |

<a id="sdr"></a>
### 11.2 Page SDR (comme SmartSDR de Flex)

Nouvelle page de la 0.44.58, à l'adresse **https://votre-serveur/sdr** (bouton `📡 SDR` du dashboard et des faces avant). Elle montre la bande comme le logiciel **SmartSDR** des Flexradio : un grand **spectre** (panadapter) en haut, la **cascade** dessous, et **vous accordez le TRX en cliquant sur les signaux**. Elle sert aussi sur un téléphone.

Le spectre vient de l'une de ces deux **sources** :

| Source | TRX | Ce qu'on voit |
|---|---|---|
| **Scope du TRX** | IC-7300, IC-7760 | Le scope de l'écran du TRX (envoyé par le CI-V). CENTER : ±2,5 kHz à ±500 kHz autour du VFO ; FIX : entre les bords EDGE. IC-7760 en DUAL : MAIN en haut, SUB en bas. |
| **RX888** | tous les TRX | Le récepteur SDR de la station (RX888 MkII, par SDR++ et l'agent SDR) : **0 à 60 MHz**, avec un zoom jusqu'à quelques kHz. |
| **RX888 simulé** (0.44.61) | tous les TRX | Pour essayer la page sans récepteur, comme « Tester sans radio » de la page Station : bouton `Tester sans RX888 (simulation)`, ou `SRC` → « RX888 simulé (démo) ». Spectre 0–60 MHz **inventé** (CW, FT8, SSB, radiodiffusion, un signal à chaque spot du cluster), bandeau orange « SIMULATION ». Les clics accordent quand même le vrai TRX. |

- **AUTO** (bouton `SRC`) : la page passe toute seule sur le **RX888** quand le récepteur choisi est sur l'antenne du RX888 (**ANT 2**), et revient au scope du TRX avec une autre antenne. Sur un TRX sans scope (Yaesu), le RX888 reste affiché avec un bandeau « le RX888 écoute l'antenne d'ANT 2 ». `SRC` permet aussi de forcer l'une ou l'autre source.
- **Drapeau** de chaque récepteur (A = MAIN, B = SUB) : antenne, largeur du filtre, **TX** (rouge : récepteur qui émet ; SPLIT sur l'IC-7300), la **fréquence en grand** (clic : la taper, par exemple 14.074 ou 14074) et le mode. Trait **rouge** : fréquence d'émission ; jaune : l'autre récepteur. Le drapeau **B** n'apparaît que quand le SUB écoute (DUAL RX, DUAL WATCH sur l'IC-7760), qu'il est choisi (sur le TRX ou par `B · SUB`) ou qu'il émet en SPLIT (0.44.59).
- **Bande passante grisée** sur le spectre et la cascade. Ses **bords se tirent à la souris**, sur le spectre **ou dans la cascade** (prenez les **petites poignées grises**, une sur le spectre et une dans la cascade de chaque côté : elles passent devant le trait du VFO, tout proche du bord en SSB ; la largeur s'affiche pendant le geste, avec « max » quand le TRX ne va pas plus large, par exemple 4.0K en SSB sur les Yaesu ; si la bande passante est plus étroite que les poignées, le sens du geste choisit le bord) : un bord bouge, l'autre reste en place ; avec **Maj**, les deux bords s'écartent ou se rapprochent ensemble. Icom : c'est le TWIN PBT ; sur l'IC-7760, tirer plus large que le filtre élargit aussi le filtre (BW). Yaesu (0.44.62) : la largeur (WIDTH, par crans du TRX) et l'IF SHIFT ; NARROW se coupe tout seul. `PBT CLR` (Icom) ou `SHIFT 0` (Yaesu) recentre la bande passante.
- **Un panorama par VFO** (0.44.62, RX888 et RX888 simulé) : sur les TRX à deux récepteurs (FTDX101, FTX-1, FTDX5000, IC-7760), quand le SUB sert, le panorama du VFO A est en haut et celui du VFO B en bas, chacun avec sa cascade, sa bande et son zoom (par exemple 20 m en haut et 40 m en bas). Clic, molette et `BAND` d'un panorama agissent sur son VFO. Sur les TRX à un seul récepteur (IC-7300, FTDX10, FT-710), un seul panorama. `DISP` → « Un panorama par VFO » : décocher pour revenir à un seul panorama avec A et B. Avec le scope de l'IC-7760, c'est le DUAL du TRX qui fait la même chose.

| Geste | Ce que ça fait |
|---|---|
| **Clic** sur le spectre ou la cascade | La bande passante se place sous la souris (en CW : le signal pile sur la fréquence). |
| **Clic sur un spot** (indicatif en haut du spectre) | Le TRX s'accorde sur le spot du DX cluster. |
| **Molette** | Zoom autour de la souris, comme KiwiSDR et OpenWebRX (0.44.85) : vers le haut = plus étroit, jusqu'à 1 kHz de large (RX888) ; scope du TRX : SPAN suivant / précédent. Sous ~5 kHz, l'image est agrandie sans plus de détail (un point de FFT ≈ 61 Hz, 30 Hz avec `--fft-max 21`). `DISP` › « Molette sur le spectre » : « Accord » pour l'inverse. |
| **Ctrl + molette** (ou flèches ← →) | Pas d'accord (AUTO : 10 Hz en CW / RTTY / DATA, 100 Hz en SSB) ; Maj : × 10. |
| **Glisser** le fond | RX888 : déplace la vue dans la bande (la fréquence ne change pas). Scope du TRX : accord continu. |
| **Glisser le trait** d'un récepteur | Accord continu. |
| **Tirer un bord** de la bande passante (spectre ou cascade) | Élargit ou rétrécit le filtre ; **Maj** : les deux bords ensemble. |
| Boutons `+` `−` | Zoom (RX888, largeur divisée ou multipliée par 2) ou SPAN du scope du TRX. |
| **Échelle de droite** (RX888, en dBFS) | Glisser vers le haut / le bas ; molette : plage ; double-clic : automatique. |
| Bande grise entre spectre et cascade | Glisser : leurs hauteurs. |

- Colonne de gauche : `BAND` (bandes ; le TRX reprend la dernière fréquence et le dernier mode de chaque bande, et la vue du RX888 couvre la bande), `ANT` (antenne du récepteur), `DISP` (couleurs de la cascade, noir, contraste, durée, moyenne, pic, spots, bords des bandes, pas d'accord ; commandes du scope du TRX : CENTER / FIX, SPAN, EDGE, SPEED, HOLD, REF, DUAL), `SRC` (source).
- Panneau de droite (bouton `☰` sur un téléphone), à la manière d'OpenWebRX et de KiwiSDR (0.44.86) : **Récepteur** (grande fréquence — clic pour la taper, 14.074 ou 14074 —, liste des bandes, S-mètre, A · MAIN / B · SUB), **Modes** (LSB, USB, CW, AM, FM, DATA ; les autres modes du TRX dans « Autres modes… »), **Modes numériques** (FT8, FT4, FT2, WSPR, JT65, MSK144, RTTY, JTTY, SSTV, FreeDV, FreeDATA, CW : ouvre le décodeur de la Remote Station, raccroché au dashboard qui a ouvert cette page par 📡 SDR ; avec la main, le TRX passe dans le bon mode et, en FT / MSK144 / RTTY, sur la fréquence d'appel de la bande), **Zoom** (− + Bande Tout ◎ recentrer), **Cascade** (noir automatique, noir, contraste, couleurs), puis filtres (Icom : FIL1 / FIL2 / FIL3, BW − / + sur l'IC-7760, PBT CLR ; Yaesu : largeurs toutes prêtes — SSB 1.8K à 4.0K, CW 50 à 2.4K, DATA et RTTY 250 à 4.0K —, `NAR` et `SHIFT 0`), écoute et volume.
- Tout passe par le serveur comme au dashboard : il faut **la main** pour accorder, et les mêmes sécurités s'appliquent.
- **Deux écrans** (0.44.60) : page SDR sur un écran, dashboard sur l'autre. Prenez la main **au dashboard** : la page SDR affiche `Main partagée` et accorde le TRX avec cette main, **sans la prendre**. Le dashboard suit la fréquence et le mode et reste **prêt à émettre** (PTT, FT8…). L'émission, le TUNE et la puissance restent au dashboard. Clic sur `Main partagée` : prendre la main sur la page SDR (le dashboard ne peut alors plus émettre).

> [!NOTE]
> **RX888 : mise en route (administrateurs).** SDR++ garde le RX888 sur le PC Windows de la station. Le petit **agent SDR** (Node.js 22) calcule le spectre sur ce PC et n'envoie que les lignes des vues ouvertes : quelques ko/s au lieu des 256 Mo/s du RX888. Dans SDR++ : source RX888 (SDDC), **64 MS/s**, fréquence centrale **32 MHz** (0 à 64 MHz). Module **IQ Exporter** (Module Manager) : mode **Baseband**, **TCP (Server)**, 127.0.0.1, port 1234, **Int16**, puis Start. Installez Node.js 22 ou plus, puis enregistrez `https://votre-serveur/agent/agent-sdr.js` et `agent-sdr.cmd` dans un dossier. Page SDR → `SRC` → `⚙ Agent SDR` → nouveau code. Dans ce dossier, une fois : `node agent-sdr.js --serveur https://votre-serveur --appairer CODE`. Lancez `agent-sdr.cmd` (il relance l'agent s'il s'arrête). `node agent-sdr.js --etat` vérifie la liaison avec SDR++ et mesure le débit. Réglages possibles : `--centre 32` (MHz, si SDR++ n'est pas centré sur la moitié du débit), `--bande 0-60`, `--ips 10` (images par seconde), `--fft-max 20` (2^20 points : 61 Hz par point à 64 MS/s). Antenne du RX888 côté TRX : `"sdrAnt": 2` dans config.json.

<a id="numeriques"></a>
## 12. Modes numériques

Les onglets du centre : **Modes**, **FT8 · FT4 · FT2**, **RTTY**, **WSPR**, **JT65**, **MSK144**, **JTTY**, **CW**, **SSTV**, puis **Logbooks**, le bouton `Log QSO` et **Synchro**. Avec la main, un clic sur l'onglet d'un mode numérique (FT8 · FT4 · FT2, RTTY, WSPR, JT65, JTTY, SSTV) met le TRX en **DATA-U** (USB-D sur l'IC-7300) sur le VFO écouté, même sous 10 MHz ; l'onglet **CW** le met en CW (CW-L sous 10 MHz, CW-U au-dessus ; CW-R / CW sur l'IC-7300), sauf s'il y est déjà. À droite des onglets FT8 · FT4 · FT2, RTTY, WSPR, JT65, JTTY et CW, la **carte de bande** montre les spots du DX cluster (voir 12.3, « Carte de bande »). Vous n'avez **aucun logiciel à installer** (pas de WSJT-X, FLDIGI…) : tout se fait dans la page.

- Le **décodage se fait sur le serveur**, à l'heure du serveur (synchronisée) : l'heure de votre PC et de celui du club n'a pas d'importance.
- Le son du TRX n'est envoyé que si quelqu'un écoute ou regarde un onglet de mode numérique : les décodages commencent quelques secondes après l'ouverture de l'onglet.
- **Liste des fréquences** (en haut de chaque onglet) : choisir une ligne envoie le TRX sur cette fréquence, en **DATA-U** (en CW pour l'onglet CW). Il faut avoir la main. Le bouton `↺` à côté ramène le TRX sur la fréquence choisie si quelqu'un a tourné le VFO entre-temps.
- **Cascade** : chaque onglet montre le spectre de 0 à 3000 Hz qui défile. Un signal est un trait coloré ; sa position horizontale est sa fréquence audio.
- **Ligne d'état** (à droite de la barre de l'onglet) : signale les problèmes (station hors ligne, BF non activée, TRX pas en DATA-U…) ou l'état du décodeur.
- **Émission** en FT8 · FT4 · FT2, MSK144, RTTY, JTTY, CW et SSTV, sous le **TX call** choisi dans la ligne Correspondant (ON5VL ou votre indicatif). Il faut avoir la main et l'émission autorisée. WSPR et JT65 sont pour l'instant en **réception** seulement *(bientôt)*.

**Réglages de la cascade** (au-dessus de l'échelle, communs à tous les onglets et gardés dans votre navigateur)

| Réglage | Ce qu'il fait |
|---|---|
| **Gain** | Contraste : plus à droite, les signaux faibles ressortent davantage. |
| **Zéro** | Niveau du fond : plus à droite, le fond est plus clair. |
| **Plat** | Rend le bruit de fond égal sur toute la largeur (corrige la pente du filtre du TRX). Laisser coché. |
| **Couleurs** | JTDX (par défaut : bruit bleu, signaux jaunes, forts en rouge), bleu, arc-en-ciel, gris. |
| **Vitesse** | Défilement rapide, normal ou lent (lent = signaux plus ramassés et plus d'historique), comme « Spd » de JTDX. |
| `↺` | Remet les réglages d'origine. |
| Poignée sous la cascade | À glisser vers le haut ou le bas : hauteur de la cascade et des listes (double-clic : taille d'origine). |

<a id="ft8"></a>
### 12.1 FT8 · FT4 · FT2

FT8 est un mode numérique fait pour les signaux très faibles : chaque station émet un court message pendant 15 secondes (une **période**), puis écoute pendant la période suivante. Un QSO complet prend environ une minute et demie. **FT4** est deux fois plus rapide (7,5 s), **FT2** encore plus (3,75 s).

**La barre du haut de l'onglet**

| Commande | Ce qu'elle fait |
|---|---|
| `FT8` / `FT4` / `FT2` | Choisit le mode ; le TRX va sur la fréquence d'appel de ce mode dans sa bande. FT2 est le mode rapide de Decodium (IU8LMC), incompatible avec le « FT2 » de WSJT-X Improved. |
| Liste des fréquences | Fréquences d'appel par bande (ex. 14.074 · 20m), et QO-100 (section 12.9). Avec `↺`, RX / TX, TX ← RX et RX ← TX, elle est dans la **barre de chaque VFO**, au-dessus de sa cascade : en double réception, le VFO-B a sa propre liste (il va sur la fréquence choisie, en DATA-U, sans toucher au VFO-A) et ses propres fréquences RX / TX. FT8 / FT4 / FT2, Période, Activité et DX restent en haut, communs aux deux VFO. Au bout de chaque barre de VFO, à droite de TX … Hz : `SYNCHRO` (heures, délai de la liaison, DT médian) ; pour revenir au mode, cliquez SYNCHRO en haut de la fenêtre ou `RETOUR` (pendant la synchro, RETOUR ramène à la page du mode ; ailleurs, il ferme la fenêtre et ramène au dashboard). |
| `↺` | Ramène le VFO sur la fréquence choisie dans sa liste (DATA-U). |
| RX … Hz / TX … Hz | Fréquences audio de réception (vert) et d'émission (rouge) dans la bande de 3 kHz. |
| `TX ← RX` | Émettre sur la même fréquence audio que la réception. |
| `RX ← TX` | Recevoir sur la fréquence audio d'émission. |
| **Période** AUTO / 0/15 / 15/30 | Dans quelle période émettre. « AUTO » : à l'opposé du correspondant choisi (c'est presque toujours ce qu'il faut) ; « 0/15 » = la 1re période (de 0 à 15 s, et de 30 à 45 s, en FT8), « 15/30 » = la 2e (de 15 à 30 s, et de 45 à 60 s). En FT4 : 0/7,5 et 7,5/15 ; en FT2 : 0/3,75 et 3,75/7,5. |
| **Activité** NORMALE / HOUND · FOX / HOUND · SuperFox | FT8 seulement. Pour contacter une **DXpédition** qui trafique en FOX ou en SuperFox (section « HOUND » plus bas). Choisi par celui qui a la main, pour toute la station ; en violet quand un mode HOUND est actif. |
| ☐ **Spot cluster** | Chaque QSO enregistré dans le carnet (fiche « QSO terminé », log automatique ou fiche Log QSO des onglets RTTY, JTTY et CW) est aussi spoté sur le DX cluster sous **votre indicatif d'opérateur**, pas le TX call (même case dans la fenêtre « QSO terminé » et dans les pages TRX SSB / TRX CW). Indépendamment de cette case, les stations FT8 / FT4 / FT2 **décodées** par la station sont envoyées toutes les 5 minutes à **PSK Reporter** (pskreporter.info), sous l'indicatif et le locator de la station, comme le fait WSJT-X. |
| `DUAL RX` (FTDX101) | En mauve quand les deux VFO sont affichés (deux cascades, quatre colonnes, deux cartes de bande). Clic : un seul VFO affiché (VFO-A), le TRX garde sa double réception ; nouveau clic : les deux. TRX en réception simple : le clic met DUAL RX en service sur le TRX (avec la main). |
| `■ Arrêter` | Au bout de la ligne des messages Tx1 à Tx7, à droite du texte libre (fond noir, cadre rouge). Coupe l'émission automatique tout de suite (« Halt Tx »). La barre `Espace` fait de même. |
| Horloge | Heure UTC du serveur. |

**La cascade** : **clic gauche** = fréquence de réception (drapeau vert « RX 1500 » et trait vert), **clic droit** = fréquence d'émission (drapeau rouge et trait rouge). Bouton **maintenu** (gauche pour la réception, droit pour l'émission) : le trait suit la souris en continu, comme en RTTY et en CW (FT8 · FT4 · FT2, WSPR, JT65, JTTY) ; ceux qui suivent l'opérateur le voient bouger. **TRX à un récepteur** (IC-7300, FTDX10, FTDX5000…, depuis la 0.42.40) : les réglages de la cascade (**Gain**, **Zéro**, **Plat**, **Couleurs**, **Vitesse**, ↺) sont sur la même ligne que la bande, ↺, RX / TX et SYNCHRO, à droite — une seule ligne au-dessus de la cascade. **Depuis la 0.44.10**, cette ligne est plus compacte pour tenir sur un écran 1920 × 1080 avec « 2 à la fois » et « Spot cluster » : curseurs Gain / Zéro plus courts, listes **🎨** (couleurs : JTDX, bleu, arc-en-ciel, gris) et **⏱** (vitesse : rapide, normale, lente) ; le nom complet s'affiche au survol. Elle ne passe sur deux lignes que si la fenêtre est plus étroite (moins d'environ 1 850 pixels). **Depuis la 0.44.12**, les curseurs **Gain** et **Zéro** s'allongent avec la place libre de la ligne (jusqu'à environ 160 pixels) et leur **valeur** (−20 à +20, 0 = d'origine) s'affiche en jaune à droite du curseur, mise à jour pendant qu'on le déplace (aussi dans les autres barres de réglages de la cascade). En double réception, chaque cascade garde sa ligne de réglages.

**Arrivée sur la page FT8 / FT4 / FT2** (onglet cliqué, ou page ouverte depuis le dashboard ; depuis la 0.42.53) : si vous avez la main et que le TRX n'est pas sur une fréquence d'appel du mode — par exemple passé sur 20 m en SSB à 14,205 MHz —, il va tout seul sur celle de sa bande (14,074 MHz en FT8, en DATA-U / USB-D) et la page l'annonce. Rien ne bouge pendant une émission ou une séquence en cours, ni si le TRX est déjà dans le segment FT (à 3 kHz près). Changer de bande ensuite : liste des fréquences d'appel (« 40 m · 7 074 kHz ») de la ligne au-dessus de la cascade. **Page RTTY** (depuis la 0.42.69) : de même, le TRX va sur la fréquence RTTY de sa bande (ex. 40 m : 7,074 FT8 → 7,040 MHz, DATA-U / USB-D) s'il n'est pas déjà dans le segment RTTY (à 10 kHz près, hors fréquences FT8 / FT4 / JT65) ; aussi par les boutons MODES de la face avant.

**Les listes** « Activité de bande » et « Fréquence RX » : **clic gauche** sur une ligne = réception sur la fréquence de ce message, **clic droit** = émission sur cette fréquence, **double-clic** (ou clic sur l'indicatif souligné) = répondre à cette station (correspondant). Ce rappel n'est plus écrit dans l'en-tête de la colonne Fréquence RX (depuis la 0.42.38), pour laisser la place au tableau DXCC.

**Le spectre**, sous la cascade (comme le « Spectrum » de WSJT-X) : courbe verte du niveau de chaque fréquence audio, moyennée sur les dernières lignes (mêmes réglages Gain, Zéro et Plat que la cascade) ; un signal ressort comme un pic. En haut à gauche du spectre, `X1` / `X2` / `X4` règlent sa **vitesse** : X1 = moyenne sur environ 6 s (courbe calme, les signaux réguliers ressortent), X2 = environ 2 s, X4 = presque instantané (gardé dans ce navigateur). Ils ne règlent que la courbe ; la vitesse de défilement de la cascade se choisit dans sa liste « Vitesse ». La **poignée entre la cascade et le spectre** règle la hauteur de la cascade ; la **poignée tout en bas** règle la hauteur du spectre (double-clic : taille d'origine). En double réception, le VFO-B a aussi son spectre, de la même hauteur.

**Les deux listes de messages**

- **Activité de bande** (à gauche) : tous les messages décodés. Les **CQ** sont en vert, les messages adressés à votre TX call (ON5VL, OR0L ou le vôtre) en rouge, vos propres émissions en jaune. `Effacer` vide la liste.
- **Fréquence RX** (à droite) : seulement les messages proches de votre fréquence de réception, c'est-à-dire votre QSO en cours. Chaque liste a son bouton `Effacer` : celui de l'Activité de bande vide l'historique des deux listes, celui de Fréquence RX ne vide que cette liste-là.
- Un trait sépare chaque période ; les messages sont classés dans l'ordre chronologique.
- **Largeur des deux listes** : glisser le trait vertical entre elles (double-clic : moitié-moitié).

| Colonne | Signification |
|---|---|
| UTC | Début de la période où le message a été reçu. |
| dB | Rapport signal/bruit (comme WSJT-X) : −24 = très faible, +10 = fort. C'est le report qu'on envoie. |
| DT | Décalage en temps du signal (secondes). Proche de 0 quand tout est bien calé. |
| Fréq | Fréquence audio du signal (Hz). |
| Message | Le texte décodé, par ex. « CQ F4ABC JN18 ». Une marque **a1**…**a7** à la fin indique un décodage obtenu grâce à l'aide a priori (voir plus bas). |
| PFX | Préfixe de l'entité DXCC de la station qui émet (ex. ON, F, DL, EA8). |
| Pays | Pays DXCC de la station qui émet. En double réception (deux VFO), les colonnes Pays et km sont masquées faute de place : restent le **préfixe (PFX)** et l'**azimut** (bearing). |
| km / Az | Distance et direction (azimut en degrés) depuis le club. « ≈ » : approximatif (pas de locator dans le message, centre du pays). |

- **Stations déjà contactées** : les messages d'une station déjà au carnet **sous le TX call actuel**, sur la même bande et dans le même mode, sont en vert barré (« worked before »). Avec un autre TX call, seuls les QSO faits sous cet indicatif comptent. Une station est barrée **dès la fin du QSO** (RR73 / 73), même avant son enregistrement dans le carnet. En appel CQ, la séquence automatique **ne répond jamais toute seule** à une station déjà contactée sur cette bande dans ce mode (un message le signale) : double-cliquez sur son message pour lui répondre quand même.

**Les messages Tx1 à Tx7** (sous les listes, comme dans WSJT-X)

| Message | Exemple | Quand |
|---|---|---|
| `Tx1` | F4ABC ON5VL JO20 | Répondre à un CQ (votre indicatif et locator). |
| `Tx2` | F4ABC ON5VL −12 | Donner le report au correspondant. |
| `Tx3` | F4ABC ON5VL R−12 | Accuser réception de son report et donner le vôtre. |
| `Tx4` | F4ABC ON5VL RR73 | Tout est reçu, au revoir. |
| `Tx5` | F4ABC ON5VL 73 | Dernier message. |
| `Tx6` | CQ ON5VL JO20 | Lancer appel. |
| `Tx7` | texte libre | Message libre de 13 caractères au plus. Clic droit ou `✎` pour le modifier. |

- **Un clic sur un message Tx** le fait partir à **chaque période** (une sur deux) jusqu'à la réponse, comme « Enable Tx » de WSJT-X. Il faut avoir la main, le VFO d'émission en **DATA-U** et une puissance dans votre limite.
- **Répondre à une station** : clic sur son **indicatif** (souligné en pointillé) ou **double-clic** sur son message. Elle devient le correspondant (indicatif, locator, report) et, avec la main, le bon message part dès la période suivante, à l'opposé de la sienne. Un clic ailleurs sur la ligne ne fait que régler la réception.
- **La séquence avance toute seule** d'après la réponse : son locator → Tx2 ; son report → Tx3 ; R+report → Tx4 (RR73) ; RRR ou RR73 → Tx5 (73). Après RR73 ou 73 : fin du QSO et la fiche **Enregistrer le QSO** s'ouvre déjà remplie (ou le QSO est enregistré tout seul, selon **Paramètres Logbook**).
- **Touches F1 à F7** (page FT8 / FT4 / FT2 et JT65, depuis la 0.42.36) : comme un clic sur **Tx1 à Tx7** (F7 = texte libre) ; **Échap** = `■ ARRÊTER`. F1 n'ouvre plus l'aide du navigateur et F5 ne recharge plus la page dans cet onglet (Ctrl + F5 recharge toujours). Avec la main seulement, comme les boutons.
- **Après un QSO** (liste de la barre FT8, à droite de Paramètres Logbook), quand vous lancez **CQ** (Tx6), comme WSJT-X avec « Call 1st » et le Tx laissé en service :
   - **CQ : répondre au suivant, sinon relancer CQ** (par défaut) : la station qui répond à votre CQ (la plus forte) est prise toute seule, et la **ligne verte RX** de la cascade va sur sa tonalité (comme WSJT-X ; la fenêtre Fréquence RX montre alors ses messages) ; à la fin du QSO, si d'autres vous appelaient pendant ce temps (dans les 2 dernières périodes), la plus forte est prise à son tour (« … vous appelait aussi »), sinon le CQ repart tout seul. Une station déjà contactée dans cette série n'est pas reprise. Le chien de garde arrête un CQ resté sans réponse (même message depuis quelques minutes) ; `■ Arrêter` arrête tout.
   - **Toujours CQ : après chaque QSO (même un appel)** (depuis la 0.42.41 ; **réglage par défaut depuis la 0.42.52** — ■ ARRÊTER ou Échap si vous ne voulez pas continuer) : comme le précédent, mais aussi quand c'est **vous qui aviez répondu à un CQ** (Tx1) : à la fin du QSO (73 reçu ou envoyé), réponse à la station suivante qui vous appelait, sinon **votre CQ relancé tout seul** sur votre fréquence d'émission.
   - **CQ : répondre au 1er, puis arrêter** : la station qui répond est prise toute seule, mais l'émission s'arrête à la fin du QSO.
   - **Arrêter (répondre à la main)** : rien n'est pris tout seul ; double-cliquez sur la station à qui répondre.
- **Sans réponse** (liste à droite d'Après un QSO : **3, 4** (par défaut), **5, 6, 8 essais** ou **jamais**) : quand le correspondant ne répond plus, après ce nombre d'envois du **même message** (appel Tx1, report Tx2 ou R + report Tx3) et la période suivante écoutée (sa réponse au dernier envoi est encore attendue), on l'abandonne : en appel CQ avec « répondre au suivant », réponse tout de suite à une **autre station qui vous appelait** (la plus forte, entendue dans les 2 dernières périodes, pas déjà contactée), sinon **CQ relancé** ; dans les autres cas (vous l'appeliez en Tx1, ou « répondre au 1er, puis arrêter »), l'émission s'arrête. Le compte repart à zéro dès qu'il répond (le message change). Un QSO abandonné n'est pas proposé au carnet. « Jamais » : comme WSJT-X, on insiste jusqu'au chien de garde.
- **Attente du décodage avant d'émettre** (depuis la 0.42.43) : pendant un QSO (ou un CQ qui attend une réponse), la séquence attend la **passe normale du décodeur** de la période qui vient de finir avant de lancer l'émission suivante — elle arrive 0,5 à 1,5 s après le début de votre période (audio venu du club par internet, puis calcul). Ainsi le bon message (R+report, RR73, 73…) part directement, au lieu d'un premier message « comme si rien n'était reçu » remplacé 1 s plus tard. L'émission peut donc commencer jusqu'à ~1,5 s après le début de la période en FT8 (les décodeurs d'en face l'acceptent : DT un peu plus grand). Le **premier message après votre clic** (bouton Tx, touche F1 à F7, double-clic) n'attend pas : il part au début de la période suivante (ou tout de suite si votre période vient de commencer : environ 0,5 s pour fabriquer le signal à la page Station du club depuis la 0.42.46, un peu plus si la liaison avec le club est lente).
- **2 à la fois : deux QSO en même temps** (0.43.85, comme MSHV « Multi Answering ») : en appel CQ, avec la case cochée, un **2e correspondant** (le meilleur de ceux qui vous appellent, appel de moins de 30 s, pas déjà contacté) est mené **en même temps** que le premier. Chaque émission porte **deux signaux** : à votre fréquence TX et **60 Hz plus haut en FT8** (**100 Hz en FT4**), chacun à la **moitié de l'amplitude** : même puissance crête, mais **−6 dB pour chaque station**. Le signal n'est plus à enveloppe constante : gardez une BF modérée et l'**ALC à 0**. Chaque QSO suit sa propre séquence (report, R-report, RR73) ; les deux lignes TX s'affichent dans la liste ; quand le premier QSO finit, le 2e devient le premier et une autre station qui appelle prend sa place. Deux QSO finis dans la même émission : deux fiches, l'une après l'autre. La **page Station du club doit être rechargée** (version 0.43.85) ; avec une ancienne page Station, la case garde l'ancien fonctionnement ci-dessous.
- **Ancien fonctionnement de « 2 à la fois »** (page Station avant la 0.43.85 ; la case à droite de `SYNCHRO` dans la barre du VFO-A, avec **Spot cluster**, depuis la 0.43.7 ; la réponse multiple de MSHV, le FOX de WSJT-X) : en appel CQ, au moment d'envoyer RR73, la station suivante de la file qui vous appelait (avec son locator, sur la même période) reçoit **son report dans la même émission** : « DL1AAA RR73; G4BBB <ON5VL> -08 ». Elle vous répond R-report, vous lui envoyez RR73 (peut-être avec la suivante)… : **un QSO toutes les 30 s** au lieu d'un toutes les 60 s. FT8 seulement ; indicatifs standard (pas de « / ») ; le report est arrondi au nombre pair (format du message) ; votre indicatif est transmis en abrégé (<…>), que la station connaît par votre CQ. WSJT-X, JTDX et MSHV récents décodent ce message ; si elle ne répond pas, son report repart en message normal (« G4BBB ON5VL -08 »), compté dans Sans réponse. Si c'est le correspondant qui a envoyé RR73, notre 73 est remplacé de la même façon par « RR73; » + report au suivant (0.42.56). Indicatif composé (F5OYA/P, HA/ES3H…, depuis la 0.42.58) : il part sous son empreinte, « DL1AAA RR73; <HA/ES3H> <ON5VL> -06 » ; la station concernée le lit en clair (son logiciel connaît son propre indicatif), les autres voient « <...> ». Ce message réunit la fin d'un QSO et le début du suivant : il ne permet pas de répondre à deux nouveaux appels à la fois. Une station mise en tête à la main (★) passe d'abord, seule. La page Station du club doit avoir été rechargée après la mise à jour. Depuis la 0.43.84, la station suivante peut avoir appelé jusqu'à **2 minutes** avant (avant : 30 s, et une station qui n'appelait qu'une fois n'était pas reprise).
- **RR73 pas reçu** (0.43.84) : si le correspondant renvoie son R-report juste après votre RR73 (il ne l'a pas reçu), le **RR73 repart** (2 fois au plus, comme WSJT-X) au lieu d'un CQ ; le QSO n'est pas noté deux fois.
- **File d'attente** (sous les messages Tx1 à Tx7, depuis la 0.42.41 ; l'alternative au multi-QSO de MSHV) : pendant un QSO, les stations qui **vous appellent** s'affichent dans l'ordre où elles seront prises (numéro, indicatif, report, depuis combien de temps) ; **Maj + clic** sur un indicatif d'une liste (ou Maj + double-clic sur un message) **ajoute** une station qui ne vous appelle pas (✋, appelée en Tx1 à son tour, sur la période opposée à la sienne). À la fin du QSO (ou quand le correspondant ne répond plus, voir Sans réponse), la suivante est prise sans perdre de période : d'abord celle mise **en tête** (★, clic sur elle), puis celles ajoutées à la main, puis la plus forte de celles qui appellent. **✕** la retire, `Vider` vide la file. Ceux qui n'appellent plus depuis 2 périodes disparaissent ; les stations déjà contactées sont barrées et sautées. Les stations ajoutées à la main sont aussi appelées l'une après l'autre quand vous ne faites pas de CQ. Avec la main seulement.
- **Changer la fréquence d'émission pendant l'émission** (clic droit sur la cascade ou une liste, TX ← RX) : le signal passe **tout de suite** sur la nouvelle fréquence, au même instant du message, sans attendre la période suivante (comme WSJT-X) ; la ligne TX de la liste prend la nouvelle fréquence. Une page Station du club pas encore rechargée applique le changement à la période suivante.
- **Émission FT : …** (en haut à droite, avant l'état de la BF) : la sortie son vers le TRX sur la page Station du club, d'où part le signal — « sortie son du club active (USB Audio CODEC) · niveau 30 % · ALC limité à 10 % » en vert ; en jaune ou rouge, ce qui empêche l'émission (pas de sortie son choisie, sortie en pause). Elle se règle sur la page Station du PC du club (administrateurs : lien « page Station »), cadre « Audio du TRX ». **Administrateurs** : sur cette même ligne, `−` / `+` règlent le **niveau d'émission** (par pas de 5 %) et la liste **ALC max** la **limite d'ALC** (sans limite, 5 à 100 %) ; la page Station du club les applique tout de suite (la limite est gardée par le serveur). Les autres membres voient seulement l'état. Si l'émission sort trop faible, remontez le niveau et choisissez une limite plus haute (ex. 25 %), ou « sans limite » et surveillez l'ALC du TRX. Administrateurs : quand la sortie est active, la ligne se réduit à « Émission FT » (détail au survol), suivie des réglages **Niveau** − / + et **ALC max** (depuis la 0.43.4).
- **Quand part la réponse** : en FT8, une émission doit commencer au début d'une période (au plus 2,3 s de retard, sinon elle n'est plus décodée ; FT4 : 0,8 s). Les décodages arrivent vers 12,7 s : un clic avant la fin de la période du correspondant (ou dans les 2 premières secondes de la suivante) fait partir la réponse aussitôt. L'émission s'arrête toujours à la fin de la période. Un message en bas de l'écran dit quand votre réponse part.
- **Barre de période** (sous les listes) : verte en réception, rouge en émission ; elle se remplit au cours de la période.
- **Arrêts automatiques** : `■ Arrêter` ou `Espace` ; le même message envoyé « Sans réponse » fois sans réponse (voir plus bas) ; le même message depuis 6 minutes sans réponse ; main perdue.
- **Appeler une station encore en QSO** (depuis la 0.42.50) : vous pouvez l'appeler (double-clic, Tx1 ou F1) même si elle termine un QSO avec une autre station — vous êtes sur votre tonalité, vous ne gênez pas ce QSO. Tant qu'elle répond à l'autre, l'appel continue (avis « … termine un QSO avec … : on continue de l'appeler ») et ces appels ne comptent pas dans « Sans réponse » ; dès qu'elle vous répond, la séquence suit. (Avant, l'émission s'arrêtait dès qu'elle répondait à quelqu'un d'autre.)
- En **SPLIT**, le message part sur l'autre VFO, comme le PTT.

**Chasse (DXpédition…)** : dans la barre FT, le champ **DX** reçoit un ou plusieurs indicatifs ou préfixes séparés par des espaces (ex. `3Y0K VP8 FT8W`) ; après **Entrée**, l'Activité de bande ne montre plus que leurs messages, pour les deux VFO (trait doré à gauche, message en jaune ; cadre jaune autour du champ). Effacez le champ (contact fait) : plus aucun indicatif choisi, tout le trafic réapparaît aussitôt. Les colonnes Fréquence RX ne sont jamais filtrées (votre QSO).

**GUET (appel automatique, comme « Wait and Call » de WSJT-X Improved)** (0.43.68) : à droite du champ DX, tapez un ou plusieurs **indicatifs complets** (ex. `ON4XYZ 3Y0K`, pas de préfixe), puis le bouton `OFF` → `ON` (orange, avec la main, en FT8, FT4 ou FT2). Dès qu'une de ces stations est décodée **libre**, c'est-à-dire avec un message **CQ**, **73**, **RR73** ou **RRR** (fin de son QSO), elle est **appelée toute seule** à la période suivante, comme un double-clic sur son message (Tx1, sur votre fréquence d'émission). Sans réponse après **3 appels**, l'émission s'arrête et le guet attend sa prochaine apparition. Si elle répond, la séquence automatique termine le QSO (report, RR73, log selon « Paramètres Logbook »), sans relancer CQ ni répondre à d'autres ensuite.

- Pas d'appel si un QSO ou une émission est déjà en cours (message d'avertissement : ■ Arrêter pour la laisser appeler), ni si la station est **déjà contactée** sur cette bande dans ce mode.
- **■ Arrêter**, la touche **Échap** ou **relâcher la main** éteignent le guet. Les indicatifs restent dans le champ (gardés dans votre navigateur) ; le bouton repart toujours sur OFF.
- Toutes les règles d'émission restent appliquées (bandes, puissance, chien de garde, temps d'émission).

**La fenêtre de QSO** (sous les messages Tx1 à Tx7). Elle est **cachée par défaut**, pour laisser toute la place aux fenêtres de trafic. Le bouton jaune `DÉTAILS QSO` (à droite d'ARRÊTER, sur la ligne des macros) l'affiche ; un nouveau clic la cache. Elle apparaît aussi toute seule dès qu'on clique sur un indicatif (listes de décodage ou BAND MAP) ou qu'une station est prise par la séquence (réponse à votre CQ), et se cache **2 secondes après l'enregistrement** du QSO : log automatique ou `ENREGISTRER LE QSO`, selon **Paramètres Logbook**. Dans la page **TRX DIGI ouverte depuis le dashboard**, c'est la **fiche du carnet** (comme « Log QSO ») : indicatif, date et heure UTC (début du QSO), fréquence, mode, RST envoyé / reçu (les reports FT), TX call, QO-100, nom, QTH, locator (⇩ QRZ), puissance, remarque, références IOTA / WWFF / POTA / BOTA / LLOTA / SOTA du correspondant — remplie toute seule avec le correspondant choisi (double-clic) et les reports de la séquence. Boutons : `Enregistrer le QSO`, puis `Modifier le QSO` (rouvre le dernier QSO enregistré d'ici pour le corriger) et `Supprimer le QSO` (le retire du carnet ; les carnets en ligne ne sont pas modifiés) — ces deux boutons existent aussi dans la fiche de la page TRX SSB. Ailleurs (face avant, modes ramenés dans le dashboard) : fiche courte du correspondant en cours — **indicatif** et **locator** (modifiables à la main, comme « DX Call / DX Grid » de WSJT-X), pays, distance et azimut, **report envoyé** et **reçu**, heure de début (choix du correspondant) et étape de l'émission (« Tx3 à la prochaine période », « ● Tx3 en émission »). `LOG QSO` ouvre la fiche d'enregistrement dans le carnet à tout moment (QSO interrompu, log à la main) ; `EFFACER` remet le correspondant à vide. **TX call de la fiche** (0.43.99) : la liste propose les indicatifs de la station **et les vôtres** (ex. ON6DP, OP0P), et suit le TX call en service de la page ; avant, la fiche n’avait que ON5VL et OR0L et restait sur ON5VL.

**Le TX call de la fiche** est toujours celui sous lequel vous émettez (case TX CALL de la barre FT, par exemple OR0L) : la fiche l'ajoute à sa liste s'il n'y était pas, et l'enregistre avec le QSO. (Avant la 0.42.24, la fiche de la page FT pouvait afficher ON5VL alors que vous émettiez sous OR0L.)

**QSO enregistré** (depuis la 0.42.51) : dès que le QSO est dans le carnet (bouton « Enregistrer dans le carnet » de la fin de QSO, ENREGISTRER LE QSO, ou enregistrement automatique), la page FT l'annonce en vert en bas de la fenêtre : « ✓ QSO sauvegardé dans le logbook : IU7QBB · 40m · FT8 · TX call OR0L » — depuis la 0.42.59, aussi quand la séquence automatique est déjà passée à la station suivante (avant, l'annonce manquait alors), et seulement une fois le QSO réellement écrit par le serveur. Utile quand la page des modes numériques est devant le dashboard et cache le carnet.

**🌍 DXCC** (bouton dans l'en-tête de « Fréquence RX ») : **pays DXCC contactés et confirmés en FT8 / FT4 / FT2, par bande**, sous le TX call en service (à la manière de Swisslog, mais réduit aux modes FT). Une ligne par pays (préfixe DXCC, nom ; les entités WAE comme la Sicile ou les Shetland comptent pour leur pays DXCC), une colonne par bande de 160 à 6 m : **C** en vert = confirmé (LoTW ou QSL papier ; eQSL ne compte pas pour le DXCC), **W** en jaune = contacté pas encore confirmé ; la colonne de la bande du TRX est en bleu. **En tête**, sur fond rouge ou orange : les pays **entendus dans les 4 dernières périodes** et jamais contactés en FT (**NEW**) ou pas encore sur cette bande (**NEW BANDE**) — passez la souris sur la ligne pour voir les indicatifs entendus. Liste **FT8+FT4+FT2 / FT8 / FT4 / FT2** : les modes comptés. En haut à droite : nombre de pays contactés et confirmés. Le tableau se met à jour tout seul après chaque QSO, au changement de bande ou de TX call. **TRX à un récepteur** (IC-7300, FTDX10, FTDX5000…) : 3ᵉ colonne à droite de Fréquence RX, montrée par défaut (le bouton la cache ou la remontre ; choix gardé dans ce navigateur). **Double réception** (FTDX101, FTX-1 en DUAL RX) : les colonnes du VFO-B prennent la place, le tableau s'ouvre alors **par-dessus la colonne VFO-B** avec le bouton et se ferme avec ✕ ; il compte la bande du VFO d'émission. Les statistiques complètes (tous modes, toutes bandes) restent dans le carnet en grand. Liste **TX call** du tableau : par défaut celui sous lequel vous émettez ; choisissez un autre indicatif du carnet (ON5VL, OR0L, OP0P, le vôtre…) pour voir ses pays (choix gardé dans ce navigateur). **Largeur** : glissez la poignée du bord gauche du tableau (double-clic : largeur d'origine ; depuis la 0.44.12, c'est une **barre blanche** bien visible au milieu du bord gauche, et la place gagnée va à la colonne **Pays**, qui montre alors les noms en entier) ; bouton `⤢` (0.44.13, à droite de l'en-tête du tableau) : le tableau **en grand, au milieu de l'écran** (noms des pays en entier, colonnes des bandes plus larges, plus de lignes) ; `⤡ Réduire`, **Échap** ou un clic à côté le remettent à sa place ; colonne **SAT** (0.44.12) après le 6 m : pays contactés / confirmés **par satellite** (QO-100…, QSO enregistrés avec la case QO-100), en bleu quand le TRX est sur une FI QO-100 ; chaque **colonne** (Pfx, Pays, bandes) s'élargit ou se rétrécit en glissant le bord droit de son titre (double-clic : largeurs d'origine). Par défaut (depuis la 0.42.49), les colonnes des bandes sont étroites (juste la place d'un W ou d'un C) et les 11 bandes tiennent dans le tableau.

**🎨 Alertes** (en-tête de « Activité de bande ») : les lignes sont **colorées selon ce qui est déjà fait** sous le TX call (carnet de la station), comme JTDX — plus besoin de JTAlert. **Toute la ligne** prend la couleur, pour tous les messages, comme JTDX (réglage « Colorer » : ou seulement la ligne des CQ et l'indicatif seul pour les autres messages) ; les messages qui vous sont adressés restent en rouge. Dans l'ordre (la première qui s'applique l'emporte) : nouveau pays DXCC, nouveau pays sur cette bande, pays contacté mais pas encore confirmé (LoTW ou QSL papier, depuis la 0.42.48 ; coché par défaut), pays pas encore confirmé sur cette bande (non coché par défaut), nouvelle zone CQ, nouvelle zone CQ sur cette bande, nouveau locator, nouveau locator sur cette bande, nouvel indicatif, indicatif pas encore contacté sur cette bande ; déjà contacté sur cette bande dans ce mode : vert vif, barré ou non (deux cases du réglage). Le bouton ouvre le réglage : couleurs en service ou non, chaque alerte cochée ou pas, et ce qui compte comme « déjà fait » : contacté en **FT8 / FT4 / FT2** (par défaut), dans **n'importe quel mode**, ou dans **ce mode seulement**. Le locator n'est connu que s'il est dans le message (CQ, réponse à un CQ) ; la zone CQ vient du préfixe (cty.dat, avec les zones propres à certains préfixes, ex. W6 = zone 3). Passez la souris sur une ligne : l'alerte en clair (« ★ Nouveau pays DXCC (Brazil) »). Réglages gardés dans ce navigateur.

**Signal reçu** à droite de « Activité de bande » (et du VFO-B en double réception) : le S-mètre du TRX en point S, en **dBm** (convention S9 = −73 dBm, 6 dB par point S) et en **dB par rapport à S9** (ex. « S7 · −85 dBm · −12 dB »), mis à jour en continu ; « TX » pendant l'émission. Valeur indicative : elle dépend de l'étalonnage du S-mètre du TRX, du préampli et de l'atténuateur.

**HOUND : contacter une DXpédition en FOX ou en SuperFox**

Les grandes DXpéditions FT8 trafiquent en **FOX** : la DXpédition (le FOX) fait plusieurs QSO à la fois, les stations qui l'appellent (les **HOUNDS**) suivent des règles précises que la Remote Station applique toute seule, comme WSJT-X.

- **Activité** (barre du haut, en FT8) : **HOUND · FOX** pour le FOX classique (plusieurs signaux FT8 sous 1000 Hz), **HOUND · SuperFox** pour le SuperFox (un seul signal large d'environ 1,5 kHz, vers 750 Hz, qui s'adresse à jusqu'à 9 stations à la fois). L'annonce de la DXpédition dit lequel utiliser, et sa fréquence (souvent pas la fréquence FT8 habituelle). La fenêtre **Enregistrer le QSO** a le même fond jaune clair que la fiche QSO du carnet, avec en titre le **TX call** suivi de « ENREGISTRER LE QSO » (depuis la 0.43.12).
- **Appel** : double-clic sur le CQ du FOX → **Tx1** (« FOX ON5VL JO20 ») part en **2e période** (le FOX émet en 1re). Seuls **Tx1**, **Tx3** et **Tx5** (73, à la main : pas nécessaire, le RR73 du FOX termine déjà le QSO) sont utilisables ; pas de CQ. La période est fixée sur la 2e (« 15/30 »).
- **FOX classique** : on appelle **au-dessus de 1000 Hz** (si votre repère TX est plus bas, une fréquence est tirée au hasard entre 1000 et 2900 Hz). Quand le FOX vous donne un report, **Tx3** (« FOX ON5VL R-10 ») part tout seul **sur la fréquence où le FOX vous a appelé**, puis à 300 Hz de là s'il faut le répéter. Ses messages peuvent viser deux stations : « K1ABC RR73; ON5VL <KH7Z> -12 ».
- **SuperFox** : le repère RX se place tout seul sur le bas du signal SuperFox (750 Hz, puis là où le signal est décodé) ; le décodeur le cherche de 450 à 1050 Hz, puis autour de sa dernière position. La 1re période est décodée par le décodeur SuperFox de WSJT-X : chaque partie du message s'affiche sur sa ligne avec la marque **SF** (CQ, reports, RR73), et le mot de passe de la DXpédition avec la marque **OTP** (« $VERIFY$ … » : il prouve que le signal vient bien d'elle ; vérification possible sur 9dx.cc). Tout le QSO se fait sur votre fréquence d'appel (vous pouvez appeler n'importe où, aussi sous 1000 Hz).
- **Fin du QSO** : le **RR73** du FOX termine le QSO (on n'envoie pas de 73) ; la fiche « QSO terminé » s'ouvre (ou le QSO est enregistré tout seul selon le choix « Log »). Sans RR73 dans les 11 périodes qui suivent son report, l'émission s'arrête : rappelez-le avec Tx1.
- Revenez sur **Normale** après la DXpédition : sinon les autres stations ne peuvent pas être appelées normalement (CQ, 73…).

> [!TIP]
> **Le décodeur**
> - C'est le moteur de **WSJT-X 3**, avec le décodeur multi-passes de **JTDX**. En FT8, trois passes par période : une anticipée vers 12 s (pour pouvoir répondre tout de suite), une normale à la fin du signal, puis une profonde qui ajoute les stations les plus faibles quelques secondes plus tard. **Pendant un QSO** (0.43.83), une **passe QSO** en plus, dès 13,5 s d'audio : seulement ± 200 Hz autour de la fréquence du correspondant et de la vôtre, dans un décodeur à part, en quelques dixièmes de seconde : sa réponse (report, R-report, RR73) est connue **avant** votre émission suivante, même sur une bande chargée. Le décodage « a8 » de WSJT-X (messages attendus du correspondant), qui ajoutait 1,5 s à la passe normale pendant un QSO, ne se fait plus que dans la passe profonde ; celle-ci est mise en pause pendant les passes rapides. Avant : la passe normale arrivait 2 à 3 s après la fin de la période, trop tard pour changer le message (le report repartait au lieu du RR73). En double réception (DUAL RX), le récepteur SUB (VFO-B) a aussi sa passe profonde, juste après celle du MAIN (une seule à la fois, pour ne pas surcharger le serveur). **Passe normale plus rapide** (0.43.87) : elle tourne maintenant dans un décodeur à part, repartant de zéro : environ **1 s** au lieu de 2 à 3 s sur une bande chargée, et la fin de la période est connue plus tôt (la séquence peut changer son message à temps). En même temps, sur un autre cœur du serveur, l'ancienne passe normale (signaux de la passe anticipée soustraits) cherche encore les quelques signaux faibles cachés sous les forts et les ajoute dès qu'elle finit (« normale 2 » dans l'onglet Synchro). Une mémoire tampon ne peut pas accélérer l'affichage : un message FT8 ne peut être décodé qu'une fois entièrement reçu (12,6 s) ; elle ajouterait au contraire du retard. **Sensibilité** (0.43.89, mesurée sur des signaux à rapport S/B connu, dans 2500 Hz) : c'est celle de WSJT-X. Passes rapides (profondeur « Normal ») : un CQ inconnu est décodé jusqu'à −20 / −21 dB ; passe profonde (« Deep ») : −21 / −22 dB, et la réponse du correspondant (AP, a8) jusqu'à −23 / −24 dB. **Passe QSO renforcée** : si la réponse du correspondant n'est pas trouvée tout de suite, la passe QSO recommence autour de sa fréquence en profondeur « Deep » avec le décodage a8 : sa réponse faible (−22 / −23 dB) arrive alors **moins d'une seconde après la fin de la période**, avant votre émission suivante, au lieu de 3 s (passe normale) ou 18 s (passe profonde) plus tard. Placez bien le repère RX sur le correspondant (c'est autour de lui qu'elle cherche). **0.43.90** : la passe normale part dès **13,5 s** d'audio (comme la 2e passe de WSJT-X, mêmes messages) et, sur le serveur du club (6 cœurs), la bande est décodée en 3 morceaux en même temps : les décodages s'affichent **avant la fin de la période**, avant votre émission. QSO commencé : si la réponse du correspondant est encore cherchée, votre émission l'attend jusqu'à 1,3 s (puis part avec le bon message). L'ordre d'émission est donné plus tôt si la page Station met du temps à lancer le signal (choix du VFO d'émission, SPLIT). « 2 à la fois » : un 2e correspondant qui appelle pendant votre émission est pris à la période suivante (l'émission n'est plus coupée et relancée en retard pour l'ajouter).
> - **Aide a priori (AP)** : pendant un QSO, le décodeur sait qui est le correspondant et quel message est attendu ; il le retrouve alors jusqu'à 2 à 3 dB plus bas. Ces décodages portent la marque a1 … a7.
> - Sensibilité : FT8 vers −22 dB (−24 dB avec l'aide a priori), FT4 vers −17,5 dB. Une base de ~100 000 indicatifs (celle de JTDX) écarte les faux décodages très faibles.

<a id="jt65"></a>
### 12.2 JT65 et MSK144

Même fenêtre que FT8, mais avec des périodes d'une minute ; le TRX va sur la fréquence JT65 de sa bande. Les décodages arrivent vers la 52e seconde. Réception seulement.

**MSK144 : trafic par météores (meteor scatter), page propre** (0.44.46). Onglet **MSK144**, à côté de JT65, dans le dashboard et sur la ligne MODES de la face avant : la page s’ouvre sur ce mode (le TRX passe en DATA-U / USB-D avec la main). Le signal ne passe que pendant les **pings**, ces quelques dixièmes de seconde où une traînée de météore réfléchit l’onde : les décodages arrivent donc n’importe quand dans la période, et rien d’anormal s’il ne se passe rien pendant plusieurs minutes (« en attente de pings »).

- **Même disposition qu’en FT8** : cascade, Activité de bande, Fréquence RX, messages **Tx1 à Tx7**, séquence automatique (double-clic sur un CQ, réponse au 1er, abandon après N essais, fiche du carnet en fin de QSO), touches F1 à F7 et Échap. La colonne **T** (au lieu de DT) donne l’**instant du ping** dans la période.
- **Fréquences d’appel** (liste au-dessus de la cascade) : 6 m **50,380** et 50,280 MHz, 4 m **70,230**, 2 m **144,360**, 70 cm **432,360** (Région 1, comme WSJT-X). Un choix dans la liste envoie le TRX sur cette fréquence (avec la main, en réception). Les bandes que le TRX en service ne couvre pas sont **grisées** (« hors couverture du TRX » : 2 m et 70 cm sur le FTDX101, le FTDX10 ou l’IC-7300). Si le TRX ne suit pas, la page le dit (« Le TRX n’est pas allé sur… ») et la liste revient sur sa vraie bande (0.44.47).
- Passer sur la page MSK144 **arrête l’émission automatique** d’un autre mode lancée par vous (QSO FT8 en cours, par exemple), comme WSJT-X au changement de mode (0.44.47).
- **Période T/R** : `AUTO` = **15 s** sur 6 m et 4 m, **30 s** sur 2 m et 70 cm ; ou imposée à 15 s / 30 s. Elle est **commune à toute la station** (décodeur et émission), choisie par celui qui a la main ; la période en service s’affiche à côté. Votre correspondant doit utiliser la même.
- **Fréquences audio fixes** : émission de 1000 à 2000 Hz (centrée sur **1500 Hz**, 2000 bauds), réception 1500 Hz ± 50 Hz, comme WSJT-X ; la cascade montre la bande émise (rouge) et la fenêtre de réception (verte). Les clics sur la cascade ne changent rien dans cette page.
- **Émission** : le message part au début de votre période et est **répété sans interruption** jusqu’à 0,4 s avant sa fin (le correspondant le reçoit au moment où passe un météore). Un message cliqué en cours de période part tout de suite (jusqu’à 6 s de retard), coupé à la fin de la période. Pas de message double (« RR73; … ») ni de « 2 à la fois », HOUND ou QO-100 dans cette page.
- Stations entendues : envoyées à **PSK Reporter** (mode MSK144) ; QSO notés **MSK144** dans le carnet (ADIF MODE=MSK144) ; tableau des pays DXCC sur 6 m, 4 m, 2 m et 70 cm.

<a id="rtty"></a>
### 12.3 RTTY

**Numéros de série de contest tenus par le serveur** (depuis la version 0.41.1, pages RTTY, CW et SSB) : une seule série par contest et par TX call pour toute la station ; deux opérateurs (deux navigateurs) ne reçoivent jamais le même numéro. Chaque poste garde son numéro « en main » jusqu'à l'enregistrement du QSO ; un QSO abandonné ne crée pas de trou (le numéro passe au correspondant suivant). Changer le numéro à la main (± ou champ N°) est refusé s'il est déjà donné ou en main ailleurs (message orange). **Remettre à 1** (nouvelle édition du contest) vaut pour tous les postes : administrateur ou opérateur qui a la main. Les numéros d'une édition sont ceux des 4 derniers jours : le même contest l'année suivante repart de 1.

**Décodeur « grande sensibilité »** (depuis la version 0.40.6), sur les idées de 2Tone : chaque décodeur suit tout seul le signal jusqu'à **±40 Hz** (AFC : un clic un peu à côté suffit), essaie pour chaque caractère **plusieurs instants de lecture** des bits et deux façons de décider Mark / Space (dont une qui résiste au fading sélectif), et garde la trame la plus nette. Le silencieux reste ouvert un peu plus bas pendant 2,5 s après un caractère sûr, pour ne pas perdre les lettres d'un signal qui faiblit. Mesuré au banc d'essai (bruit blanc, SNR dans 2,5 kHz) : à −5 dB, 1 % d'erreurs au lieu de 7 % ; à −7 dB, 10 % au lieu de 29 % ; décalé de 20 Hz à −5 dB, 4 % au lieu de 45 % ; et moins de lettres au hasard sur le bruit.

**Page TRX RTTY** (fenêtre séparée, ouverte par l'onglet RTTY du dashboard) : en-tête comme les pages SSB et FT8 — TX CALL, fréquence et mode du TRX, 👥 membres connectés, bouton de la main et `👁 SUIVRE L’OPÉRATEUR` — puis, en haut, les **écrans des deux VFO du dashboard** recopiés (S-mètre, filtre, cadran, spectre BF, badges ; clic et molette comme au dashboard) avec `SPLIT`, `A ⇄ B`, `A → B`, `DUAL RX` et `🎧 STÉRÉO` ; sur cette ligne, à gauche, la **fréquence RTTY** du VFO A (le TRX y va, en DATA-U), `↺`, **Bande** (3 ou 4 kHz) et **Zoom** ; à droite, les mêmes pour le **VFO B** (Bande et Zoom communs aux deux cascades) ; les cascades et les décodeurs dessous.

Le RTTY est le « télétype » : on tape du texte qui défile chez le correspondant. Très utilisé en concours. L'onglet a **deux décodeurs indépendants** : **A** (VFO-A, à gauche) et **B** (VFO-B, à droite), chacun avec son texte reçu et ses réglages. Le FTX-1, le FTDX10 et l'IC-7300 n'envoient qu'un seul son au PC (le FTDX101 en réception simple ; en double réception, il envoie ses deux récepteurs en stéréo : une cascade par décodeur, A = MAIN, B = SUB) : il y a donc **une seule cascade**, sur toute la largeur, avec les repères des deux décodeurs. On suit ainsi deux stations de la même bande en même temps (concours, DX et son pile-up). Un TRX qui envoie ses deux récepteurs séparément (FTDX101D / MP) aura une cascade par décodeur, côte à côte.

Au-dessus de la cascade, la ligne d'aide (« clic gauche : décodeur A… ») s'affiche **3 secondes** à l'arrivée sur l'onglet puis s'efface, pour laisser plus de place aux fenêtres de réception ; elle reste au survol de la cascade. La ligne d'état n'apparaît qu'en cas de problème (pas de BF, TRX pas en DATA-U…).

| Commande | Ce qu'elle fait |
|---|---|
| Liste des fréquences + `↺` | Fréquences RTTY par bande ; le TRX y va en DATA-U. |
| **Bande** 3 kHz / 4 kHz | Largeur audio affichée. Le TRX n'envoie que le son après son filtre : pour 4 kHz, ouvrez aussi son filtre (BW 4.0K), sinon le bord droit reste noir. Impossible d'aller au-delà avec ces TRX (le scope de leur écran ne passe pas par l'USB). |
| **Zoom** ×1 à ×8, ou **molette** sur la cascade | Comme MixW : la cascade montre une plage plus étroite et plus détaillée (×4 : 750 Hz en bande 3 kHz). **Molette vers soi** : plus étroit, autour de la souris ; **molette vers l'avant** : plus large, jusqu'à la bande entière (×1). La liste fait de même, centrée sur le décodeur marqué TX ; la fenêtre suit ce décodeur quand il s'approche d'un bord. |
| `SPLIT` | Réception sur le VFO A, émission sur le VFO B (même commande que SPLIT de la ligne Step). Allumé en rouge : « SPLIT · TX sur B ». |
| Échelle de la cascade | En **kHz**, fréquence réelle (porteuse du VFO + audio) ; le petit triangle blanc marque le milieu de la bande audio. En **DATA-U** (mode à utiliser en RTTY), les fréquences basses sont à gauche ; en LSB, l'échelle est inversée et l'émission RTTY aussi : passez en DATA-U. |
| Repères sur la cascade | Décodeur **A** : jaune (Mark) et bleu (Space). Décodeur **B** : mauve (Mark) et vert (Space). Couleurs foncées, cadres épais : visibles même sur un écran très lumineux. La lettre **A** ou **B** est écrite en grand, sur une pastille de sa couleur, au-dessus des repères. |
| Bouton gauche / bouton droit | **Clic gauche** sur un signal : y caler le décodeur **A** ; **clic droit** : le décodeur **B**. En **gardant le bouton enfoncé** et en glissant, les deux barres du décodeur (Mark et Space) suivent la souris **en continu** : gauche pour A, droit pour B ; le décodage suit pendant le déplacement. Relâcher : le décodeur reste là. |
| `Maj` + glisser / `Maj` + molette sur la cascade | `Maj` + **glisser** la cascade à gauche ou à droite (ou glisser avec le bouton du milieu, la molette enfoncée) accorde le VFO (on « attrape » la bande, les signaux suivent la souris) ; `Maj` + **molette** : VFO ± 10 Hz par cran. Les deux décodeurs restent calés sur leurs signaux. Il faut avoir la main. |
| Fréquence (ex. 7 074,9 kHz) | À côté de VFO-A / VFO-B : fréquence du signal suivi par ce décodeur (porteuse du VFO écouté + centre Mark / Space, − en LSB), utile pour le carnet ou un spot. En réception simple (toujours le cas avec deux VFO en HF sur le FTX-1), les deux décodeurs lisent le même récepteur : leurs fréquences sont calculées sur le VFO écouté, indiqué entre parenthèses, par ex. « 7 079,1 kHz (VFO A) ». |
| **Shift** (170, 200, 425, 850 Hz) / **Vitesse** (45,45 … 100 Bd) | Radioamateurs : 170 Hz et 45,45 bauds. |
| `Inversé` | Échange Mark et Space si le texte reçu n'a aucun sens (signal « à l'envers »). |
| Centre … Hz | Fréquence audio où le décodeur est calé. |
| `TX` / clic dans la fenêtre | Choisit le décodeur dont les réglages servent à l'émission (fréquence audio, shift, vitesse) : **un clic n'importe où dans la fenêtre VFO-A ou VFO-B** suffit, ou le bouton `TX` de son en-tête. Le bouton devient `▶ TX ici` (rouge), l'en-tête rosit et un cadre rouge entoure le décodeur ; l'autre fenêtre affiche `RX ici` en vert, avec un cadre vert (réception seule). Un clic sur `RX ici` inverse les rôles. Le zoom se centre sur lui. **Un clic sur `▶ TX ici` émet le texte** tapé dans la ligne de saisie de la fenêtre (comme `F11 TX`) ; pendant l'émission il devient `■ Arrêter`. Les macros `F1`…`F12` partent aussi sur cette fenêtre. |
| `Effacer` | En haut à droite de la fenêtre : vide le texte (reçu et émis) de ce VFO. La fenêtre a un ascenseur et suit toujours le décodage le plus récent (l'historique le plus ancien est retiré au fur et à mesure) ; si vous remontez pour relire (molette ou ascenseur), elle reprend le suivi 10 s plus tard. |
| Trait vertical entre les deux textes | À glisser : largeur des deux décodeurs (double-clic : moitié-moitié). |

1. **Disposition** : en haut, les deux VFO comme au dashboard (fréquence, mode, S-mètre, SPLIT, DUAL RX, STÉRÉO), puis deux colonnes : à gauche le **VFO-A** (sa cascade, puis sa fenêtre de trafic), puis la ligne du QSO, les macros et le contest ; à droite le **VFO-B** (sa cascade et sa fenêtre), puis le **LOG RTTY**. **Un seul VFO en service** (ni SPLIT ni DUAL RX) : pas de colonne VFO-B, le LOG RTTY prend toute la colonne de droite — sauf avec la liste la liste des décodeurs `SINGLE / DUAL / QUAD` (à droite du bouton DUAL RX des VFO du haut ; sur un TRX à un seul récepteur comme l'IC-7300 : sur la ligne de la cascade, après « Vitesse » ; mauve en DUAL ou QUAD) : en **DUAL** : deux paires de barres sur la même cascade, comme FLDIGI : **A1** (clic gauche, barres jaune et bleue) et **A2** (clic droit, ou bouton droit maintenu pour faire glisser ses barres mauve et verte), deux signaux décodés en même temps ; la fenêtre **VFO-A · A2** s'affiche dans la colonne de droite, au-dessus du log (son bouton `✕ MASQUER`, ou SINGLE dans la liste, la cache : le log reprend toute la colonne). en **QUAD** : **4 décodeurs** sur la même cascade, nommés **dans l'ordre de leurs fenêtres, de gauche à droite** (depuis la 0.42.65) — **A1** (clic gauche), **A2** (clic droit, barres orange / cyan, fenêtre à droite de A1), **A3** (`Ctrl` + clic gauche, colonne de droite) et **A4** (`Ctrl` + clic droit, barres rose / vert clair, fenêtre à droite de A3) — depuis la 0.42.70 ; ou choisir le décodeur dans **BARRES A1 A2 A3 A4**, puis clic gauche (pratique sur une tablette ; pour ce placement seulement : ensuite le clic gauche redevient A1). Chaque fenêtre de trafic est alors coupée en deux, côte à côte : **A1 | A2** à gauche, **A3 | A4** à droite (la ligne de saisie reste en dessous sur toute la largeur) ; A3 et A4 ont les mêmes shift et vitesse que A1 ; pas de réglage Silencieux sur la page RTTY (seuil fixe de 9 dB, bon compromis entre signaux faibles et caractères au hasard sur le bruit) ; chacun des 4 a son `RX ici / ▶ TX ici` (A3 et A4 : dans leur titre) : un clic choisit ce décodeur pour l'émission (sa fenêtre est encadrée de rouge ; un clic dans la fenêtre de A3 / A4 fait pareil), puis F11 TX, une macro, ou un 2e clic sur ▶ TX ici ; la ligne de saisie de la colonne sert au texte ; (même VFO ; on peut émettre sur la fréquence de A2 comme sur A1, utile en contest) ; les fenêtres du VFO-B reviennent dès que SPLIT ou DUAL RX est allumé.
2. **Mode du TRX** : en ouvrant la page RTTY (et en y revenant), si vous avez la main, le TRX passe tout seul en mode « données » : **DATA-U** (Yaesu), **USB-D** (Icom), **USB+PKT / PKT-U** (Kenwood), sinon USB — sur le VFO écouté, et aussi sur le VFO-B en SPLIT ou en DUAL RX ; le mode est renvoyé si le TRX reprend le mode mémorisé de la bande.
3. **Recevoir** : clic gauche sur un signal pour le décodeur A, clic droit pour le décodeur B (bouton maintenu : les barres suivent la souris en continu, pour les poser exactement sur les traces). Les deux repères doivent tomber sur les deux traces du signal.
4. **Une seule fenêtre par VFO** : le texte reçu et le texte émis s'y suivent, en couleurs différentes — rouge = texte émis (gris tant qu'il attend, rouge lettre par lettre au moment où il part), **vert** = lignes du correspondant (son indicatif, ou le vôtre / celui de la station : on vous appelle), blanc = reste du trafic. `Effacer` (en haut à droite) vide la fenêtre. En bas, la **ligne de saisie** du texte à émettre.
5. **Choisir le VFO de l'émission** : un clic dans sa fenêtre, ou écrire dans sa ligne de saisie, ou `RX ici` → `▶ TX ici` ; cadre rouge = VFO d'émission, cadre vert = réception seule. Votre réponse part sur la fréquence de la station suivie par ce décodeur (et sur le VFO B si SPLIT est allumé).
6. **Le correspondant** : **un clic sur son indicatif** dans une fenêtre de trafic le met dans **CALL** (ligne du QSO, au-dessus des macros) ; les macros l'utilisent (<CALL>) et ses lignes passent en vert.
7. **Ligne du QSO** (en contest ou non) : **CALL**, **RST** envoyé, **Envoyé** (échange envoyé, n° de série… — en contest), **RST** reçu, **Reçu** (échange reçu — en contest) ou **Nom** et **QTH** (hors contest) ; `LOG ↵` (ou Entrée dans une case de la ligne) : le QSO va tout de suite dans le carnet général (heure de début = choix du correspondant, fréquence du signal, contest et échanges ; nom, QTH et locator complétés par QRZ.com quand c'est possible), la ligne se vide et le n° de série passe au suivant ; `EFFACER` : vider la ligne ; ☐ Spot cluster : le QSO est aussi spoté sur le DX cluster sous votre indicatif d'opérateur. La fiche complète (locator, remarque…) reste sur la macro Log (<LOG>).
8. **Émettre** : texte tapé dans la ligne de saisie, puis la macro `F11 TX` (ou `Ctrl`+`Entrée`) ; `F12 RX`, `Échap` ou le bouton rouge `■ Arrêter` à droite des macros (depuis la 0.42.68) arrête l'émission tout de suite — utile après une mauvaise macro. Le texte part avec les réglages du décodeur du VFO d'émission, puis le TRX repasse en réception. 600 caractères au plus ; fréquence audio d'émission entre 300 et 2800 Hz.
9. **Macros** `F1` à `F12` (touches du clavier ou clic), sur deux lignes alignées (F1 à F6, puis F7 à F12), texte en blanc : émission tout de suite ; **Maj+clic** ajoute la macro au texte sans émettre (section 13). **Sans contest** : les macros habituelles (F11 TX, F12 RX) et la seule liste des contests ; **contest choisi** : seulement les macros du contest (par défaut F10 TX, F11 RX, F12 Log), avec `RÈGLEMENT ↗` à leur droite (règlement officiel du contest, sinon recherche sur le web).
10. **Contest** : la liste (« — pas de contest — » en tête, puis ordre alphabétique) ; Échange, zones CQ / ITU, N° de série (−1, +1, ↺ 001) n'apparaissent qu'en contest ; **Prénom** (le vôtre, balise <MYNAME>) seulement pour un contest dont l'échange le demande (NAQP, NA Sprint, TARA…).
11. **LOG RTTY** (colonne de droite, sous le VFO-B et de la même largeur ; réduire les fenêtres du VFO-B agrandit le log vers le haut ; écran étroit : sous les macros) : les QSO RTTY du carnet général, le plus récent en haut, mis à jour tout seul à chaque QSO enregistré (ici ou dans une autre page) ; les 300 derniers sont affichés, tous restent dans l'onglet Logbooks. Même style que les logs de la page SSB, cadre blanc. Colonnes : date, UTC, indicatif, bande, MHz, reports, nom / QTH / locator (hors contest) ou TX # / RX # (en contest), **DXCC** (préfixe), TX call, OP, **Contest** (vide hors contest). Sans contest : les QSO RTTY hors contest ; contest choisi : seulement ceux de ce contest. Un clic sur le titre **LOG RTTY ⤢** l'agrandit au centre de la page (nouveau clic ou Échap : retour).
12. **Points en contest** : colonne **Pts** du LOG RTTY et total (sans multiplicateurs) dans son titre, pour les contests dont le règlement est pris en charge — **CQ WW RTTY** (même pays 1, même continent 2, autre continent 3), **CQ WPX RTTY** (1 / 2 / 3, doublés sur 40 et 80 m), **ARRL RTTY Roundup** (1 par QSO) ; doublon (même indicatif, même bande) : 0. Pour les autres contests, pas de colonne Pts (règlement : bouton RÈGLEMENT).
13. **Exporter** (`EXPORTER ▾`, à droite du titre du log, comme dans le carnet) : **Mes QSO RTTY (.adi)** = vos QSO sous le TX call en cours (hors contest, ou ceux du contest choisi) ; **ADIF (.adi)…** = avec des filtres : TX call, opérateur (vos QSO ; un administrateur peut choisir tous les opérateurs ou un opérateur précis), QSO RTTY hors contest / tous / d'un contest, dates du / au ; **Cabrillo (.log)…** = le log d'un contest RTTY à envoyer aux organisateurs (TX call, opérateur, dates, catégorie, puissance, assistance — à vérifier dans le règlement). Un membre n'exporte que ses propres QSO.
14. **Largeur des colonnes** (LOG RTTY, logs de la page SSB) : glisser le bord droit d'un titre de colonne pour l'élargir ou la rétrécir (texte trop long coupé par « … ») ; double-clic sur ce bord : largeurs d'origine. Gardé dans ce navigateur.
15. **Hauteurs** : chaque VFO a sa **poignée sous sa cascade** (hauteur de la cascade), sa **poignée sous son spectre** (courbe verte sous la cascade, mêmes réglages Gain / Zéro / Plat) et sa **poignée sous sa fenêtre de trafic** (70 px au moins) ; toutes sont **indépendantes** (celles du VFO-A ne bougent pas le VFO-B) ; double-clic : taille d'origine. La zone des VFO prend la hauteur de la plus haute colonne.
16. **Cascades** (double réception) : `RX ici` / `▶ TX ici` est à droite de « Vitesse » sur la ligne de réglages de la cascade de chaque VFO. Pas de boutons X1 / X2 / X4 ni ⌖ Centrer sur la page RTTY.

1. **Prendre la main**, onglet **RTTY**, TRX en **DATA-U** (bouton `↺` de la liste des fréquences).
2. **Chercher une station** : clic sur un indicatif vert de la **carte de bande**. Le TRX se cale dessus, le décodeur de l'émission la décode et son indicatif passe dans Correspondant. Ou bien : clic gauche sur une trace de la cascade (décodeur A), clic droit (décodeur B).
3. **Choisir la fenêtre d'émission** : un clic dans la fenêtre VFO-A ou VFO-B (« ▶ TX ici »). Un clic sur un indicatif reçu le met dans CALL.
4. **Répondre** : touche `F2` (ou la macro de réponse), puis échange avec la macro du report. Pour un texte personnalisé : le taper dans la ligne de saisie de la fenêtre du VFO, puis `F11 TX` (ou `Ctrl`+`Entrée`). `Échap` arrête l'émission en cours.
5. **Noter le QSO** : `LOG ↵` de la ligne du QSO (ou Entrée), ou macro qui contient `<LOG>` (fiche complète). En contest, **Échange envoyé** est rempli tout seul : l'échange envoyé à cette station par une macro, sinon celui à lui donner (report fixe, zone… ou n° de série de ce QSO). À l'enregistrement du QSO, le **n° de série passe au suivant** (une fois par correspondant, pas une 2e fois si la macro TU l'a déjà fait). Case **Spot cluster** de la ligne du QSO (et dans la fiche) : le QSO enregistré est aussi spoté sur le DX cluster, sous votre indicatif d'opérateur.
6. **Appeler soi-même** (CQ) : choisir la fenêtre d'émission, puis `F1`. Avec deux décodeurs, on peut lancer CQ sur A tout en surveillant une autre station sur B.
7. **Station hors de la cascade mais pas spottée** : clic sur la carte de bande à la bonne fréquence (le TRX y va), ou molette / glisser sur la **règle des fréquences** au-dessus de la cascade (aussi Maj + glisser, `Maj` + molette dans la cascade).

À droite des onglets FT8 · FT4 · FT2, RTTY, WSPR, JT65, JTTY et CW (pas en SSTV : une seule fréquence), une **colonne verticale** montre la bande comme une règle (sur un grand écran, elle monte jusqu'en haut, à côté des écrans VFO A et B, rétrécis de la même largeur) : fréquences basses **en haut**, hautes en bas (par défaut 7030–7120 kHz en 40 m, 14080–14150 kHz en 20 m, 3570–3600 kHz en 80 m…). Les **spots** du DX cluster du club (OP0P, avec les stations repérées par le Reverse Beacon Network) s'y affichent à leur fréquence. On voit d'un coup d'œil toute la portion RTTY de la bande, alors que la cascade ne montre que 3 ou 4 kHz.

| Élément | Ce qu'il montre ou fait |
|---|---|
| Point vert / rouge, **20 m** | Liaison avec le cluster (vert = connecté), bande du VFO écouté. |
| `Filtres ▾` (jaune) / `Tous` | Sous le numéro de la bande (en grand). **Filtres** ouvre la liste des modes de l'onglet (RTTY : RTTY, PSK, OLIVIA ; FT8 · FT4 · FT2 : FT8, FT4, FT2 ; JT65 : JT65, JT9, Q65…) et « Spots sans mode indiqué » : cochez ceux à afficher. Choix gardé par onglet ; `Par défaut` revient au mode de l'onglet + spots sans mode. **Tous** (vert quand il est enclenché) : tous les spots de la plage, quel que soit leur mode. |
| Deux cases kHz | Plage affichée, gardée pour chaque bande, à part pour le RTTY, le CW et les autres modes numériques. Tapez-y vos limites (ex. 7030 et 7120). Par défaut en 40 m : RTTY 7030–7120, CW 7000–7040, FT8 et autres 7038–7080 kHz. |
| Indicatif en vert | Station qui appelle (CQ, spot d'un skimmer RBN). |
| Indicatif barré | Déjà contacté en RTTY sur cette bande (sous le TX call choisi). |
| Indicatif pâle | Spot ancien (gardé 30 minutes). Au survol : commentaire, qui l'a spotté, il y a combien de minutes. |
| Zone bleue | La partie de la bande visible dans la cascade en ce moment. |
| Trait jaune / mauve | RTTY : décodeur A / B ; « TX » à côté de celui de l'émission, « RX » à côté de l'autre. FT8, JT65, JTTY : trait vert = fréquence de réception, rouge = émission. CW : trait jaune = fréquence du VFO. « ▲ VFO » ou « ▼ VFO » : le VFO est hors de la plage. |
| **Clic sur un spot** | Le TRX se cale sur la station : si elle est déjà dans la cascade, seul le décodeur de l'émission s'y place ; sinon le VFO bouge pour la mettre au milieu de la cascade, avec le décodeur dessus. L'indicatif passe dans Correspondant. Il reste à appuyer sur la macro de réponse (`F2`…). Il faut avoir la main. |
| Clic ailleurs sur la carte | Même chose sur cette fréquence, sans indicatif (balayer la bande). |
| Clic dans les autres onglets | **CW** : le VFO va sur la station (elle sort à la tonalité du TRX, là où le décodeur CW est calé). **FT8 · FT4 · FT2, JT65, JTTY, WSPR** : la fréquence de réception se place sur le signal ; s'il est hors de la bande audio, le VFO bouge pour le mettre à 1500 Hz. |
| Poignée sur le bord gauche | Glisser à gauche ou à droite : largeur de la carte de bande (gardée dans ce navigateur) ; double-clic : largeur d'origine. |
| **Molette** / glisser / double-clic | Molette : zoom autour de la souris ; glisser vers le haut ou le bas : déplacer la plage ; double-clic : plage d'origine de la bande. **Largeur** : glisser la poignée sur le bord de la carte (en double réception, bord intérieur de chaque carte ; chaque carte a sa propre largeur, de 120 à 520 px ; double-clic : largeur d'origine). Onglet FT8 · FT4 · FT2 : la carte montre aussi les **stations décodées ici** (petit point vert devant l'indicatif ; CQ en vert, déjà contactées barrées), à leur fréquence réelle (fréquence du VFO + fréquence audio), oubliées après 4 min sans nouveau message ; un clic dessus = double-clic sur son message (correspondant). Elles ne partent pas toutes seules au DX cluster (elles vont déjà automatiquement vers PSK Reporter sous l'indicatif de la station) ; **clic droit** sur l'une d'elles : la spotter sur le DX cluster sous votre **TX call**, après confirmation (« FT8 −12 dB 1500 Hz » ; un spot toutes les 20 s, 30 par heure au plus). Le bas de la carte indique « N décodés · N en tout ». La plage d'origine est la fréquence d'appel du mode choisi ± 20 kHz (ex. 20 m : FT8 14 054 à 14 094 kHz, FT4 14 060 à 14 100 kHz) ; en passant de FT8 à FT4 ou FT2, la carte se recale sur la fréquence du nouveau mode (chaque mode garde sa propre plage) ; en double réception, chaque carte prend la bande de son VFO. **Fréquences entières** (0.44.0) : la règle s'élargit pour afficher toute la fréquence (432540, 1296540…) au lieu des 5 derniers chiffres. **Plage qui suit le VFO** : quand le TRX change de fréquence et sort de la plage affichée (QSY, FI du convertisseur QO-100…), ou en est déjà sorti à l'ouverture, la plage se recentre sur lui, même largeur ; un déplacement à la souris ne la fait pas revenir. |

Réglages du cluster (administrateur, `config.json`, puis redémarrer le service) : `clusterHost` (op0p.be par défaut ; vide = pas de cluster), `clusterPort` (8000), `clusterCall` (indicatif de connexion avec un SSID ; vide = digiCall suivi de -7, donc ON5VL-7) et `clusterCmds` (commandes envoyées après la connexion : `set/skimmer` pour les spots RBN).

<a id="wspr"></a>
### 12.4 WSPR

**Hauteur de la liste** (0.43.47, 0.43.48) : cadre « Qui m'a entendu ? » fermé, la liste **Stations WSPR entendues** descend jusqu'au bas de la fenêtre ; ouvert, la liste se réduit pour laisser voir les deux cadres, et sa hauteur se règle avec la petite poignée juste en dessous (glisser vers le haut ou le bas ; double-clic : hauteur d'origine), gardée dans ce navigateur. `Fermer` du cadre « Qui m'a entendu ? » le referme (comme un nouveau clic sur le bouton du haut).

Le WSPR sert à étudier la propagation : des balises de faible puissance émettent leur indicatif, leur locator et leur puissance toutes les 2 minutes. Choisissez la bande dans la liste ; une dizaine de secondes après chaque minute paire, la liste se complète : heure, dB, DT, fréquence, dérive, indicatif, locator, puissance et distance depuis la station. Réception seulement.

- Les balises WSPR occupent seulement **200 Hz** de la bande audio, de **1400 à 1600 Hz** (rappel en haut de l'onglet) : la fréquence de la liste (ex. 14,0956 MHz) est celle du VFO en USB / DATA-U.
- Le bouton `↺` ramène le VFO A sur la fréquence WSPR choisie ; `Effacer` vide la liste ; le nombre de stations entendues s'affiche dans le titre.
- L'horloge indique l'heure UTC du serveur : chaque période de 2 minutes commence aux minutes paires.
- **Page TRX WSPR (fenêtre séparée)** : en haut, les **deux écrans VFO** du dashboard, comme sur la page RTTY, avec la ligne `SPLIT`, `A ⇄ B`, `A → B`, `DUAL RX` et `🎧 STÉRÉO`. Sur cette ligne, à gauche la **fréquence WSPR du VFO A** et son `↺`, à droite celle du **VFO B** et son `↺` : le VFO B y va tout de suite, en DATA-U (USB-D…). Chaque liste suit la bande de son VFO quand on change de bande sur le TRX.
- **Deux bandes à la fois** (TRX à deux récepteurs, FTDX101D / MP) : mettez le VFO A sur une bande WSPR (ex. 20 m) et le VFO B sur une autre (ex. 40 m), puis `DUAL RX ON`. Une deuxième cascade (VFO-B · SUB) et une deuxième liste **VFO-B · Stations WSPR entendues** s'affichent à droite, avec leur propre bouton Effacer, ainsi que la carte de bande du VFO B. Sur un TRX à un seul récepteur, seule la bande du VFO A est décodée.
- `📡 Qui m'a entendu ?` (en haut à droite de l'onglet) : après une émission de balise WSPR, les stations du monde entier qui vous ont décodé et l'ont signalé à **WSPRnet**. Indicatif (celui de la balise, ex. ON6DP), période (1 h, 6 h, 24 h, 7 jours), bande, puis `Actualiser` (ou tout seul toutes les 2 minutes). En haut : combien de stations vous ont entendu, la plus lointaine et le nombre de spots par bande ; dessous, **une ligne par station** (dernier spot, bandes, meilleur rapport en dB, locator, distance, nombre de spots) ou **tous les spots** (avec la fréquence reçue). Clic sur un titre de colonne : tri (heure, distance, dB…). « Ce que cet indicatif a entendu » montre l'inverse, pour une station qui envoie ses décodes à WSPRnet. Données de **wspr.live** (copie publique de WSPRnet), demandées par le serveur : 1 à 3 minutes de délai après la fin de la période ; seules les stations qui envoient leurs décodes à WSPRnet apparaissent. Carte : lien wsprnet.org en bas du cadre.

<a id="jtty"></a>
### 12.5 JTTY

**Les deux VFO** (0.43.42) : dans la fenêtre des modes numériques, cet onglet affiche en haut les deux écrans VFO du dashboard (VFO A / MAIN et VFO B / SUB), avec SPLIT, A ⇄ B et A → B, comme les onglets RTTY et WSPR.

- Mode de WSJT-X 3.3 pour le clavier à clavier et les concours : pas de périodes, chaque message apparaît **trame après trame** (1,9 s) ; `▌` = message en cours de réception.
- Comme en FT8 : clic gauche = réception, clic droit = émission, double-clic = correspondant. Deux listes : Activité JTTY et Fréquence RX.
- Macros `F1` à `F8` : un clic émet tout de suite, **Maj+clic** les ajoute au message.
- `Émettre` (ou `Entrée`) : le message part tout de suite sur la fréquence TX, puis retour en réception. 80 caractères par message (au-delà : deux messages à la suite) ; TRX en **DATA-U**.

<a id="cw"></a>
### 12.6 CW

**Les deux VFO** (0.43.36) : la page CW affiche toujours les deux VFO, comme la page des modes FT (écrans VFO A et VFO B du dashboard recopiés), que le SPLIT soit en service ou non. Pour trafiquer en split : `PRENDRE LA MAIN`, puis `SPLIT` (réception sur le VFO A, émission sur le VFO B) et réglez le VFO B (molette sur ses chiffres, `A → B` puis décalage…). `A ⇄ B` échange les deux VFO ; un nouveau clic sur SPLIT revient en simplex sur le VFO A.

| Commande | Ce qu'elle fait |
|---|---|
| Liste des fréquences + `↺` | Fréquences CW par bande ; le TRX passe en CW. |
| **Filtre** 50 … 400 Hz | Largeur du filtre du décodeur : 100 Hz par défaut, 50 Hz en cas de QRM, 200 à 400 Hz pour chercher. **Avec la main et le TRX en CW**, le choix règle aussi la largeur **BW du TRX** au plus près (pour tout le monde, comme le cadre Filtres ; NARROW est coupé s'il était enclenché ; IC-7300 : FIL3 jusqu'à 250 Hz, FIL2 au-delà) : la BF entendue se rétrécit aussi. Le TRX centre son filtre sur sa propre tonalité CW (pitch) : la station doit être calée sur cette tonalité (clic sur la carte de bande, ou VFO), sinon elle disparaît de la cascade avec un filtre étroit. Sans la main, seul le décodeur change. |
| **Silencieux** | Niveau du signal (dB) au-dessous duquel rien n'est affiché : plus haut = moins de lettres au hasard sur le bruit, mais les signaux très faibles disparaissent. 5 par défaut ; 3 ou 4 pour un signal très faible. Le décodeur continue de suivre le signal même silencieux fermé. |
| **Vitesse** (cadre Émission, à droite du titre) | Vitesse d'**émission** du manipulateur du TRX, 5 à 60 mots/min (48 sur l'IC-7300) ; une valeur plus haute est ramenée au maximum du TRX. Sans effet sur la réception : la vitesse reçue est mesurée toute seule. |
| Voyant et barre de niveau | Suivent la manipulation : le voyant clignote au rythme du morse quand le décodeur est bien calé. |
| Tonalité / Vitesse | Fréquence audio suivie et vitesse mesurée (mots/minute). |

- **Cliquez sur un signal** dans la cascade : le décodeur se cale sur le signal le plus proche et apprend sa vitesse. Clic droit : calage exact là où vous cliquez. **Bouton gauche maintenu** en glissant : le repère jaune du décodeur suit la souris **en continu** (le décodage suit pendant le déplacement) et reste exactement où vous relâchez, comme les barres du RTTY.
- Double-clic sur un indicatif reçu = correspondant ; `Log QSO` ouvre la fiche du carnet.
- **Le décodeur** (depuis la 0.23.1) travaille comme l'oreille : il se recale tout seul sur la tonalité exacte du signal (jusqu'à ± 60 Hz du repère avec le filtre de 100 Hz), filtre au plus étroit que permet la vitesse (environ 1 / point), et fait tourner trois décodeurs en parallèle (rapide, moyen, lent) en gardant celui dont les points et les traits ont les durées les plus cohérentes. Il copie correctement des signaux bien plus faibles qu'avant ; il lui faut quelques lettres pour trouver la vitesse d'une nouvelle station.
- **Émission CW**, par le **manipulateur du TRX** (pas de son envoyé : le TRX fabrique le morse lui-même, comme avec ses mémoires) :
   - **Vitesse** (5 à 60 mots/min, 48 sur l'IC-7300) : vitesse du manipulateur, envoyée au TRX à chaque émission.
   - **Macros** `F1` à `F12` (touche ou clic) : **liseré rouge = émission immédiate** (CQ, Appel, Report, R TU, 73, QRZ?, AGN?), comme en RTTY ; **Maj+clic** l'ajoute au texte sans émettre. `<CALL>` sans correspondant : rien ne part.
   - **Texte** : tapé dans la zone (en majuscules), puis `Émettre` ou `Ctrl`+`Entrée` ; la zone se vide quand l'émission part. Caractères envoyés : lettres, chiffres, `/ ? . , = + -` et espaces ; `<AR>` devient + et `<BT>` devient = ; le reste est ignoré. 300 caractères au plus, et pas plus long que la durée maximale d'émission.
   - Pendant l'émission, un gros bouton rouge `■ ARRÊTER (Échap)` clignote dans le titre du cadre Émission, au-dessus des macros (macro lancée par erreur…) ; le bouton `Émettre` devient aussi `■ Arrêter` et la ligne du bas indique « ● En émission CW (indicatif, vitesse, durée) ». Un clic ou `Échap` coupe tout de suite.
   - Conditions : avoir la main, l'émission autorisée, une bande et une puissance permises, le TRX en **CW** (CW-L / CW-U, CW / CW-R sur l'IC-7300) et **sans SPLIT** (le manipulateur émet sur le VFO écouté).
   - **FTX-1 : manipulation par DTR** (conseillée) : si le « Port de manipulation CW (DTR) » est choisi sur la page Station (section 18), la page manipule elle-même le TRX par ce port ; sinon elle passe par la mémoire du manipulateur, décrite ci-dessous.
   - Ce que fait la page Station : vitesse du manipulateur, **break-in** en service (le TRX émet tout seul pendant le morse et revient en réception), texte écrit dans une mémoire du manipulateur puis joué, par morceaux de 50 caractères (30 sur l'IC-7300). **Attention** : la mémoire 5 du FTX-1 (menu CW MEMORY 5, mise en TEXT par le dashboard) et la mémoire 1 du FTDX10 / FTDX101 sont remplacées par le texte émis. Chaque étape (mémoire écrite, lecture acceptée, émission) s'affiche sous les bandes ; un seul clic suffit : l'émission est reconnue à l'état TX du TRX ou à la puissance émise (Po) ; si rien n'est vu après 1,6 s, la page relance une fois la lecture (break-in remis) puis la laisse jouer. Sous les bandes s'affiche le délai réel (« en émission 1,2 s après la demande »). Une macro cliquée pendant un message le remplace aussitôt (inutile d'attendre la fin). Le texte émis s'inscrit dans la réception CW comme en RTTY : **rouge** pour les lettres déjà parties, **gris** pour celles qui restent (barrées si l'émission est arrêtée avant la fin). **Préparation d'avance** : la macro survolée par la souris, le texte en cours de frappe et, au repos, la 1re macro (F1, CQ) sont déjà écrits dans la mémoire du TRX (sans émettre) ; le clic ne lance plus que la lecture, l'émission part alors aussi vite que le TRX le permet. Menu PC KEYING du TRX sur **OFF** : sur DTR ou RTS, le FTX-1 refuse la lecture des mémoires (KY05 refusé). Sur le FTX-1, la méthode par la mémoire est lente (le TRX ne joue pas une mémoire qu'on vient d'écrire, et ne signale pas toujours l'émission) : la **manipulation DTR** (page Station) est conseillée, l'émission part alors en moins d'une demi-seconde. Commutation rapide : vitesse, break-in et texte déjà en mémoire ne sont pas renvoyés au message suivant, une macro répétée part donc aussitôt (tout est renvoyé après un arrêt, une erreur ou 20 minutes). Un réglage déjà en place que le FTX-1 refuse (« ? ») est seulement noté au journal. À l'arrêt, la lecture est interrompue (FTX-1 : KY00, le break-in reste comme il est ; FTDX10 / FTDX101 : break-in coupé).
   - Sécurités : celles de toute émission (bandes, puissance, ROS), arrêt si la main est perdue, si la liaison ou la station tombe, et durée maximale.
- **Clé CW depuis chez vous** (palettes ou pioche, depuis la 0.37.174) : la ligne `Clé → TRX` sous le cadre Émission. Le keyer tourne dans **votre navigateur** avec l'écoute locale (sidetone) : vous entendez votre manipulation sans retard ; les points et traits partent horodatés vers le serveur et la page Station les rejoue au même rythme sur la ligne DTR du 2e port USB du TRX. Le TRX émet avec **environ 0,2 à 0,3 s de décalage** (Internet) : pas de QSK, le break-in du TRX revient en réception après chaque pause.
   - **TRX CW** (bouton bleu `🎛 TRX CW` au bout de la ligne de la clé) : une page entière dans l'esprit du W1VE Keyer Suite, raccrochée au dashboard (même connexion, même main) : grand affichage de la vitesse et curseurs (vitesse, poids, tonalité, volume), type de clé et branchement, grandes palettes à l'écran, grand bouton `CLÉ → TRX`, macros F1 à F12 (clic droit ou ✎ : modifier), correspondant, texte à émettre (Entrée), `■ ARRÊTER`, réception CW, grand voyant **RX / TX**, et en bas l'état de la liaison (aller-retour en ms). La vitesse y vaut pour la clé et pour les macros. Tant que cette page est ouverte, la clé de l'onglet CW du dashboard est en veille (une seule clé à la fois). Les refus (« mettez d'abord le TRX en CW »…) s'y affichent aussi.
   - **Contest CW** (ligne **CONTEST** du TRX CW) : liste des contests CW (CQ WW, CQ WPX, ARRL DX, IARU HF, WAE, UBA DX, ON Contest, EU HF, OK/OM, RDXC, SP DX, HA DX, YO DX, LZ DX, El Rey de España, Helvetia, PACC, WAG, All Asian, JIDX, CWops CWT, autre) avec l'**échange** d'une station belge, modifiable (`<CNTR>` = n° de série, `<CQZ>` zone CQ 14, `<ITUZ>` zone ITU 27 ; un prénom demandé par le contest s'écrit directement dans l'échange ; « 00 » à compléter : âge, année de licence ; UBA DX et ON Contest : section, LGE pour le club) ; à droite, en vert, ce qui sera émis. **N°** : numéro de série, **+1 automatique** avec la macro **TU** (`<INCR>`), une seule fois par correspondant (renvoyer TU au même ne saute pas de numéro) ; `−1` / `+1` pour corriger. Un contest choisi fait apparaître 12 **macros contest** (jaunes) : CQ TEST, Échange, TU, Mon ind., Son ind., Réponse, AGN?, NR?, ?, QRZ?, R, Log (fiche du QSO avec l'échange envoyé et le contest) ; les touches `F1`…`F12` passent alors aux macros contest, les macros habituelles restent au clic. Même numéro de série que le contest RTTY.
   - **Log du contest** (à la manière de N1MM, sous la ligne CONTEST) : ligne de saisie **Indicatif · RST · Envoyé · RST · Reçu**, `LOG ↵` et `EFFACER` (`Alt`+`W`). `Espace` passe de l'indicatif à l'échange reçu. **Entrée** fait tout (ESM de N1MM) : en `RUN` (vous appelez CQ) : ligne vide → CQ (F1), indicatif tapé → indicatif + échange (F2), échange reçu tapé → QSO enregistré + TU (F3) ; en `S&P` (vous répondez) : indicatif tapé → votre indicatif (F4), échange reçu tapé → TU + échange (F6) et QSO enregistré. **Envoyé** est rempli tout seul, comme dans la page TRX SSB : le report ou l'échange fixe du contest (ex. la zone en CQ WW) ou le **n° de série de ce QSO**, qui passe au suivant dès que le QSO est enregistré (modifiable à la main ; EFFACER le remet). Dès l'indicatif tapé : **DUPE** clignotant sur fond rouge s'il est déjà dans le log du contest sur cette bande (survol : heure du QSO, autres bandes) ; rien d'affiché = QSO valable. **Indicatifs probables** (sous les macros contest), comme dans la page TRX SSB : en tapant 2 caractères ou plus, les indicatifs du log du contest puis de la liste Super Check Partial qui les contiennent (vert : pas encore contacté, barré : doublon sur la bande ; clic = dans la case Indicatif) ; case vide : les stations spotées en CW sur la bande du TRX (DX cluster, Reverse Beacon Network), clic = indicatif et TRX sur sa fréquence avec la main. **Spot cluster** : chaque QSO enregistré est aussi spoté sur le DX cluster sous votre indicatif d'opérateur (voir la page TRX SSB). Les QSO vont **dans le carnet général** (identifiant du contest, échanges envoyé et reçu, sous le TX call) ; à droite : liste des QSO du contest, compteurs par bande, doublons, cadence (10 min et 1 h). **Depuis** : date de début prise en compte (par défaut les 3 derniers jours) ; `ADIF` : fichier .adi des QSO du contest (pour un autre logiciel ou un carnet en ligne) ; `CABRILLO` : fichier du contest (ses QSO seulement) à envoyer à l'organisateur. Le n° de série passe au suivant à chaque QSO enregistré.
   - Pendant une émission CW (macro, clé à distance ou clé branchée sur le TRX), la fréquence reste **rouge** jusqu’à la fin du message, même quand le break-in du TRX repasse en réception entre les lettres (encore 1,5 s après le dernier signe).
   - `Clé → TRX OFF` (au chargement de la page) : **entraînement**, écoute locale seule, rien n'est émis. `ON` avec la main : votre clé manipule le TRX. Le voyant jaune suit votre clé ; le badge **TX** s'allume quand le TRX du club émet votre manipulation.
   - `Réglages` : **Clé** (palettes iambique B, iambique A, ou pioche / clé droite), **Vitesse** (5 à 50 mots/min, celle du keyer de la page, indépendante de la vitesse des macros), **Poids** (50 % = normal), **Inverser point / trait**, **Écoute** (tonalité, volume et sortie son du sidetone : par exemple un casque, à part de la BF du TRX).
   - **Branchement** de votre clé sur votre PC :
      - **Adaptateur USB (Ctrl gauche / droit)** : les adaptateurs palettes → USB qui se présentent comme un clavier (type VBand / Vail) : Ctrl gauche = point, Ctrl droit = trait.
      - **Touches du clavier** : deux touches de votre choix (cliquez sur la case puis appuyez sur la touche).
      - **Adaptateur MIDI** : cliquez sur la case Point puis touchez la palette point, idem pour le trait (notes ou contrôleurs MIDI).
      - **Câble USB-série (DSR / CTS)** : le montage classique des logiciels de contest : contact point sur **DSR**, contact trait sur **CTS**, commun sur **DTR** (mis à 1 par la page). `Choisir le port…` ; Chrome ou Edge. Câblage détaillé ci-dessous.
      - **Palettes à l'écran** : les boutons `•` et `—` (souris ou écran tactile), toujours disponibles.
   - **Brancher une double palette (ou une pioche) sur votre PC**. Une clé n'est qu'un interrupteur : ni la carte son ni une prise USB ne savent la lire telle quelle, il faut une petite interface USB. **Rien ne se branche sur la carte son**, et il n'y a rien à installer (ni serveur au club, ni logiciel chez vous) : le chemin est clé → interface USB → votre PC (page TRX CW) → Internet → serveur → page Station du club → FTX-1.
      - **Adaptateur USB → RS-232 avec prise DB9 mâle** (puce CH340, PL2303 ou FTDI ; le modèle bleu transparent courant convient). Dans le Gestionnaire de périphériques (Ports COM et LPT), il doit apparaître **sans point d'exclamation** (Prolific « PL2303HXA phased out » / code 10 : puce copiée refusée par le pilote récent → autre câble ou ancien pilote). Sur une **prise DB9 femelle à bornier à vis** (« DB9 breakout »), on visse les **3 fils** de la clé :
         - **Commun** de la clé (souvent appelé « GND ») → **broche 4** (DTR : tension mise en marche par la page)
         - **Point** → **broche 6** (DSR : entrée lue « point »)
         - **Trait** → **broche 8** (CTS : entrée lue « trait »)
      - **Reconnaître les fils** : jack 3,5 mm stéréo : **pointe = point**, **bague = trait**, **corps = commun** ; fils nus : multimètre en « continuité », une pointe sur le commun, appuyer sur une palette et chercher le fil qui bipe. En cas de doute, branchez au hasard et cochez **Inverser point / trait** si besoin (aucun risque).
      - **Essai sans la clé** (CLÉ → TRX sur **OFF**) : TRX CW → **Câble USB-série (DSR / CTS)** → `Choisir le port…` → le CH340 → « port ouvert » ; un trombone entre les broches **4 et 6** donne des points, entre **4 et 8** des traits (écoute locale + voyant Clé).
      - **Ne conviennent pas** pour une double palette : les câbles USB « TTL » à 4 fils (rouge +5 V, noir GND, vert TX, blanc RX), les câbles USB → jack 3,5 mm « console » (pointe RX, bague TX), et le câble FTDI TTL 6 fils (une seule entrée CTS : pioche seulement, clé entre CTS et GND). Les câbles « USB CW avec jack » vendus pour faire manipuler un TRX par un logiciel servent à l'inverse (sortie vers le TRX).
      - **Autres solutions** : un adaptateur palette → USB tout fait de type **VBand** ou **Vail** (vu comme un clavier : « Adaptateur USB (Ctrl gauche / droit) ») ; ou une **Arduino Pro Micro** (ATmega32U4) avec un jack : masse → GND, point → A2, trait → A3 (même réglage).
   - **Spot CW cliqué** dans une carte de bande (BAND MAP de la face avant, où le mode est écrit à côté du spot, ou carte de bande des modes numériques) : le TRX se cale dessus **en CW**, l'onglet **CW** s'affiche et l'indicatif passe dans la case **QSO**, aussi dans la page **TRX CW** (en contest : dans la case **Indicatif** du log, doublon vérifié, prêt pour Entrée), qui revient au premier plan si elle est ouverte. Les macros `<CALL>` l'utilisent aussitôt.
   - **Macros et clé** : pendant une macro (F1…), **toucher la clé arrête la macro** : c'est votre clé qui prend la main sur le TRX. Vous pouvez donc lancer CQ par F1 et répondre à la clé.
   - Ce que vous manipulez s'affiche dans la fenêtre **Réception CW**, en couleur d'émission comme les macros (texte reconstitué à partir de vos points et traits, sans passer par le décodage du son).
   - `Échap` arrête l'émission ; la manipulation reprend à la prochaine pression après une courte pause.
   - Les touches clavier ne sont prises que quand l'onglet CW est affiché. Gardez la fenêtre **visible** pendant le trafic (Chrome ralentit les onglets cachés). Pour ne pas vous gêner avec le retour de votre propre signal, baissez le son du TRX pendant que vous manipulez.
   - Conditions et sécurités : celles des macros (la main, bande et puissance permises, TRX en CW sans SPLIT, durée maximale sans pause) ; la page Station relâche la clé si vos données n'arrivent plus (0,3 s), coupe une clé enfoncée plus de 5 s, et termine la rafale après une pause. Il faut le **port de manipulation CW (DTR)** ouvert sur la page Station (section 18) ; sinon le refus s'affiche.

<a id="sstv"></a>
### 12.7 SSTV

**Analogique ou Numérique** (0.43.62) : deux boutons en haut de chaque fenêtre.

- **Émission** : `Analogique` (bleu) ou `Numérique` (violet) choisit la famille ; la liste à côté ne montre que ses modes. Le dernier mode choisi dans chaque famille est gardé dans votre navigateur.
- **Réception** : les deux décodeurs écoutent **toujours en même temps** (une image analogique ou un fichier DRM qui arrive s'affiche quoi qu'il arrive). Les boutons choisissent ce qui est affiché : `Analogique` = bouton Synchro SSTV et images analogiques dans la galerie ; `Numérique` = ligne Synchro DRM et fichiers DRM dans la galerie. Les deux allumés par défaut ; au moins un reste allumé. Choix gardé dans votre navigateur.

**SSTV analogique** : l'image est balayée ligne par ligne, chaque point devient une fréquence entre 1500 Hz (noir) et 2300 Hz (blanc), avec une impulsion à 1200 Hz au début des lignes. Elle reste lisible avec du bruit ou du fading (l'image est simplement plus « neigeuse »), mais n'est jamais parfaite. Le **code VIS** au début (environ 1 s) annonce le mode : le récepteur démarre tout seul.

| Mode | Durée | Définition | Couleur | Quand l'utiliser |
|---|---|---|---|---|
| **Martin M1** | 1 min 56 s | 320 × 256 | RVB (vert, bleu, rouge) | Le mode le plus courant **en Europe** : le choix par défaut pour un QSO SSTV sur 14 230 / 3 735 kHz. |
| **Martin M2** | 1 min | 320 × 256 | RVB | Deux fois plus rapide que M1, un peu moins fin dans le sens horizontal : réponse rapide, bande chargée. |
| **Scottie S1** | 1 min 51 s | 320 × 256 | RVB | L'équivalent de Martin M1 le plus courant **aux États-Unis** : pour répondre à une station américaine. |
| **Scottie S2** | 1 min 13 s | 320 × 256 | RVB | Version rapide de S1. |
| **Scottie DX** | 4 min 31 s | 320 × 256 | RVB | Très lent, donc plus de signal par point : meilleure image sur un **signal faible (DX)**, mais plus exposé au QRM pendant 4 minutes et demie. |
| **Robot 36** | 38 s | 320 × 240 | luminance + couleur une ligne sur deux | Le plus rapide : couleurs moins précises, mais idéal pour un échange rapide, un **relais FM / ISS** (l'ISS émet le plus souvent en PD 120). |
| **Robot 72** | 1 min 14 s | 320 × 240 | luminance + couleur complète | Comme Robot 36, avec des couleurs nettes. |
| **PD 50** / **PD 90** | 51 s / 1 min 32 s | 320 × 256 | luminance + couleur (deux lignes par balayage) | Les modes PD sont d'excellente qualité pour leur durée ; PD 90 est un très bon compromis. |
| **PD 120** | 2 min 8 s | 640 × 496 | idem | Haute définition, très utilisé (et par l'**ISS**). |
| **PD 160** | 2 min 43 s | 512 × 400 | idem | Définition moyenne, balayage plus lent : plus robuste que PD 120. |
| **PD 180** / **PD 240** | 3 min 9 s / 4 min 10 s | 640 × 496 | idem | Même définition que PD 120, plus lents : plus robustes sur un signal moyen. |
| **PD 290** | 4 min 50 s | 800 × 616 | idem | La plus haute définition : pour un très bon signal et une belle image. |

**SSTV numérique (DRM)** : l'image est envoyée comme un **fichier** (JPEG), en HamDRM (EasyPal, QSSTV) : une bande de 2,5 kHz remplie de porteuses (OFDM). Tant que le signal est suffisant, l'image arrive **exactement comme elle est partie**, sans neige ; sous le seuil, rien n'arrive (ou il manque des segments). Pas de code VIS : le récepteur se cale tout seul sur le signal (voyants Temps, Fréquence, Trame, FAC) et lit les réglages de l'émetteur (FAC). La durée dépend surtout de la **taille du fichier** : environ 15 s de démarrage et de fin, plus le temps du fichier. Exemples pour une image 320 × 240 en qualité 70 (environ 6 Ko) :

| Mode | Durée (6 Ko) | Signification |
|---|---|---|
| **B · 16-QAM** (conseillé) | ≈ 32 s | Le réglage habituel d'EasyPal sur 20 m et 80 m : bon équilibre vitesse / robustesse. |
| **B · 4-QAM** | ≈ 54 s | Même mode B, deux fois moins d'informations par porteuse : passe avec un signal plus faible. |
| **E · 4-QAM** | ≈ 1 min 17 s | Le plus robuste : pour le **DX**, l'écho et le fading profond. Le plus lent. |
| **E · 16-QAM** | ≈ 40 s | Mode E (propagation difficile) avec un débit moyen. |
| **B · 64-QAM** | ≈ 26 s | Rapide, mais demande un **bon signal** (S9, peu de fading). |
| **A · 16-QAM** / **A · 64-QAM** | ≈ 27 s / 25 s | Les plus rapides : signal **fort et stable** (onde de sol, contact local, NVIS proche). Sur une liaison lointaine, ils échouent. |

- **La lettre A, B ou E** est le « mode de robustesse » du DRM : A = peu de protection contre les échos (signal direct), **B** = la propagation ionosphérique courante, **E** = la plus forte protection contre les échos et l'effet Doppler (moins de porteuses, symboles plus longs).
- **4, 16 ou 64-QAM** : nombre d'états par porteuse. 4-QAM porte 2 bits, 16-QAM 4 bits, 64-QAM 6 bits : plus de bits = plus rapide, mais il faut plus de rapport signal/bruit (de l'ordre de 6 dB, 12 dB et 20 dB ou plus). La **constellation** de la ligne DRM en montre les points : 4, 16 ou 64 petits paquets nets = bon signal ; un nuage flou = trop de bruit pour cette QAM.
- **Entrelacement long** (toujours ici) : les données sont étalées sur 2 s, ce qui résiste mieux au fading qu'un entrelacement court.
- **Reed-Solomon** (RS1 à RS4) : ajoute de la redondance ; l'image est reconstituée même s'il manque une partie des segments (RS1 : 11 %, RS2 : 24 %, RS3 : 36 %, RS4 : 49 %), au prix d'une émission plus longue (+14 % à +99 %). Utile sur une liaison qui « décroche » de temps en temps.
- **Taille et qualité** : 320 × 240 en qualité 60 à 70 suffit pour un QSO ; 640 × 480 ou 800 × 600 multiplient la durée par 3 à 6.

**Voir une image en grand** (0.43.54) : clic sur l'image reçue ou sur l'image à émettre : elle s'affiche au centre de l'écran sur 800 pixels de large (réduite si la fenêtre est plus petite) ; clic ou Échap pour la refermer. Les bandes sombres à gauche et à droite de l'image à émettre sont normales : l'image a le format du mode choisi (Martin M1 : 320 × 256) et garde ses proportions dans un cadre plus large.

**SSTV numérique (DRM)** (0.43.61, compatible EasyPal et QSSTV) : **réception** automatique, en même temps que la SSTV analogique — la ligne **DRM** en haut de la réception montre la Synchro DRM (voyants `Temps`, `Fréquence`, `Trame`, `FAC` verts quand le récepteur est calé), le mode (A, B, E), la QAM, l'entrelacement, le SNR, l'écart de fréquence du TRX, l'indicatif de l'émetteur et la constellation ; `↻` relance la synchro (après un changement de fréquence). L'avancement du fichier (segment n / total) s'affiche dans la barre de réception ; l'image reçue (JPEG, PNG ou GIF) arrive dans la galerie, de même pour les fichiers Reed-Solomon (.rs1 à .rs4) dès que la correction peut les reconstituer. Un fichier JPEG 2000 n'est pas affiché : PNG / JPG le télécharge tel quel. **Émission** : bouton `Numérique` puis un mode **DRM** dans la liste : B · 16-QAM (conseillé), B · 4-QAM (robuste), E · 4-QAM (DX difficile), E · 16-QAM, B · 64-QAM, A · 16-QAM ou A · 64-QAM (signal fort) ; puis la taille de l'image (320 × 240 à 800 × 600), la qualité JPEG et le Reed-Solomon (aucun, RS1 à RS4). La taille du fichier et la durée estimée s'affichent en haut à droite ; 150 Ko au plus. Fréquences d'appel DRM : 14 233 kHz USB (jour), 3 733 kHz LSB (nuit). Comme en SSTV analogique : VFO en DATA-U, puissance réduite (émission continue), la main est nécessaire. « Écouter » et « WAV » : SSTV analogique seulement.

**Synchro SSTV** (0.43.60) : bouton `SYNCHRO SSTV ▾` sur la ligne de la bande. En SSTV, la synchro se fait sur le signal (code VIS au départ, impulsions à 1200 Hz au début de chaque ligne), pas sur l'heure comme en FT8. Le menu propose : **Départ sans VIS** (choisir le mode puis ▶ Démarrer : la réception commence tout de suite, quand le code VIS a été raté ou couvert par le QRM) ; **Correction automatique de la pente** (cochée : l'image est redressée d'après les impulsions de synchro quand l'horloge de la carte son de l'émetteur diffère) ; pour la **dernière image reçue**, **Inclinaison** (en ppm) et **Décalage** (en ms, image coupée à gauche ou à droite), appliqués aussitôt et enregistrés ; `↺ Automatique` revient à la pente mesurée. Le décodeur est commun à tous les membres : il faut avoir la main (ou être administrateur).

**Textes verticaux** (0.43.59) : sous les trois lignes de texte, deux champs **⇡ Texte à gauche** et **⇣ Texte à droite** écrivent verticalement le long des bords gauche (lu de bas en haut) et droit (lu de haut en bas) de l'image, mêmes taille, couleur et balises ; gardés aussi dans les images prêtes.

**Enregistrer une image reçue** (0.43.53) : boutons `PNG` (sans perte) ou `JPG` (plus léger) en haut de la fenêtre Réception SSTV.

**10 images prêtes à émettre** (0.43.50 ; 10 depuis la 0.43.56) : sous les vignettes de fond, la ligne **Prêtes à émettre** a 10 emplacements. Clic sur un emplacement libre (+) : l'image en cours (fond et trois lignes de texte, taille, couleur) y est rangée. Clic sur une image prête : elle revient dans l'éditeur, prête à partir avec `Émettre` ; ses retouches (texte, fond) y restent gardées. Nouveau clic : la lâcher. Le petit bouton `📁` en haut à droite de chaque emplacement choisit une image sur votre PC directement pour cet emplacement (0.43.55 ; ses textes sont gardés). Clic droit : vider l'emplacement. Les balises (<CALL>, <RST>…) sont remplacées au moment de l'émission. Gardées dans ce navigateur.

**Les deux VFO** (0.43.42) : dans la fenêtre des modes numériques, cet onglet affiche en haut les deux écrans VFO du dashboard (VFO A / MAIN et VFO B / SUB), avec SPLIT, A ⇄ B et A → B, comme les onglets RTTY et WSPR.

- **Réception** : les images arrivent toutes seules (code VIS) et s'affichent ligne après ligne. Modes Martin, Scottie, Robot et PD. La **galerie** garde les 12 dernières (clic = afficher) ; `PNG` enregistre l'image affichée sur votre PC.
- **Préparer une image** : `Images du PC…` (ou glisser-déposer une image), carte CQ, mire ou image reçue ; elle est recadrée au format du mode choisi. Le trait vertical entre **Réception SSTV** et **Émission** se glisse pour régler leur largeur (double-clic : moitié-moitié). **Format conseillé : 800 × 600 pixels** (paysage 4:3, JPG ou PNG, moins de 5 Mo) : aucun recadrage en Robot 36 / 72, 1 à 3 % coupés à gauche et à droite dans les autres modes ; gardez l'essentiel au centre et laissez de la place en haut et en bas pour les textes. Vos images viennent de **votre** PC (n'importe où, par internet) et restent dans **votre navigateur** (10 au plus, la plus ancienne s'efface) ; à l'émission, seule l'image émise passe par le serveur, le temps de fabriquer le signal, sans y être enregistrée. Trois lignes de texte (haut, centre, bas) avec les balises `<CALL>`, `<MYCALL>`, `<RST>`… ; taille et couleur du texte ; `<MYCALL>` prend le TX call dès la connexion et quand il change (0.44.56 : avant, l'image gardait l'indicatif par défaut tant qu'on ne retouchait pas le texte). Clic droit sur une vignette : la retirer.
- `▶ Écouter` joue le signal sur votre PC (sans émettre) ; `WAV` l'enregistre en fichier.
- **Émettre** : avec la main, VFO d'émission en **DATA-U**, `Émettre` envoie l'image affichée (au format du mode choisi) au serveur, qui fabrique le signal et le confie à la page Station ; le TRX passe en émission environ une seconde plus tard. Pendant l'émission, la partie de l'image pas encore émise est **assombrie**, le trait rouge suit la ligne en cours, et la note sous l'image donne la ligne et le temps restant. `■ Arrêter` ou `Échap` coupe l'émission. Mêmes sécurités que RTTY (bandes, puissance, ROS, liaison). Durée : de 37 s (Robot 36) à près de 5 min (PD 290) ; la limite des autres modes ne s'applique pas, mais le serveur refuse un mode plus long que son réglage `maxSstvSeconds` (300 s par défaut). Le TRX émet **sans interruption** pendant toute l'image : réduisez la puissance (25 à 50 % conseillé).

<a id="synchro"></a>
### 12.8 Synchro

Un onglet de contrôle : il montre si les horloges et la liaison sont bien calées. Vous n'avez rien à régler.

| Case | Signification |
|---|---|
| Heure du serveur (UTC) | La référence de tous les décodages. |
| Serveur : NTP | Synchronisation du serveur sur l'heure mondiale (chrony ou systemd-timesyncd sur le VPS) : écart en millisecondes et serveur de temps. C'est l'horloge qui compte pour les décodages et l'instant d'émission ; « NON SYNCHRONISÉ » ou plus de 50 ms : à corriger sur le VPS (voir le guide administrateur). |
| PC du club | Écart de l'horloge de Windows du PC du club avec le serveur, mesuré par la page Station. Il est **corrigé tout seul** pour l'émission FT8 / FT4 / FT2. `⟳ Mettre à l'heure` (responsables) : l'assistant carte son (**version 6** conseillée, 0.43.80) mesure l'écart avec un serveur NTP public et **saute directement à la bonne heure**, comme NetTime (les versions 4 et 5 laissaient le service Windows Time rattraper l'écart peu à peu : des heures pour 1 ou 2 secondes) ; il le fait aussi au démarrage et **toutes les 15 minutes**, dès 20 ms d'écart. NetTime n'est alors plus nécessaire sur le PC du club : désinstallez-le. Quand l'horloge de Windows saute (assistant, NetTime, Windows), la page Station corrige l'instant d'émission **tout de suite** (avant : jusqu'à 2 minutes d'émissions décalées du saut). |
| Votre PC | Écart actuel de l'horloge de votre PC avec le serveur, en millisecondes. N'a pas d'importance pour le dashboard. À ne pas confondre avec la colonne « Offset » de NetTime ou Meinberg (écart **avant** leur dernière correction). |
| Liaison station → serveur | Délai d'arrivée du son du club, mesuré et corrigé automatiquement. |
| DT médian | Moyenne des DT des derniers décodages FT8 / FT4 : proche de 0,0 s = tout est calé. |
| Décodages | Heure d'arrivée de chaque passe du décodeur après le début de la période. Si la passe normale arrive plus de 2 s après la fin de la période, le serveur est trop chargé et certaines réponses partent une période plus tard. Depuis la 0.42.55, la passe **profonde** (stations les plus faibles, ajoutées quelques secondes après le début de la période suivante, comme JTDX) ne démarre qu'une fois la passe normale finie : elle ne la ralentit plus. Avant d'émettre, le serveur n'attend la passe normale que si la réponse du correspondant n'a pas déjà été décodée par la passe anticipée, et au plus 1 s (rien du tout si les décodages arrivent de toute façon plus tard) ; une réponse décodée pendant l'émission la remplace encore dans les 2 premières secondes, comme WSJT-X. |
| Fluidité | (depuis la 0.42.54) Sur les 2 dernières minutes : le plus long **blocage du serveur** (un calcul qui l'a occupé) et le plus long **trou dans l'audio de la station** (le son du club arrivé par à-coups), avec il y a combien de temps, et la taille du carnet. « fluide » : rien au-delà de 1,5 s. « à-coups » : les décodages arrivent en retard (les trois passes en même temps, bien après la fin de la période) — blocage du serveur : prévenir un administrateur ; trou audio : liaison internet ou PC du club chargé. `⟳ Mettre à l'heure` recale aussi le décodeur (horloge de l'audio et délai de la liaison repartent de zéro). |
| Décodages en retard | (depuis la 0.43.69) Le serveur note lui-même, même fenêtre fermée, chaque période FT8 / FT4 dont la passe normale arrive **plus de 2 s après la fin de la période** (la réponse ne peut plus partir à temps : par exemple R-report renvoyé au lieu de 73). Pour les 10 derniers : heure UTC, retard, temps du décodeur, blocage du serveur et trou dans l'audio de la station (20 s précédentes), charge du serveur, autres décodeurs en marche (SSTV + DRM, FreeDV, autres modes) et la **cause la plus probable** : audio du club par à-coups (liaison internet du club), serveur bloqué, décodeur lent (serveur chargé) ou passe lancée en retard. Après un QSO raté, une capture de ce cadre suffit pour trouver la cause. Gardé dans `logs/ft-late.jsonl` du serveur. |

<a id="qo100"></a>
### 12.9 QO-100

QO-100 est un satellite géostationnaire qu'on atteint en 2,4 GHz avec un convertisseur. Les listes FT8 · FT4, RTTY et CW proposent « **QO-100 · FI 2 m / 70 cm** » : la fréquence à mettre sur le TRX **avant le convertisseur**, pour monter sur 2400,040 MHz (FT8 / FT4), 2400,025 MHz (CW) ou 2400,090 MHz (RTTY). Exemple : FT8 sur **432,540 MHz** avec le convertisseur 70 cm du club. Seules les FI que le TRX branché peut atteindre sont proposées (FTX-1).

**Carnet : QSO notés par le satellite** (0.43.98) : la case **QO-100** de la page des modes numériques (à droite de FT8 · FT4 · FT2) se coche toute seule quand le TRX arrive sur la FI d'un convertisseur (2 m 144,500–145,000, 70 cm 432,500–433,000, 23 cm 1296,500–1297,000 MHz) et se décoche quand il en sort. Cochée, chaque QSO enregistré depuis cette page (FT8 / FT4 / FT2, RTTY, CW…) est noté avec la **fréquence de montée 2400,xxx MHz** (bande 13 cm), la **descente 10489,xxx MHz** (3 cm) et **SAT / QO-100** (mode de propagation et nom du satellite, demandés par LoTW) ; la fiche « QSO terminé » l'indique (ex. 432,5415 → montée 2400,0415 MHz). Trafic terrestre sur ces fréquences : décochez-la. **Stations déjà contactées** (0.44.8) : case cochée, la bande prise en compte est **13 cm**, celle notée au carnet. Une station déjà contactée par QO-100 est donc en **vert barré** dans les listes FT et sur la carte de bande, et les alertes « nouvelle bande » le savent. Avant, la page cherchait la bande de la FI (70 cm, 2 m) et ne la trouvait pas. Le carnet (case QO-100 de la fiche) fait de même pour un QSO saisi à la main.

**🛰 SKIMMER : le skimmer QO-100 d’OK1CDJ** (0.44.45) : à droite de la case **QO-100** de la page FT8 · FT4 · FT2 (même condition d’affichage : TRX qui couvre une FI de convertisseur), le bouton `🛰 SKIMMER` montre le site [qo100.ok1cdj.com](https://qo100.ok1cdj.com/) d’OK1CDJ : stations **FT8, FT4 et CW** entendues sur le transpondeur par le WebSDR du BATC, carte et flux en direct. **Clic** : le site s’affiche tel quel dans un cadre, **par-dessus la droite des listes de messages** (Activité de bande reste visible) ; nouveau clic ou `✕` : fermé. **Largeur** : poignée blanche du bord gauche ; **hauteur** : poignée blanche du bord du haut, le cadre peut monter par-dessus le bas de la cascade (440 px par défaut ; double-clic sur une poignée : taille d’origine ; tailles et cadre ouvert ou fermé gardés dans ce navigateur). `↗ Fenêtre` ou **Maj + clic** sur 🛰 SKIMMER : le skimmer dans une **fenêtre séparée** qui garde sa place et sa taille (bouton **Ouvrir le site ↗** pour un onglet du navigateur). Le cadre n’est chargé que lorsque la page FT est affichée. Rien n’est copié ni relayé par le serveur : il vérifie seulement (au plus toutes les 6 h) si le site accepte d’être affiché dans une autre page ; s’il le refuse, 🛰 SKIMMER ouvre directement la fenêtre séparée. Si le cadre reste vide (« Page vide ? ↗ Fenêtre »), utilisez la fenêtre séparée.

<a id="freedv"></a>
### 12.10 FreeDV (phonie numérique HF)

**FreeDV** est la phonie numérique des radioamateurs en HF : la voix est codée en données dans une bande d'environ 1,5 kHz, émise en **USB** sur toutes les bandes. La station le fait avec **tous les TRX** : le serveur décode la BF du TRX et code votre voix (lib/bin/fdvd, avec les bibliothèques de FreeDV). La page s'ouvre avec le bouton `FreeDV` de la ligne MODES, à droite de SSTV (dashboard ou face avant) ; c'est la page SSB, sans les contests ni les mémoires vocales, avec un cadre **FREEDV** en plus, sous les VFO (même ordre que les autres pages : PTT, VFO, puis le cadre du mode). Le TRX passe tout seul en USB.

**Page plus compacte** (0.44.16) : **Émission** (RADE, 700D, 700E, 1600) et **Écoute** (Voix décodée / Signal du TRX) sont sur la ligne du titre FREEDV, à droite ; la constellation est un peu plus petite et les notes sont sous les **Fréquences**. Les **deux VFO** (cadrans A et B, comme les pages CW et des modes FT) sont toujours affichés, même sans SPLIT ni DUAL RX.

| Mode | Signification |
|---|---|
| **RADE** (conseillé) | Le mode actuel de FreeDV, le plus utilisé (14 236 kHz…) : réseau neuronal (Radio Autoencoder) et vocodeur FARGAN ; voix naturelle, robuste sur un signal faible, pas de constellation. |
| **700D** | Le plus utilisé des anciens modes : passe sous le bruit (vers −2 dB de SNR), voix un peu « codée ». |
| **700E** | Comme 700D, mieux adapté au fading rapide (DX, propagation difficile). |
| **1600** | Le mode historique : meilleure voix des anciens modes, mais il faut un signal plus fort. |

- **Réception** : les **quatre modes écoutent en même temps** ; celui qui se cale est entendu, il n'y a rien à choisir. Voyants : jaune = calé, bleu = entendu. À côté : **SNR**, **écart de fréquence** (corrigé tout seul) et **indicatif** du correspondant (envoyé dans le canal texte de FreeDV ; en RADE, à la fin de chaque passage). La **constellation** (700D, 700E, 1600) montre la qualité du signal : 4 groupes de points nets = bon signal.
- **Écoute** : `Voix décodée` (la voix, silence tant qu'aucun signal FreeDV n'est calé) ou `Signal du TRX` (le son du TRX tel quel). Il faut **ÉCOUTER LE TRX** allumé (ligne SSB CONFIGURATION). Ce choix ne change que votre écoute.
- **Émission** : choisir le mode (RADE par défaut), mettre le **MICRO** en service, puis **PTT** (ou la barre d'espace) et parler. Votre voix est codée par le serveur ; votre **TX call** part dans le canal texte. Au relâchement, la fin du signal part encore (≈ 0,2 à 0,5 s) avant le retour en réception.
- **Stations entendues** : heure, indicatif, mode, SNR, fréquence ; un clic met l'indicatif dans la fiche du QSO.
- **Fréquences** : 3 625, 7 177, 14 236, 18 118, 21 313, 24 933 et 28 330 kHz (USB), en un clic avec la main.
- **Log** : la fiche du carnet enregistre le mode **FREEDV** (ADIF : MODE DIGITALVOICE, SUBMODE FREEDV) ; LOG FREEDV montre les QSO en FreeDV, EXPORTER en fait un fichier ADIF.
- **Réglages du TRX** : USB, filtre d'au moins 2,7 kHz, **compresseur (PROC) coupé**, niveau sans ALC, puissance réduite (FreeDV émet en continu pendant le PTT, comme le FT8).

<a id="freedata"></a>
### 12.11 FreeDATA (messages par modem OFDM)

**Échanger des messages avec les stations FreeDATA** (0.44.48). Onglet **FreeDATA** (dashboard et ligne MODES de la face avant) : la page des modes numériques s’ouvre sur ce mode, le TRX passe en DATA-U / USB-D. Le modem est celui de FreeDATA (logiciel libre de DJ2LS et de son équipe) : les modes de données **OFDM de codec2** (DATAC13 pour la signalisation, DATAC14 pour les accusés, DATAC4, OFDM 500, DATAC1 et OFDM 2438 pour les données), avec le même protocole (version 0.18, protocole ARQ 1). Rien n’est à installer au club : le décodage tourne sur le serveur, l’émission passe par la page Station comme le RTTY.

- **Mon indicatif** : le TX call et le **SSID** FreeDATA (0 à 15), par exemple ON5VL-0 ; le locator est celui de la station.
- `CQ` : appel général ; les stations FreeDATA qui l’entendent répondent **QRV**. `BALISE` : votre indicatif et votre locator ; **Balise auto** toutes les 5 à 60 minutes, case **Absent** pour le drapeau « away from key ».
- **Stations entendues** : heure, indicatif, locator, distance, SNR et trame (CQ, QRV, BEACON, PING…). Un clic sur une station la met dans le champ **À** et ouvre sa conversation.
- **Messages** : indicatif dans **À**, texte, `ENVOYER` (ou Ctrl + Entrée). Le message part en **ARQ** : ouverture de session, informations, données en rafales avec accusé de réception et répétitions ; la vitesse (DATAC4 → OFDM 2438) suit le SNR mesuré par la station qui reçoit, plafonnée par **Bande max**. Le bandeau ARQ montre l’avancement (octets, mode, bit/s). États : EN FILE, ÉMISSION, ENVOYÉ ✓, ÉCHEC (`↻ Renvoyer` ; il repart aussi tout seul quand la station est réentendue). Les messages reçus s’affichent avec leurs pièces jointes (📎, téléchargement). Liste **Conversation** : un correspondant, ou toutes.
- `PING` : la station répond **PING_ACK** avec le SNR auquel elle vous reçoit.
- **Réponses auto** : les accusés ARQ (messages reçus), PING_ACK et QRV (**Répondre aux CQ**) partent seuls, **seulement si celui qui a la main a la page FreeDATA ouverte** ; sinon la station écoute (stations entendues, activité) sans émettre. Elles ne retiennent pas la main : sans action de l’opérateur, elle est libérée après le temps habituel. `■ Arrêter` : fin de la session ARQ en cours.
- La réponse doit arriver chez l’autre station en 3,5 à 4,5 s : une liaison internet lente vers le club (BF très en retard) peut faire échouer les sessions ; le voyant **SIGNAL FREEDATA** s’allume pendant la réception d’un signal codec2.
- Les messages sont gardés sur le serveur (500 au plus) et vus par tous les membres qui ouvrent la page.

<a id="messages"></a>
## 13. Correspondant, macros et balises

**La ligne Correspondant** (sous les onglets des modes numériques)

| Champ | Ce qu'il contient |
|---|---|
| **QSO** (correspondant) | L'indicatif de la station contactée. Il se remplit tout seul quand vous cliquez sur un indicatif dans un onglet ; vous pouvez aussi le taper. |
| **Nom**, **QTH**, **Locator** | Prénom, ville et locator du correspondant. Ils sont cherchés sur **QRZ.com** dès qu'un nouveau correspondant est choisi (si un compte QRZ est réglé par les administrateurs) ; seules les cases vides sont remplies. |
| **RST TX** / **RST RX** | RST TX = report **envoyé** par la station du club ; RST RX = report **reçu** du correspondant. En FT8 / FT4 / FT2, WSPR et JT65 ce sont des dB (RST RX se remplit tout seul pendant la séquence) ; en RTTY, CW, SSTV et JTTY, des RST 599. |
| **TX call** | Indicatif des émissions numériques et du carnet : un indicatif de la station (**ON5VL** ou **OR0L**, réglage `clubCalls`) ou le vôtre. Choisi par celui qui a la main et retenu pour la prochaine fois. Les messages Tx1 à Tx6, les macros `<MYCALL>` et la fiche du carnet suivent. Un QSO enregistré sous votre indicatif reste dans le carnet du club, mais n'est pas envoyé vers les comptes en ligne du club (récupérez-le avec Exporter → Mes QSO). |
| `Log QSO` (ligne des onglets, à droite de Logbooks) | Ouvre la fiche « Enregistrer le QSO », déjà remplie avec ces informations, la fréquence et le mode. |

**Les macros** (RTTY, JTTY, CW) sont des textes tout prêts, sur une ligne au-dessus de la zone de texte : **F1 à F12** en RTTY et CW, **F1 à F8** en JTTY.

- Une macro qui commence par `<TX>` (liseré rouge à gauche ; c'est le cas de toutes les macros d'origine) **part tout de suite à l'émission** au clic ou avec sa touche `F1`…, puis le TRX repasse en réception.
- **Maj+clic** : ajoute la macro au texte à émettre sans émettre, pour composer un message puis « Émettre ».
- Une macro sans `<TX>` s'ajoute simplement au texte (en CW aussi : les macros d'origine ont `<TX>` et partent tout de suite).
- **Clic droit** sur une macro (ou `✎`) : la modifier — nom, texte, aperçu, retour au texte d'origine. Vos macros sont gardées sur le serveur, pour vous seul.
- Si une macro contient `<CALL>` alors qu'aucun correspondant n'est choisi, rien ne part.

| Balise | Remplacée par | Balise | Remplacée par |
|---|---|---|---|
| `<MYCALL>` | indicatif émis (TX call) | `<CALL>` | correspondant |
| `<NAME>` | son prénom | `<QTH>` | son QTH |
| `<RST>` | report envoyé | `<LOC>` | son locator |
| `<MYLOC>` | locator de la station | `<MYQTH>` | QTH de la station |
| `<OPCALL>` | votre indicatif (opérateur) | `<CNTR>` | numéro de série (001…) |
| `<INCR>` | passe au numéro suivant | `<ZT>` / `<ZD>` | heure / date UTC |
| `<TX>` | en tête : émission immédiate au clic | `<RX>` | retour en réception à la fin (toujours fait) |
| `<LOG>` | ouvre la fiche « Enregistrer le QSO » |  |  |
| `<LOGQSO>` | enregistre le QSO tout de suite, sans fiche (RTTY / PSK ; ailleurs comme `<LOG>`) |  |  |

<a id="logs"></a>
## 14. Logbooks (carnet de trafic)

Onglet **Logbooks** (bouton cyan, à gauche de Log QSO et de Synchro) : le carnet de trafic de la station, partagé par tous les membres. Il sait envoyer les QSO vers **LoTW**, **eQSL**, **Club Log** et **QRZ.com**, les exporter en **ADIF** ou **Cabrillo**, et les transmettre en **UDP** aux logiciels de carnet du PC (Swisslog, HRD Logbook, Log4OM, Logger32, DXLab, DXBase, N1MM Logger+…).

**🌐 Réseau — log commun** (Synchronisation ▾ → 🌐 Réseau, administrateurs ; depuis la version 0.42.0), à la manière de N1MM : plusieurs stations, chacune avec son TRX et son propre serveur Remote Station, partagent **un seul log** et **une seule série de numéros de série** de contest (pages RTTY, CW et SSB). Chaque serveur garde une copie complète du log. Mode **Hors réseau** (station seule, par défaut), **Poste** (relié au maître) ou **Maître** ; liste des maîtres par ordre de priorité (par exemple remote.op0p.be puis secours.op0p.be) et **clé du réseau**, la même partout. Les postes se connectent au maître en HTTPS (port 443) : rien à ouvrir chez eux, même derrière un CGNAT. Si le maître ne répond plus, le maître de secours prend le relais au bout de 30 s, et rend la main au maître dès son retour (après lui avoir renvoyé les QSO faits entre-temps). Sans aucun maître joignable, un poste continue seul : ses numéros de série sont alors **provisoires** (message orange). L'écran montre l'état (maître actif ou en attente, liaisons, QSO reçus et envoyés, retards). Sur le serveur, le carnet est une **base de données SQLite** : chaque QSO est enregistré en quelques millisecondes, même avec des centaines de milliers de QSO (le nombre de QSO, en haut de la liste, le rappelle au survol).

**Colonnes du carnet** (0.44.44) : la colonne des fréquences s'appelle **Frequ** (en MHz) ; **Réf.** et **Contest** sont à droite de **QRZ**. Un ordre choisi en glissant les intitulés reste le vôtre ; double-clic sur un intitulé : retour à cet ordre.

**Carnet en grand sur un autre écran** : le dashboard s'ouvre sur le carnet ; un **nouveau clic sur LOGBOOKS** (carnet déjà affiché) l'ouvre dans **sa propre fenêtre**, à placer sur un deuxième écran (elle se rouvre à la même place et à la même taille). Elle montre **toutes les colonnes** (TX call, OP, références, contest, LoTW, eQSL, Club Log, QRZ…) et jusqu'à **1000 QSO** (300 dans le dashboard) ; un clic sur une ligne ouvre la fiche complète du QSO (DÉTAILS QSO). Cette fenêtre a ses propres recherche, filtres, encadré TX CALL et menus Synchronisation / Exporter, indépendants de ceux du dashboard ; un QSO enregistré ailleurs y apparaît tout de suite. Elle utilise la connexion du dashboard : si celui-ci est fermé, rouvrez-le puis cliquez deux fois sur LOGBOOKS.

**📥 Importer .ADI** (menu `Import/Export ▾` du carnet, depuis la 0.42.44) : votre log complet exporté en ADIF par Swisslog, Log4OM, WSJT-X… (150 Mo au plus par fichier, soit plusieurs centaines de milliers de QSO ; 162 000 QSO ≈ 35 à 60 Mo, importés en une dizaine de secondes). Après le choix du fichier, la fenêtre compte les QSO **par année** et par indicatif (STATION_CALLSIGN) : cochez les années à importer — tout d'un coup, ou année par année (les doublons sont ignorés, on peut donc réimporter sans risque). **TX call** : celui des QSO qui n'en ont pas dans le fichier ; « l'imposer à tous les QSO » le met à tous. Les statistiques (📊) comptent toujours **toutes les années** ensemble. Les QSO importés sont notés « déjà envoyés » à LoTW, eQSL, Club Log et QRZ : **rien ne repart** vers les logs en ligne ; les confirmations du fichier (LOTW_QSL_RCVD, QSL_RCVD) sont gardées et comptent dans les statistiques. Doublon = même indicatif, bande et mode à 30 min près (déjà au carnet ou dans le fichier). Administrateurs : tous les indicatifs (ON6DP, OP0P, ON5VL…) ; membres : seulement leur propre indicatif.

**🏆 DIPLÔMES ▾** (depuis la 0.44.14 ; à gauche de **Synchronisation ▾**, dans la barre du carnet de l'onglet **LOGBOOKS** du dashboard **et** dans la fenêtre du carnet en grand **/log.html**, où il remplace l'ancien bouton 📊 STATISTIQUES) : la liste des diplômes, par groupe comme dans Swisslog — **Pays et continents** : DXCC, **DXCC Challenge** (bandes-pays de 160 à 6 m, sans le 60 m : le récapitulatif donne le nombre de bandes-pays contactées et confirmées), WAE, WAC ; **Zones et préfixes** : WAZ (zones CQ), ITU (zones UIT), WPX ; **Régions** : WAS (États US, d'après le champ État du QSO), **CANADAWARD** (13 provinces et territoires VE, d'après le champ État / province), **USA-CA** (comtés US, d'après le champ Comté) ; **Références « on the air »** : IOTA, **WWFF**, **POTA**, **SOTA**, **BOTA**, **LLOTA**, **DME**, **DCI**, **DAI**, **ARLHS** (d'après les références de la fiche QSO ; deux parcs dans un QSO, « US-0001, US-0002 », comptent tous les deux ; nom de la référence quand la liste est téléchargée par le serveur) ; **Locators** (carrés de 4 caractères). Un clic sur un diplôme ouvre son **tableau** (le diplôme choisi est coché dans la liste ; `↩ CARNET` ou Échap pour revenir au carnet), pour le **TX call** choisi : un **membre** ne voit que les indicatifs de la station et les siens (« Tous » = ceux-là), un administrateur tout le carnet. Dans le dashboard, le cadre va jusqu'en bas de l'écran ; le récapitulatif bandes × modes est sous le tableau (faire défiler le cadre). Le tableau lui-même :

**Tableau des diplômes** (anciennement 📊 STATISTIQUES), à la manière de Swisslog : pour le **TX call** choisi (ou tous), une ligne par **pays DXCC** (préfixe – pays), **tous les 340 pays**, même ceux jamais contactés (liste **Pays** : tous, contactés, pas encore confirmés, jamais contactés) et, sous chaque **bande** (toujours 160, 80, 60, 40, 30, 20, 17, 15, 12, 10, 6 m et **SAT** pour QO-100, plus 2 m, 70 cm… s'il y a des QSO), une colonne par **mode** : SSB, CW, RTTY, FT8, FT4, FT2 (et « Autres » s'il y a d'autres modes). Case C = **confirmé** (LoTW ou QSL papier), W = contacté (worked), - = pas encore. En dessous, le **récapitulatif** : pour chaque bande, le nombre de pays contactés / confirmés dans chaque mode et au total, puis la ligne Total (toutes bandes). La liste **Mode** limite le tableau à CW, phonie, numérique ou un mode précis (une colonne par bande) ; tri par préfixe, pays, continent ou nombre de bandes ; recherche d'un pays. Un **clic sur une case** revient au carnet, filtré sur ce TX call, ce pays, cette bande (et ce mode). Les entités WAE (Sicile, Shetland…) comptent pour leur pays DXCC (Italie, Écosse…). `↩ CARNET` (ou Échap, ou un nouveau clic sur 📊 STATISTIQUES DXCC) : retour au carnet.

Le **carnet en grand** (fenêtre à part) s'ouvre avec les mêmes filtres que le carnet d'où il est ouvert : indicatif du **Filtre log** et filtres de colonnes.

**Bandeau du haut** de la fenêtre du carnet en grand (comme les pages TRX) : le **TX call** puis **LOGBOOK** (carnet : indicatif du **Filtre log** ; **GLOBAL LOGBOOK** quand le filtre est sur « Tous »), ou **LOGBOOK STATISTIQUES** avec le TX call choisi dans les statistiques (« TOUS » pour tous les TX call) et le diplôme affiché ; le titre de l'onglet du navigateur suit. Les statistiques s'ouvrent sur le TX call en service et se mettent à jour après chaque QSO.

**Diplôme** (première liste des statistiques, depuis la 0.42.31) : le même tableau pour d'autres diplômes — **DXCC** (pays, par défaut), **WAZ** (40 zones CQ), **ITU** (90 zones UIT), **WAE** (pays d'Europe, entités WAE comprises : Sicile, Shetland, Corse…), **WAC** (6 continents), **WAS** (50 États US, d'après le champ État du QSO, rempli tout seul par QRZ.com pour les stations américaines), **WPX** (préfixes, règles du CQ WPX : ON4ABC → ON4, EA8/ON4ABC → EA8, K1ABC/4 → K4), **IOTA** (références IOTA des QSO) et **Locators** (carrés de 4 caractères). Les zones viennent du QSO (champs CQZ / ITUZ) ou, à défaut, du préfixe de l'indicatif (cty.dat). Les listes fermées (DXCC, WAZ, ITU, WAE, WAC, WAS) montrent aussi les lignes jamais contactées, en rouge ; WPX, IOTA et locators : seulement ce qui est contacté. Sous chaque bande, toujours les mêmes colonnes, dans l'ordre : **SSB** (toute la phonie : SSB, AM, FM…), **CW**, **FT8**, **FT4**, **FT2**, **RTTY** et **DATA** (en jaune) = **tous les modes numériques** réunis (FT8, FT4, FT2, RTTY, JTTY, PSK, SSTV…) ; le récapitulatif du bas a les mêmes colonnes, plus le Total. Un clic sur une case ouvre le carnet filtré sur cette zone, ce préfixe, cette île… Choix gardé dans ce navigateur.

<a id="l-fiche"></a>
### 14.1 Enregistrer un QSO

La fiche du QSO est **cachée par défaut** : le carnet prend toute la place, la recherche (indicatif, nom, opérateur) reste visible. Le bouton jaune `DÉTAILS QSO`, au début de la barre de recherche, l'affiche (nouveau QSO) ; un nouveau clic la cache. Un clic sur un QSO de la liste l'ouvre avec ce QSO ; elle se cache **2 secondes après l'enregistrement** (ou tout de suite avec Annuler).

La fiche en haut de l'onglet :

| Champ / bouton | Ce qu'il fait |
|---|---|
| **Indicatif** | L'indicatif du correspondant. La date et l'heure UTC se remplissent dès la première lettre tapée (début du QSO). Le **prénom et le nom**, le QTH et le locator sont cherchés sur QRZ.com (après une petite pause dans la frappe, cases vides seulement ; aussi à l'ouverture d'un QSO enregistré où ils manquent). Bouton `⇩ QRZ` (à côté du locator) : les reprend de QRZ.com en remplaçant ce qui est écrit. Le locator n'est donné par QRZ.com qu'avec un abonnement XML. |
| **Date UTC**, **Heure UTC** | Début du QSO, en heure UTC (pas l'heure belge). |
| `⟳ Maintenant` | Remet la date et l'heure à l'instant présent. |
| **Fréquence MHz**, **Mode** | Suivent tout seuls le VFO actif du TRX. Une valeur tapée à la main reste jusqu'au QSO suivant. |
| `⇩ TRX` | Reprend la fréquence et le mode du TRX (en DATA : le mode de l'onglet affiché, FT8, RTTY…), la puissance, et la ligne Correspondant (indicatif, nom, QTH, locator). |
| **RST env.** / **RST reçu** | Report envoyé et reçu (59, 599 ou dB selon le mode). |
| **Nom**, **QTH**, **Locator**, **Puiss. W**, **Remarque** | Informations du QSO ; la remarque est libre. |
| **TX call** | Indicatif sous lequel le QSO a été fait. Il suit celui de la ligne Correspondant ; avec la main, le changer ici change aussi l'indicatif d'émission. |
| ☐ **QO-100** | QSO par le satellite QO-100 : avec la FI du convertisseur (ex. 432,525 MHz), la case se coche toute seule et la fréquence de montée 2400,xxx MHz est enregistrée. |
| **IOTA**, **WWFF**, **POTA**, **BOTA**, **LLOTA**, **SOTA** (en jaune, au bout de la 2e ligne, à droite de Remarque) | Références du correspondant quand il est en activation (île, réserve naturelle, parc, bunker, lac, sommet…). Tapez le début de la référence (`ONFF-`, `BE-00`, `EU-`, `ON/ON-`…) ou un morceau du **nom** (« fagnes ») : une liste s'ouvre sous la case, choisissez avec la souris ou les flèches puis `Entrée`. Case vide et indicatif déjà tapé : la liste propose d'abord les références de son pays. Plusieurs références (ex. deux parcs POTA en même temps) : séparez-les par une virgule. Le locator de la référence remplit celui du QSO s'il est vide. Ces cases sont vidées après chaque QSO. |
| **DME**, **DCI**, **DAI**, **ARLHS** (même ligne, depuis la 0.42.91) | **IOTA à ARLHS toujours sur une seule ligne** (0.44.10) : les dix cases restent ensemble ; quand la fiche est étroite, elles se resserrent un peu au lieu d'envoyer ARLHS (ou d'autres) à la ligne suivante. Références des diplômes **DME** (Diplôme des Municipalités Espagnoles, URE), **DCI** (Diplôme des Châteaux Italiens, par ex. `DCI-TE-021`), **DAI** (Diplôme des Abbayes Italiennes) et **ARLHS** (phares, par ex. `BEL 001`, enregistré `BEL-001`). **Saisie libre** : ces programmes ne publient pas de liste téléchargeable (et celle de l'ARLHS demande l'autorisation de l'association), il n'y a donc pas de liste qui s'ouvre. Export ADIF : SIG / SIG_INFO (un programme par QSO : BOTA, puis LLOTA, DME, DCI, DAI, ARLHS) et APP_REMOTESTATION_DME, _DCI, _DAI, _ARLHS pour les garder tous ; repris à l'import d'un fichier ADIF. |
| `＋ Ma référence (activation)` (1re ligne, à droite de QO-100) | Affiche une ligne **Ma réf. (activation)** pour les références **de la station**, quand le club active lui-même un parc, une île… Elles **restent remplies** d'un QSO à l'autre (dans ce navigateur) jusqu'à ce que vous les effaciez. Le bouton cache ou remontre la ligne (retenu). |
| `Enregistrer le QSO` (ou `Entrée`) | Ajoute le QSO au carnet. Un doublon (même indicatif, bande et mode dans la demi-heure) est signalé avant l'enregistrement ; si la fiche déjà au carnet n'a pas le nom, le QTH, le locator ou le RST reçu, on propose de la **compléter** au lieu de créer un 2e QSO. |
| `Supprimer` / `Annuler` | Apparaissent quand vous modifiez un QSO existant : supprimer le QSO (après confirmation ; les carnets en ligne ne sont pas modifiés) ou abandonner la modification. |

**Sans quitter l'onglet RTTY, JTTY ou CW** (en RTTY, la ligne du QSO et `LOG ↵` enregistrent sans fiche ; la macro Log ouvre la fiche) : le bouton `Log QSO` (à côté de « Émettre » en JTTY et CW, et sur la ligne des onglets, à droite de Logbooks) ouvre une fiche déjà remplie : indicatif, prénom, QTH, locator et RST, fréquence (en RTTY : celle du signal) et mode, puissance, heure de début (quand le correspondant a été choisi) et de fin. Corrigez au besoin, puis `Enregistrer dans le carnet`. En FT8, cette fiche s'ouvre toute seule à la fin du QSO ; une macro qui contient `<LOG>` l'ouvre aussi.

| Champ de la fiche Log QSO | Contenu |
|---|---|
| **Indicatif**, **Nom**, **QTH**, **Locator** | Repris de la ligne Correspondant (et de QRZ.com). |
| **Date UTC**, **Début UTC**, **Fin UTC** | Début : quand le correspondant a été choisi ; fin : à l'ouverture de la fiche. Modifiables. |
| **Fréquence MHz**, **Mode** | Fréquence réelle du signal (RTTY : porteuse + décodeur marqué TX) et mode de l'onglet. |
| **RST envoyé**, **RST reçu**, **Puiss. W**, **Remarque** | Reports de la ligne Correspondant, puissance du TRX, texte libre. |
| `Enregistrer dans le carnet` / `Annuler` | Ajoute le QSO (contrôle des doublons comme dans l'onglet Logbooks) ou ferme sans rien noter. |

En **FT8 · FT4 · FT2**, à la fin de la séquence, une petite fenêtre « **QSO terminé** » résume le QSO (indicatif, locator, mode, fréquence, reports, heures) : `Enregistrer dans le carnet` l'enregistre, `Ne pas enregistrer` la ferme. La liste **Paramètres Logbook** de la barre FT8 (à droite d'« Activité ») choisit ce qui se passe : **MANUEL** (me demander avant d'enregistrer : cette fenêtre), ou **AUTOMATIQUE** (dès le RR73 reçu ou le 73 envoyé — ou le RR73 envoyé / 73 reçu quand c'est vous qui lanciez CQ —, comme « Log automatically » de WSJT-X : sans fenêtre). Même en automatique, la fiche sous les macros permet toujours d'enregistrer, corriger (Modifier le QSO) ou supprimer un QSO à la main ; le QSO va alors tout seul dans le carnet (nom et QTH du correspondant repris s'ils sont connus) et un message le confirme. Sans la séquence automatique, ou pour un QSO oublié : onglet **Logbooks**, tapez l'indicatif, `⇩ TRX` (fréquence et mode du TRX), les reports, puis enregistrez.

<a id="l-liste"></a>
### 14.2 La liste des QSO

- La liste montre les 300 derniers QSO. La case **Rechercher** trouve un indicatif, un nom ou un opérateur ; le nombre de QSO trouvés s'affiche à côté.
- **Supprimer plusieurs QSO à la fois** : **Ctrl+clic** sur chaque ligne (ou **Maj+clic** pour toute une plage depuis la ligne précédente) ; les lignes choisies passent en bleu et la barre du carnet montre « N QSO sélectionnés » avec `Tout sélectionner` (les QSO affichés), `🗑 Supprimer la sélection` (après confirmation) et `✕` (ou Échap) pour désélectionner. Seuls les QSO que vous avez le droit de supprimer partent (les vôtres avec la main ; tous pour un administrateur) ; les autres sont signalés. Avec la recherche, les filtres et le TX call, on sélectionne vite un lot (ex. tous les QSO d'un essai).
- **Compléter nom / QTH / locator avec QRZ.com** (0.44.55) : pour les QSO déjà au carnet sans nom, QTH ou locator (vieux QSO, import ADIF, FT8 d'avant la complétion automatique). **Synchronisation ▾ › 🔎 Compléter nom / QTH / locator (QRZ.com)…** : tous les QSO de la liste — TX call choisi, recherche et filtres de colonne, **tout le carnet**, pas seulement les lignes affichées ; ou, pour quelques QSO, **Ctrl+clic** sur les lignes puis `🔎 Compléter (QRZ.com)` dans la barre de sélection. **Cases vides seulement** : rien de ce qui est déjà rempli n'est remplacé. Une recherche QRZ.com par indicatif (pas par QSO), 3000 indicatifs au plus par passage (relancez pour la suite) ; l'avancement s'affiche, et le même menu devient `⏹ Arrêter` pendant le travail (ce qui est complété reste). Indicatif portable (**/P**, **DL/**…) : le nom seulement. Le QTH et le locator sont ceux de la fiche QRZ.com d'aujourd'hui (un OM peut avoir déménagé depuis). Il faut un compte QRZ.com dans **⚙ Configuration › QRZ › Recherche des correspondants** ; vos QSO avec la main, tous pour un administrateur.
- **Clic sur une ligne** : le QSO s'ouvre dans la fiche. Son auteur **avec la main** (ou un administrateur) peut le modifier ou le supprimer ; tous les autres (membres sans la main, écouteurs, autres opérateurs) le voient **en lecture seule** (« Fermer » le referme). Un QSO appartient à l'opérateur qui l'a **enregistré**, quel que soit l'indicatif d'émission (TX call) : voir « Qui peut modifier ou supprimer un QSO » ci-dessous.
- Colonnes : date, heure, indicatif, bande, fréquence, mode, reports, nom, QTH, **locator**, pays DXCC, préfixe, TX call, opérateur, références (IOTA, POTA…), états des envois (LoTW, eQSL, Club Log, QRZ).
- Colonnes de droite hors de l'écran : **ascenseur horizontal en bas de la liste** (la liste tient dans la hauteur de l'écran : ascenseur de droite pour descendre dans le carnet), ou `Maj` + molette de la souris sur la liste.
- **VFO A / B** de la ligne STEP (VFO réglé par la molette, les flèches et les bandes) : A sur fond vert foncé, B sur fond rose foncé, un seul à la fois.
- **Petit filtre dans l'écran de chaque VFO** (à gauche de la fréquence, quand l'écran est assez large) : [BW] et [SFT] du VFO, bande passante en orange autour de 1500 Hz (700 Hz en CW) décalée du SHIFT, bords en orange ; il suit les réglages BW et IF SHIFT de la colonne de gauche (Icom : largeur et TWIN PBT).
- **Ligne MODES** du dashboard : le mode choisi (sa page s'ouvre à part) reste marqué sur fond bleu azur, même après un rechargement.
- **Ordre des colonnes** : cliquer sur le titre d'une colonne et, bouton gauche enfoncé, la glisser à un autre endroit (un trait bleu montre où elle ira). Ordre gardé dans votre navigateur ; double-clic sur un titre : ordre d'origine.
- **Largeur des colonnes** : glisser le bord droit d'un titre de colonne (double-clic : largeur d'origine). Réglage gardé dans votre navigateur.
- **Filtres** : le **▾** à côté de chaque titre propose les valeurs de la colonne (dates, bandes, modes, pays, TX call, état des envois…) avec leur nombre de QSO. Un choix filtre le carnet (le ▾ devient ●) ; plusieurs colonnes se combinent ; `✕ Filtres` les retire tous.

| Colonne | Signification |
|---|---|
| Date, UTC | Date et heure UTC du début du QSO. |
| Indicatif | Le correspondant. |
| Bande, MHz, Mode | Bande, fréquence exacte et mode. |
| Env., Reçu | Reports envoyé et reçu. |
| TX #, RX # | Contest : échange envoyé et reçu (n° de série, zone, lettres… selon le règlement), à droite de chaque report, en jaune. |
| Nom, QTH | Prénom et nom, et ville du correspondant. Un nouveau QSO enregistré sans nom, QTH ou locator (contest SSB ou CW, FT8 automatique…) est complété tout seul avec sa fiche QRZ.com (cases vides seulement, si le compte QRZ.com est réglé). |
| DXCC, Préfixe | Pays du correspondant (d'après son indicatif) et son préfixe principal (ON pour la Belgique, LA pour la Norvège, K pour les USA…). |
| TX call | L'indicatif sous lequel le QSO a été fait (celui du club ou celui de l'opérateur). |
| OP | L'opérateur : indicatif personnel du membre qui a fait le QSO, même sous l'indicatif du club (au survol : le compte qui l'a enregistré s'il est différent). |
| Contest | Le contest pendant lequel le QSO a été fait (identifiant Cabrillo, par exemple CQ-WW-SSB), rempli par les pages TRX SSB, TRX CW et le contest RTTY ; au survol : échange envoyé et reçu. Le ▾ du titre filtre les QSO d'un contest. |
| LoTW, eQSL, CL, QRZ | État de l'envoi vers chaque service (0.43.79) : **·** pas envoyé (l'envoi automatique de ce service n'était pas en service pour ce TX call quand le QSO a été enregistré : Synchronisation ▾ pour l'envoyer) ; **⏳** en attente (file d'envoi, Agent LoTW pas connecté, Club Log qui bloque l'adresse du serveur) ; **✓** reçu par le service ; ⚠ en orange : envoi refusé ou pas parti (identifiants refusés, envois arrêtés après un refus d'accès, service injoignable…) ; ★ en jaune : confirmé sur LoTW (colonne eQSL : eQSL reçue, 0.43.83) ; ✗ en rouge (0.43.84) : le correspondant **n'utilise pas ce service**, pas de confirmation à attendre : LoTW = absent de la liste des utilisateurs LoTW de l'ARRL ou pas d'envoi depuis plus d'un an ; eQSL = pas membre AG (« Authenticity Guaranteed ») d'eQSL (il peut avoir un compte sans AG) ; CL (0.43.86) = pas d'envoi de son log à Club Log depuis un an. Colonne CL : ★ = correspondance Club Log (le correspondant a le même QSO dans son log). **Fiche DÉTAILS QSO** (0.43.86) : le même état en petit tableau LOTW \| EQSL \| CL \| QRZ, en haut à droite de la fiche, sur son fond jaune (0.43.88), détail au survol. Listes publiques téléchargées par le serveur chaque jour. Le survol donne l'heure et la raison. eQSL, Club Log et QRZ prennent le QSO dans **votre** carnet que le correspondant y ait un compte ou non : un indicatif absent de QRZ ou d'eQSL ne donne pas de ✗. **Nouvel essai automatique** toutes les 10 minutes (eQSL, Club Log, QRZ, QSO des 3 derniers jours) : envoi perdu pendant un redémarrage du serveur, service injoignable ou en panne (5 essais au plus), QSO pas encore présentés si l'envoi automatique vient d'être mis en service. LoTW : renvoi dès le retour de l'Agent LoTW. |

Un QSO appartient à l'opérateur qui l'a **enregistré**, quel que soit l'indicatif d'émission (TX call). Deux membres qui trafiquent sous ON5VL ne peuvent donc pas effacer le travail l'un de l'autre. Le serveur fait lui-même ce contrôle : un membre ne peut pas le contourner depuis son navigateur, et chaque modification ou suppression est inscrite au journal du serveur avec l'indicatif de son auteur.

| Qui | QSO qu'il a enregistrés lui-même (sous son indicatif, ON5VL ou OR0L) | QSO enregistrés par un autre opérateur |
|---|---|---|
| **Membre** (ex. ON1ZZZ) | modifier / supprimer, **seulement quand il a la main** | consultation seulement |
| **Écouteur** (ONL…) | consultation seulement | consultation seulement |
| **Administrateur** (⚙ → Membres, colonne administrateur) | tout | tout (corrections, nettoyage) |

Exemple pour ON1ZZZ : un QSO qu'il a fait sous ON1ZZZ ou sous ON5VL / OR0L, il peut le corriger ou le supprimer quand il a la main ; un QSO fait par ON4LUC sous ON5VL, ou par n'importe quel autre membre, il ne peut que le consulter. En **réseau** (14.6), la règle est appliquée par le serveur où l'on fait la correction ; la correction ou la suppression passe ensuite à toutes les stations.

<a id="l-export"></a>
### 14.3 Exporter

| Menu Import/Export ▾ | Ce qu'il fait |
|---|---|
| 📥 Importer .ADI… (partie IMPORT) | Votre log ADIF (Swisslog…) dans le carnet, tout ou par années, doublons ignorés, rien n'est renvoyé aux logs en ligne (voir « 📥 Importer .ADI » ci-dessus). |
| **Mes QSO (.adi)** | Télécharge tout de suite les QSO faits sous **votre** indicatif (TX call), à importer dans votre propre logiciel de carnet. |
| **Vue affichée (.adi)** | Télécharge exactement les QSO de la liste : l'indicatif choisi dans l'encadré jaune `FILTRE LOG` de la barre (un filtre actif rend l'encadré plein jaune, l'indicatif en jaune sur fond sombre) (à droite de la recherche ; « TX call » avant la 0.43.19 — ce n'est pas l'indicatif d'émission), le texte de la recherche et les filtres de colonne (▾ sous les titres). C'est tout le carnet qui est filtré, pas seulement les 300 lignes affichées. Exemple : FILTRE LOG = OR0L, colonne Contest = UBA-DX, puis Vue affichée. Un membre ne reçoit que ses propres QSO parmi eux. |
| **Vue affichée (Cabrillo)…** | La même sélection en Cabrillo 3 : choisissez d'abord un TX call (un seul indicatif par fichier), puis tapez l'identifiant du concours. |
| **ADIF (.adi)…** | Fenêtre de choix : TX call et plage de dates, puis téléchargement d'un fichier ADIF 3. Un membre exporte ses QSO (sous son indicatif, ou ceux qu'il a faits lui-même sous ON5VL / OR0L : « mes QSO sous cet indicatif ») ; les administrateurs exportent tous les TX call. |
| **Cabrillo (.log)…** | Même choix, plus le nom du concours : fichier Cabrillo 3 à envoyer aux organisateurs d'un concours. |

<a id="l-sync"></a>
### 14.4 Synchronisation (LoTW, eQSL, Club Log, QRZ)

Menu **Synchronisation ▾** : il envoie les QSO du carnet vers les sites de confirmation. Une fenêtre par service, comme dans Swisslog. Les **administrateurs** gèrent tous les indicatifs (club et membres). **Chaque QSO part vers le compte de son TX call**. ⚙ Configuration contient les réglages **communs** à ON5VL et OR0L (jamais utilisés pour un indicatif personnel) ; si un indicatif du club a son propre compte (eQSL, QRZ.com, Club Log…), choisissez-le dans la fenêtre du service : ses identifiants et son envoi automatique (cadre jaune, « Enregistrer pour cet indicatif », depuis la 0.42.62) remplacent les réglages communs pour lui seul. Chaque **membre** qui émet sous son propre indicatif s'en sert pour **ses** QSO (voir « Vos propres logs en ligne » ci-dessous).

> [!WARNING]
> 🔒 **Vous seul connaissez vos identifiants.** Jetons et clés API (Club Log, QRZ.com), mots de passe (eQSL, site LoTW) : une fois enregistrés, Remote Station les garde sur le serveur et **ne les réaffiche jamais**, ni à vous ni à personne (la fenêtre n'indique que « enregistré »). **S'ils sont perdus, Remote Station ne peut pas les récupérer** : notez-les en lieu sûr (gestionnaire de mots de passe). En cas de perte, il faut en refaire chez le service : Club Log → nouveau jeton (Settings → API → Tokens, puis supprimer l'ancien) ; QRZ.com → la clé API se relit dans Logbook → Settings ; eQSL → nouveau mot de passe sur eQSL.cc ; LoTW → mot de passe du site à refaire sur lotw.arrl.org. Le **certificat LoTW** et son mot de passe ne sont jamais dans Remote Station : ils restent dans TQSL sur votre PC ; gardez la sauvegarde de TQSL (fichier .tbk) — certificat perdu sans sauvegarde = nouveau certificat à demander à l'ARRL. Ne montrez jamais ces valeurs (ni en capture d'écran).

**Chaque QSO part vers le compte de son TX call** : réglez chaque service **une fois par indicatif**, dans la fenêtre du service → **Indicatif (TX call)** → cadre jaune → `Enregistrer pour cet indicatif`. ⚙ Configuration ne contient que les réglages communs à ON5VL et OR0L : jamais les identifiants d'un indicatif personnel.

**Même ordre pour les quatre services** :

1. Créer ou retrouver les identifiants sur le site du service.
2. Les mettre dans le cadre jaune de l'indicatif, puis `Enregistrer pour cet indicatif`.
3. Lire en bas de la fenêtre le nombre de QSO à envoyer et leurs dates ; pour n'envoyer que les récents, remplir **Plage de dates**.
4. Cliquer le bouton bleu `Synchronisation …` et suivre l'onglet **Traitement** jusqu'à « Terminé ».
5. Vérifier sur le site du service qu'un QSO récent y est.
6. Seulement alors : cocher **Envoyer automatiquement chaque nouveau QSO**, puis enregistrer.

| Service | Identifiants (cadre jaune) | Premier envoi réussi |
|---|---|---|
| **LoTW** | Agent LoTW appairé (PC avec TQSL et le certificat ; installateur : **seulement** « Agent LoTW », jamais « Serveur ») ; **Lieu de station TQSL** (nom exact ; son locator est celui envoyé) ; identifiant et mot de passe du **site** lotw.arrl.org (confirmations) ; mot de passe du certificat : vide | Exporter, Signer, Téléchargement en vert ; « TQSL 0 : signé et envoyé » ou « TQSL 8 : déjà sur LoTW (doublons) » ; vérifier sur lotw.arrl.org (Most Recent QSOs) |
| **Club Log** | **Jeton cl_…** (clublog.org → Settings → API → Tokens → Create token, **sans** Test mode, copié tout de suite) ; E-mail et Mot de passe effacés (✕) | « ✓ n QSO : QSO enregistré dans Club Log » ; le nombre de QSO monte dans Settings → Callsigns |
| **QRZ** | Clé API du carnet QRZ de l'indicatif (QRZ.com → Logbook → Settings) ; temporisation 1 s | « ✓ » ou « doublon » pour chaque QSO ; QSO visibles dans le carnet QRZ |
| **eQSL** | Indicatif et mot de passe eQSL.cc ; QTH nickname **vide** si un seul QTH (sinon le surnom exact du compte) ; temporisation 1 s | « ✓ ajouté » ou « déjà reçu (doublon) » ; QSO dans l'Outbox d'eQSL.cc |

**Confirmations LoTW** : la première lecture reprend tout l'historique de l'indicatif (65 000 QSL : une vingtaine de minutes ou plus) ; laissez-la finir. Elle n'ajoute aucun QSO : elle met la ★ sur ceux déjà au carnet. Ensuite, lecture automatique toutes les heures, rapide.

**En cas de problème** (rien n'est perdu : un QSO non parti reste « à envoyer ») :

| Message | Que faire |
|---|---|
| « envois arrêtés après un refus d'accès » | Corriger les identifiants du cadre jaune, puis `Enregistrer pour cet indicatif`. |
| Plus de QSO à envoyer que prévu | Lire le détail sous le nombre (dates, jamais envoyés, en échec), puis mettre une **Plage de dates**. |
| LoTW : « Aucun Agent LoTW connecté » | Allumer le PC où TQSL est installé, sinon refaire « Appairer un PC… ». |
| LoTW : « TQSL 8 : QSO écartés… lieu de station » | Dans TQSL, vérifier le locator du lieu de station et son nom exact dans le cadre jaune. |
| LoTW : « LoTW indisponible (HTTP 503) » | Rien : site LoTW surchargé ; la lecture horaire réessaie. Ne pas cliquer CONFIRMATIONS en boucle. |
| Club Log : « jeton Club Log refusé (401 / 403) » | Créer un nouveau jeton (sans Test mode), le coller, enregistrer. |
| Club Log : « trop de requêtes (429) » | Attendre l'heure indiquée, puis relancer. |
| eQSL : « No match on APP_EQSL_QTH_NICKNAME » | Vider le QTH nickname, ou mettre le surnom exact du compte eQSL. |
| QRZ : clé API refusée | Recopier la clé depuis QRZ.com → Logbook → Settings, puis enregistrer. |

**Synchronisation Listes…** (administrateurs, même menu) : état et mise à jour des listes de références IOTA, WWFF, POTA, BOTA, LLOTA et SOTA téléchargées par le serveur (bouton « Mettre à jour maintenant »).

**Confirmations LoTW lues toutes seules** (depuis la 0.42.54) : 3 minutes après le démarrage du serveur puis **toutes les heures**, les confirmations LoTW sont lues pour chaque indicatif dont l'identifiant et le mot de passe du **site** lotw.arrl.org sont réglés (indicatifs du club et comptes personnels). Les QSO confirmés passent en **C** dans les statistiques (📊), dans le tableau DXCC de la page FT et dans l'alerte « pas encore confirmé », sans rien cliquer. La dernière ligne sous la liste du carnet montre la dernière lecture. Le bouton « Importer les confirmations » reste disponible pour une lecture immédiate.

**En bref : ce qu'il faut pour chaque service** (indicatifs du club : ⚙ Configuration, par un administrateur ; indicatif personnel : cadre jaune de la fenêtre du service, par le membre lui-même) :

| Service | À préparer une fois | Envoi | Vitesse |
|---|---|---|---|
| **LoTW** | TQSL, le certificat et un lieu de station sur **votre PC** ; l'**Agent LoTW** installé et appairé sur ce PC (une fois) ; pour les confirmations : identifiant et mot de passe du **site** lotw.arrl.org | `Synchronisation LoTW` : signé par TQSL de votre PC et envoyé ; sans agent : export .adi, TQSL à la main, `Marquer comme envoyés` | un seul fichier (rapide) |
| **Synchronisation eQSL** | indicatif (identifiant eQSL), mot de passe ; QTH Nickname seulement si le compte a plusieurs QTH (le nom exact) | `Synchronisation eQSL` | un QSO par envoi : temporisation 1 s conseillée |
| **Synchronisation ClubLog** | **un jeton Club Log** (commence par **cl_** ; Club Log → Settings → **API** → Tokens → Create token), l'indicatif enregistré dans ce compte. Ancienne méthode : e-mail, mot de passe d'application et clé API du logiciel (demandée à support@clublog.org) | `Synchronisation ClubLog` | lots de 100 QSO (rapide) |
| **Synchronisation QRZ** | la clé API du carnet QRZ de l'indicatif (QRZ → Logbook → Settings ; abonnement XML ou supérieur) | `Synchronisation QRZ` | un QSO par envoi : temporisation 1 s conseillée |

Ordre conseillé la première fois : 1) les identifiants (et l'Agent LoTW) ; 2) `Enregistrer pour cet indicatif` ; 3) un envoi à la main pour vérifier (onglet Traitement) ; 4) seulement ensuite, la case **Envoyer automatiquement chaque nouveau QSO**. Un refus d'accès arrête les envois de cet indicatif : corrigez les identifiants avant de réessayer (Club Log bloque même l'adresse du serveur pendant une heure après plusieurs refus). Les QSO jamais partis restent « à envoyer » : rien n'est perdu. Chaque fenêtre a un onglet **HELP** avec le détail de son service.

1. Choisissez le service : **Synchronisation LoTW…**, **Synchronisation eQSL…**, **Synchronisation ClubLog…** ou **Synchronisation QRZ…**.
2. Onglet **Détails** : choisissez l'**indicatif (TX call)** dont les QSO partent (le TX call en cours est proposé).
3. Juste en dessous, le cadre jaune **« Identifiants <service> de <indicatif> »** montre les identifiants qui seront utilisés : identifiant, mot de passe, clé… Une note dit s'ils sont propres à cet indicatif, s'ils viennent de la configuration du club, ou ce qui manque. Complétez-les si besoin, puis `Enregistrer pour cet indicatif`. Les mots de passe restent sur le serveur et ne sont jamais affichés : un champ laissé vide garde la valeur enregistrée, `✕` l'efface, `👁` montre ce que vous tapez.
4. Facultatif : **plage de dates**, **Renvoyer aussi les QSO déjà envoyés**, **Temporisation** (eQSL et QRZ.com seulement : pause entre deux QSO, 1 s conseillée ; voir « La temporisation » ci-dessous). Club Log : « Effacer le log ClubLog existant » remplace tout le log en ligne (à n'utiliser que si ce carnet est complet). Le nombre de QSO à envoyer s'affiche en bas, avec leurs dates (du … au …) et le détail : jamais envoyés, déjà envoyés (si « Renvoyer aussi » est coché) et en échec avec le motif (depuis la 0.42.92). Pour ne pas tout envoyer, choisissez une **plage de dates**.
5. Le bouton d’envoi en bas à droite (`Synchronisation LoTW`, `Synchronisation eQSL`, `Synchronisation ClubLog` ou `Synchronisation QRZ`) : l'envoi commence ; l'onglet **Traitement** montre la progression et le compte rendu, QSO par QSO. `Arrêt` l'interrompt ; `Fermer` ferme la fenêtre : l'envoi continue sur le serveur et sa progression reste affichée sous la liste du carnet.

**La temporisation** est une pause, en secondes, entre deux QSO quand un service n'accepte qu'**un QSO par envoi** : elle évite que le site prenne Remote Station pour un robot et le bloque. Elle ne sert qu'à eQSL et QRZ.com :

| Service | Comment les QSO partent | Temporisation |
|---|---|---|
| **LoTW** | un seul fichier, signé par TQSL (Agent LoTW ou TQSL du serveur) | aucune (pas de case) |
| **Club Log** | lots de 100 QSO (jeton) ou un seul fichier (ancienne méthode) ; un QSO à la fois seulement en envoi automatique, au moment où il est enregistré | aucune (pas de case) |
| **eQSL** | un QSO par envoi | **1 s conseillée** (5 s par défaut) ; 0 possible mais déconseillé |
| **QRZ.com** | un QSO par envoi | **1 s conseillée** (5 s par défaut) ; 0 possible mais déconseillé |

Où la régler : la case **Temporisation** de la fenêtre du service vaut pour **cet envoi seulement** ; ⚙ Configuration → onglet eQSL ou QRZ la **garde** pour les envois suivants. Durée d'un envoi ≈ nombre de QSO × (temporisation + 1 à 2 s de réponse du site) : 100 QSO vers eQSL font environ 5 minutes avec 1 s, 10 minutes avec 5 s. Pour des centaines de QSO (contest), l'export ADIF envoyé sur le site du service va plus vite. L'envoi automatique d'un nouveau QSO part tout de suite, sans temporisation ; plusieurs QSO enregistrés coup sur coup partent l'un après l'autre.

- **Indicatifs du club et indicatifs personnels** : les identifiants de la configuration générale (14.5) ne servent qu'aux indicatifs du club (ON5VL, OR0L). Un indicatif personnel (ON6DP…) a besoin de **ses propres identifiants**, sinon ses QSO sont marqués « non configuré ». Un envoi qui mélange plusieurs TX call est fait groupe par groupe, chacun avec ses identifiants.
- **Vos propres logs en ligne (membres)** : dans la fenêtre, l'indicatif est le vôtre et ne peut pas être changé. Entrez **vos** identifiants (eQSL, Club Log, clé API QRZ, identifiant du site LoTW), puis `Enregistrer pour cet indicatif` : ils restent sur le serveur, ne sont jamais affichés, et personne d'autre ne peut s'en servir. Cochez **Envoyer automatiquement chaque nouveau QSO** pour que chaque QSO fait sous votre indicatif parte tout seul vers ce service (la case n'existe pas pour ON5VL / OR0L : l'envoi automatique du club se règle dans ⚙ Configuration ; un administrateur choisit son propre indicatif dans la liste pour la voir). Vos QSO ne partent jamais vers les comptes du club, et ceux du club jamais vers les vôtres. LoTW : installez l'**Agent LoTW** sur le PC où se trouvent **votre** TQSL et **votre** certificat (voir LoTW ci-dessous) ; `Synchronisation LoTW` signe et envoie alors vos QSO. Sans agent : `Exporter pour TQSL` (vos QSO), signez avec votre TQSL, puis `Marquer comme envoyés`. `Confirmations` lit vos confirmations avec l'identifiant de votre compte LoTW.
- Un mot de passe refusé n'arrête que l'indicatif concerné (ceux du club et des autres membres continuent) ; corrigez-le puis enregistrez-le.
- **Synchronisation LoTW** : exporter, signer avec TQSL, envoyer, lire les confirmations, statut. `Confirmations` lit seulement les confirmations reçues (★ dans la liste). Le serveur sur le VPS n'a pas TQSL : la signature se fait sur le PC où TQSL et le certificat sont installés, par l'**Agent LoTW** (cadre « Agent LoTW » de la fenêtre) ou, sans agent, avec `Exporter pour TQSL (.adi)`, TQSL à la main, puis `Marquer comme envoyés`.
- **En réseau** (14.6) : faites les synchronisations depuis **remote.op0p.be**, qui a les QSO partagés de toutes les stations ; c'est aussi à lui que l'Agent LoTW se relie. L'envoi automatique d'un nouveau QSO ne part que du serveur où il a été enregistré.

- 🔒 **Vous seul connaissez vos identifiants LoTW.** Le mot de passe du site est gardé par le serveur sans jamais être réaffiché : **perdu, Remote Station ne peut pas le récupérer** (à refaire sur lotw.arrl.org). Le **certificat** et son mot de passe ne quittent jamais votre PC : gardez la sauvegarde de TQSL (.tbk) ; certificat perdu sans sauvegarde = nouveau certificat à demander à l'ARRL.
- **Ce qu'il faut** : un compte LoTW pour l'indicatif, son **certificat** (fichier .p12) installé dans **TQSL** sur votre PC, et un **lieu de station** (Station Location : indicatif, locator, zones) créé dans TQSL. Le certificat et son mot de passe **ne vont jamais sur le serveur** : la signature se fait toujours chez vous.
- **Guide en 4 voyants** (0.43.81) : en haut de la fenêtre **Synchronisation LoTW**, choisissez l'indicatif : le cadre bleu **« LoTW pour … : ce qu'il faut »** montre ce qui est prêt (✓ vert), ce qui manque (✗ rouge, avec quoi faire) ou pas encore vérifiable (? gris, tant qu'aucun Agent n'est connecté) :
   1. **TQSL et le certificat** de l'indicatif sur votre PC (TQSL : lotw.arrl.org ; certificat .p12 : TQSL → Fichier → Charger un fichier de certificat) ;
   2. **un lieu de station** pour cet indicatif dans TQSL (Lieux de station → Ajouter : indicatif, DXCC, locator) ; l'Agent le voit dans les 30 secondes ;
   3. **l'Agent LoTW connecté** (installateur Windows, seulement « Agent LoTW », et le code d'« Appairer un PC… ») ;
   4. **l'identifiant et le mot de passe du site LoTW** (cadre Identifiants) : confirmations ★ lues toutes les heures.
- **QSO envoyés par un autre moyen** (0.43.81) : envoyés à LoTW par TQSL à la main, par **QRZ.com** (certificat déposé chez QRZ, « Export and send to LoTW ») ou par le logiciel de votre PC (Swisslog…), ils sont vus par le serveur à sa lecture horaire (avec l'identifiant du site LoTW) : colonne LoTW **✓** « dans LoTW : envoyé par un autre moyen » (60 derniers jours), puis **★** à la confirmation. Le carnet montre donc l'état réel, quel que soit le chemin. Pour les indicatifs du **club** (ON5VL, OR0L), les membres n'ont rien à faire : l'Agent d'un administrateur les signe.
- **Agent LoTW (conseillé)** : un petit programme sur le PC où TQSL et votre certificat sont déjà installés (pas forcément celui de la station). Il ouvre lui-même une liaison chiffrée vers le serveur : rien à ouvrir dans le routeur, il fonctionne aussi derrière un CGNAT (Starlink, 4G…). `Synchronisation LoTW` envoie alors les QSO à ce PC, TQSL les signe et les envoie à LoTW, et le carnet les note « envoyés » tout seul : plus d'export à la main.
   1. Synchronisation ▾ → **Synchronisation LoTW…** → cadre **Agent LoTW** → `Appairer un PC…` : un **code** s'affiche (valable 15 minutes, une seule fois).
   2. **Windows** : lancez l'installateur RemoteStation-Setup (lien sous le code), cochez seulement **« Agent LoTW (TQSL de ce PC) »** (**pas** « Serveur (service Windows) » : le serveur est le VPS ; s'il a été coché par erreur, l'installateur demande de créer un premier compte et affiche un jeton de station : répondez Non, ignorez ce jeton, puis retirez ce serveur local dans une invite de commandes en administrateur : `"C:\Program Files\RemoteStation\service\RemoteStation.exe" stop` puis `… uninstall` ; dans PowerShell, précédez la ligne de `&` : `& "C:\Program Files\RemoteStation\service\RemoteStation.exe" stop`), donnez l'adresse du serveur (https://remote.op0p.be) et le code. L'agent devient un service Windows (démarre avec le PC, redémarre seul). Le numéro de l'installateur (par exemple 0.42.42) peut être plus ancien que celui du serveur : c'est normal, l'installateur n'est refait que lorsque ce qui s'installe sur le PC change ; une fois relié, l'agent se met à jour tout seul depuis le serveur. Le cadre peut afficher brièvement « mise à jour de l’agent en cours » : l’agent télécharge sa nouvelle version et redémarre seul. Windows peut afficher « Windows a protégé votre ordinateur » : **Informations complémentaires → Exécuter quand même**. Plus tard : menu Démarrer → Remote Station → **Appairer l'Agent LoTW** / **État de l'Agent LoTW**. **Linux** (Debian, Ubuntu, Raspberry Pi) : copiez la commande affichée sous le code (`curl … | sudo bash …`) dans un terminal ; l'agent devient un service systemd sous votre compte. **Autre système** (macOS…) : Node.js 22 ou plus, le fichier agent-lotw.js (lien sous le code), puis les deux commandes affichées.
   3. Le cadre affiche alors **● nom du PC — connecté** et les lieux de station TQSL trouvés sur ce PC. Le bon lieu est pris tout seul s'il n'y en a qu'un pour l'indicatif ; s'il y en a plusieurs, inscrivez son nom exact dans « Lieu de station TQSL » du cadre jaune.
- **Logbook de votre PC (Swisslog, Log4OM, HRD…) par l'Agent LoTW** (depuis la 0.42.95) : sous le PC dans le cadre Agent LoTW, **Logbook de ce PC** : cochez « recevoir chaque nouveau QSO », le **port UDP** réglé dans votre logbook (Swisslog : interface WSJT-X / JTDX, par exemple 2337) et le format (WSJT-X « Logged ADIF » pour Swisslog), puis `Enregistrer`. Chaque QSO que **vous** faites (opérateur = vous) sous votre indicatif est alors transmis par l'agent à 127.0.0.1 de ce PC, même derrière un CGNAT (Starlink, 4G) ; « aussi mes QSO sous les indicatifs du club » ajoute ceux faits sous ON5VL / OR0L. PC éteint : les QSO attendent (200 au plus) et partent à sa reconnexion. L'agent n'envoie qu'à ce PC lui-même, jamais ailleurs.
- **Pas à pas (indicatif du club, par exemple OR0L)** :
   1. Synchronisation ▾ → **Synchronisation LoTW…** → choisissez **OR0L** ; cadre jaune : **Lieu de station TQSL** (nom exact dans TQSL, par exemple OR0L_HomeQTH), **Identifiant du site LoTW** et **Mot de passe du site LoTW** (ceux de lotw.arrl.org, pour les confirmations) ; laissez **Mot de passe du certificat** vide (avec l'agent, il reste sur votre PC) ; `Enregistrer pour cet indicatif`.
   2. Appairez le PC où se trouvent TQSL et le certificat de OR0L (Agent LoTW ci-dessus) ; le cadre Agent LoTW affiche **● nom du PC — connecté** et le lieu de station.
   3. `Synchronisation LoTW` : onglet Traitement, étapes Exporter → Signer (TQSL) → Téléchargement vers LoTW → confirmations.
   4. Tout est vert : cochez **Envoyer automatiquement chaque nouveau QSO** et enregistrez de nouveau. Même chose pour ON5VL (le même agent signe tous les indicatifs dont le certificat est dans ce TQSL).
- **Sans Agent LoTW** (procédure manuelle, serveur sur le VPS) :
   1. Synchronisation ▾ → **Synchronisation LoTW…**, choisissez le **TX call** (ex. OR0L), éventuellement des dates.
   2. `Exporter pour TQSL (.adi)` : le fichier ne contient que les QSO **pas encore envoyés** à LoTW pour cet indicatif (cochez « Renvoyer aussi les QSO déjà envoyés » pour tout reprendre).
   3. Sur votre PC, **TQSL** → « Sign a log and upload it automatically to LoTW » → le fichier .adi → le lieu de station de cet indicatif : TQSL signe avec le certificat et envoie à LoTW.
   4. De retour dans la fenêtre : `Marquer comme envoyés` (ces QSO ne repartiront plus au prochain export ; colonne LoTW du carnet à jour).
- **Serveur Windows du club avec TQSL installé** (et le certificat sur ce PC) : réglez dans ⚙ Configuration → LoTW le programme TQSL, son dossier et le lieu de station ; `Synchronisation LoTW` signe et envoie alors directement.
- **Confirmations** : `Confirmations` lit les QSO confirmés sur LoTW (★ dans le carnet, « C » vert dans les statistiques DXCC). Il faut seulement l'**identifiant et le mot de passe du site LoTW** (pas le certificat) : ⚙ Configuration → LoTW pour les indicatifs du club, cadre jaune de cette fenêtre pour un indicatif personnel.
- **Réseau** : l'Agent LoTW se relie à **remote.op0p.be** (le maître a tous les QSO partagés de toutes les stations). Si le maître est arrêté, les QSO attendent son retour. Les QSO faits sous l'indicatif personnel d'un membre (non partagés) s'envoient depuis sa propre station, avec son propre agent.
- LoTW ignore un QSO déjà reçu : renvoyer un fichier ne crée pas de doublon.
- **Temporisation** : aucune pour LoTW (pas de case) : tous les QSO partent en **un seul fichier** signé par TQSL, par lots de 100 avec l'Agent LoTW. Un envoi de 500 QSO prend environ une minute.

- 🔒 **Mot de passe : vous seul le connaissez.** Remote Station ne le réaffiche jamais et **ne peut pas le récupérer** ; perdu, changez-le sur eQSL.cc et enregistrez le nouveau ici.
- **Ce qu'il faut** : un compte eQSL.cc pour l'indicatif. Identifiants : l'**indicatif** (identifiant eQSL) et le **mot de passe** du compte ; **QTH Nickname** seulement si le compte a plusieurs QTH : le surnom **exact** d'un QTH du compte eQSL (eQSL.cc → My Profile → QTH Nicknames), pas le lieu de station TQSL ; sinon laissez-le vide. Un surnom inconnu donne « No match on APP_EQSL_QTH_NICKNAME » et arrête l'envoi. Indicatifs du club : ⚙ Configuration → eQSL ; indicatif personnel : cadre jaune de cette fenêtre (`Enregistrer pour cet indicatif`).
- **Envoyer** : choisissez le TX call, éventuellement des dates, puis `Synchronisation eQSL` : le serveur envoie les QSO pas encore envoyés, un par un (onglet Traitement : compte rendu QSO par QSO). **Temporisation** : pause entre deux QSO pour ne pas être bloqué par le site (5 s par défaut) ; **1 seconde** suffit et va 3 à 4 fois plus vite (case de cette fenêtre pour un envoi, ⚙ Configuration → eQSL pour la garder). eQSL n'accepte qu'un QSO par envoi et répond lui-même en 1 à 2 secondes.
- **Gros lot** (contest, centaines de QSO) : plus rapide par fichier : Import/Export ▾ → ADIF, puis envoi du fichier sur eQSL.cc (Upload ADIF file). Un prochain `Synchronisation eQSL` de ces QSO est sans risque : eQSL répond « doublon » et ils sont notés envoyés.
- **eQSL reçues** (0.43.83) : bouton `eQSL reçues` de cette fenêtre, et tout seul **toutes les heures** pour chaque indicatif qui a ses identifiants eQSL : le serveur lit la boîte de réception eQSL.cc (Inbox) et met une **★** dans la colonne eQSL du carnet pour chaque QSO confirmé (même indicatif, bande, mode, à 30 min près). La première lecture prend toute la boîte ; les suivantes seulement les nouvelles. Elles se consultent toujours aussi sur eQSL.cc.
- **Envoi automatique** de chaque nouveau QSO : ⚙ Configuration → eQSL (club) ou case de cette fenêtre (indicatif personnel). À couper pendant un contest si on ne veut pas d'envois en direct.

- 🔒 **Jeton : vous seul le connaissez.** Club Log ne le montre qu'une fois, et Remote Station ne le réaffiche jamais : **perdu, il ne peut pas être récupéré**. Créez-en simplement un nouveau (Settings → API → Tokens), supprimez l'ancien et enregistrez le nouveau ici.
- **Jeton Club Log** (depuis la 0.42.81, conseillé) : sur clublog.org, Settings → **API** → Tokens → **Create token** (sans « Test mode »). Collez la suite de lettres et de chiffres, qui commence par **cl_**, dans la case **Jeton Club Log** (cadre jaune de l’indicatif, ou ⚙ Configuration → CLUBLOG), videz les cases E-mail et Mot de passe (✕, inutiles avec un jeton), puis `Enregistrer pour cet indicatif`. L'e-mail, le mot de passe et la clé API du helpdesk ne servent alors plus. Le jeton ouvre **tout le compte** qui l'a créé : il vaut pour chaque indicatif de ce compte (Settings → Callsigns) et n'est jamais prêté aux indicatifs des membres. Ne le montrez à personne (ni en capture d'écran) ; s'il a été vu, supprimez-le sur Club Log et créez-en un autre. `Tester` (⚙ Configuration) vérifie chaque jeton sans rien envoyer. Envois : **100 QSO par requête**, chaque QSO avec son résultat (enregistré, doublon, ou refusé avec la raison donnée par Club Log) ; « Effacer le log existant » envoie un fichier ADIF complet que Club Log importe en quelques minutes. Un jeton refusé (401 / 403) ou trop de requêtes (429) arrête les envois de cet indicatif jusqu'au prochain enregistrement.
- **Ancienne méthode** : un compte Club Log où l'indicatif est enregistré. Identifiants : l'**e-mail** du compte, un **mot de passe d'application** (Club Log → Settings → App Passwords, conseillé plutôt que le mot de passe du compte) et la **clé API** de l'application Remote Station (demandée une fois au helpdesk de Club Log). Indicatifs du club : ⚙ Configuration → CLUBLOG ; indicatif personnel : cadre jaune de cette fenêtre.
- **Envoyer** : TX call, dates éventuelles, puis `Synchronisation ClubLog` ; progression dans l'onglet Traitement.
- **Correspondances** (0.43.86) : bouton `Correspondances` de cette fenêtre, et tout seul **toutes les heures** pour chaque indicatif qui a ses identifiants Club Log (jeton cl_…, ou l'ancienne méthode) : le serveur lit les QSO que Club Log a retrouvés dans le log du correspondant (même QSO, à 15 min près) et met une **★** jaune dans la colonne **CL** du carnet. Une correspondance Club Log ne compte pas pour le DXCC (seules LoTW et la carte QSL donnent le « C » des statistiques). **✗ rouge** dans la colonne CL : le correspondant **n'envoie pas son log à Club Log** (aucun envoi depuis un an, d'après la liste publique des utilisateurs de Club Log, relue tous les 3 jours) : pas de correspondance à attendre.
- **Temporisation** : aucune pour Club Log (pas de case) : un envoi part en **un seul fichier**, traité par Club Log en quelques secondes ; seul l'envoi automatique envoie un QSO à la fois, au moment où il est enregistré.
- **« Effacer le log ClubLog existant »** remplace **tout** le log en ligne de cet indicatif par ce carnet : seulement si ce carnet est complet.
- **Erreur 403** (accès refusé) : un des quatre éléments est refusé : l'**e-mail** du compte (pas l'indicatif), le **mot de passe d'application** (Club Log → Settings → App Passwords, pas le mot de passe du site), l'**indicatif** (il doit être enregistré dans ce compte Club Log : Settings → Callsigns) ou la **clé API**. Les envois de cet indicatif s'arrêtent jusqu'à ce que ses identifiants soient réenregistrés. Après plusieurs refus, le pare-feu de Club Log bloque l'adresse IP du serveur pendant **environ une heure** (réponse « 403 Forbidden nginx ») ; Remote Station n'essaie alors plus Club Log pendant une heure (chaque essai prolongerait le blocage) : corrigez les identifiants en attendant. **Clé API** : elle identifie le logiciel, pas votre compte ; elle se demande une fois par e-mail à **support@clublog.org** (développeur de Remote Station) et sert pour tous les indicatifs du club.

- 🔒 **Clé API : vous seul la connaissez.** Remote Station ne la réaffiche jamais et **ne peut pas la récupérer** ; elle se relit sur QRZ.com → Logbook → Settings.
- **Ce qu'il faut** : une **clé API du carnet QRZ** par indicatif (QRZ.com → Logbook → Settings → API Key ; abonnement XML ou supérieur). Indicatifs du club : ⚙ Configuration → QRZ (une ligne par indicatif) ; indicatif personnel : cadre jaune de cette fenêtre.
- **Envoyer** : TX call, dates éventuelles, puis `Synchronisation QRZ` ; les QSO arrivent dans le carnet QRZ de l'indicatif, un par envoi (l'API QRZ n'en accepte pas plusieurs à la fois). **Temporisation** : 5 s par défaut ; **1 seconde** suffit (case de cette fenêtre, ou ⚙ Configuration → QRZ pour la garder).
- **Gros lot** : Import/Export ▾ → ADIF, puis QRZ.com → Logbook → Settings → Import ADIF. Un prochain `Synchronisation QRZ` de ces QSO est sans risque : QRZ répond « doublon » et ils sont notés envoyés.
- **Confirmations** : dans le carnet QRZ sur le site.
- Le compte QRZ.com de « Recherche des correspondants » (nom, QTH, locator) est un autre réglage, dans ⚙ Configuration → QRZ.

> [!NOTE]
> **À quoi sert l'Agent LoTW ?** C'est un petit programme installé **sur votre PC**, celui où se trouvent votre logbook (Swisslog, Log4OM, HRD, DXLab…) et, si vous l'utilisez, TQSL avec votre certificat LoTW. Il fait deux choses, **toutes seules**, à chaque QSO que vous faites avec la Remote Station :
> - **LoTW** : il signe le QSO avec **votre** TQSL et l'envoie à LoTW (le certificat ne quitte jamais votre PC) ;
> - **votre logbook** : il y inscrit le QSO, comme le ferait WSJT-X ou JTDX.

**Il vous faut** : un PC **Windows 10 ou 11** (ou Linux) allumé quand vous trafiquez, avec votre logbook ; pour LoTW, **TQSL** déjà installé avec votre certificat et un « Station Location ». **TQSL n'est pas obligatoire** si vous voulez seulement recevoir vos QSO dans votre logbook. Comptez 10 minutes, une seule fois.

**Étape 1 — Demander un code d'appairage** (dans la Remote Station, connecté avec votre indicatif) :

1. Dans le carnet : `Synchronisation ▾` → **Synchronisation LoTW…**
2. Descendez jusqu'au cadre **« Agent LoTW — TQSL de votre PC »**, puis cliquez `Appairer un PC…`
3. Un **code** s'affiche (par exemple « AB12-CD34 ») : il est valable **15 minutes**, une seule fois. Gardez cette fenêtre ouverte. Ce code est personnel : ne le donnez à personne.

**Étape 2 — Installer l'agent sur votre PC** :

1. Sous le code, cliquez le lien **RemoteStation-Setup** pour télécharger l'installateur, puis lancez-le (double-clic, « Oui » à la question de Windows).
2. Choix des composants : **décochez** « Serveur Remote Station » et « PC du club », **cochez seulement « Agent LoTW (TQSL de ce PC) »**. Le serveur, c'est remote.op0p.be : n'installez jamais un serveur chez vous par erreur.
3. Page **Agent LoTW** : adresse du serveur **https://remote.op0p.be** (déjà remplie), puis collez le **code** de l'étape 1.
4. Si Node.js manque, l'installateur l'ajoute tout seul (Windows le télécharge chez son éditeur). À la fin : « **Agent LoTW appairé et en service** ».
5. Dans la Remote Station, le cadre Agent LoTW affiche maintenant **● nom de votre PC — connecté**.

Code expiré avant la fin ? Demandez-en un nouveau (étape 1), puis sur votre PC : menu Démarrer → **Remote Station** → **Appairer l'Agent LoTW**. L'agent se met ensuite **à jour tout seul** à chaque nouvelle version de la Remote Station : rien à réinstaller.

**Étape 3 — LoTW** (si vous avez TQSL) : dans la même fenêtre Synchronisation LoTW, la liste « ce qu'il faut » doit montrer quatre ✓ (TQSL trouvé, lieu de station, agent connecté, confirmations). Cochez **« Envoyer automatiquement chaque nouveau QSO de <votre indicatif> vers LoTW »**, puis `Enregistrer pour cet indicatif`.

**Étape 4 — Votre logbook** : sous la ligne de votre PC, partie **Logbook de ce PC** :

1. cochez **« recevoir chaque nouveau QSO »** ;
2. **port UDP** : celui de votre logbook (tableau ci-dessous) ;
3. **format** : celui du tableau ;
4. « aussi mes QSO sous les indicatifs du club » : cochez-le si vous voulez aussi, dans votre logbook, les QSO que vous faites sous ON5VL ou OR0L ;
5. `Enregistrer` → avis « Logbook du PC enregistré ».

**Étape 5 — Régler votre logbook** pour qu'il écoute sur **127.0.0.1** (le PC lui-même : l'agent lui remet les QSO sur place) :

| Logbook | Port | Format (étape 4) | Réglage dans le logbook |
|---|---|---|---|
| Swisslog | 2337 (ou un port libre) | WSJT-X « Logged ADIF » ou « QSO Logged » | Options → Digital modes Interface → WSJT-X UDP settings → une instance **« SEULEMENT les requêtes de mise en log de QSO »** : **Actif** coché, **Adresse IP 127.0.0.1**, **Port** le même qu'à l'étape 4 (pas celui de l'instance Principale), TCP décoché → OK |
| Log4OM | 2333 | ADIF brut | Settings → Program configuration → Software integration → Connections : UDP inbound **ADIF_MESSAGE**, port 2333 |
| HRD Logbook | 2333 | ADIF brut | Logbook → Tools → Configure → QSO Forwarding : réception UDP, port 2333 |
| DXLab (DXKeeper) | 2237 | WSJT-X « Logged ADIF » | SpotCollector → Config → WSJT-X, port 2237 |
| N1MM Logger+ | 12060 | N1MM (XML) | Config → Configure Ports… → Broadcast Data, contactinfo |

Un port déjà pris par WSJT-X ou JTDX sur ce PC (souvent 2237) : prenez-en un autre (2337…), le même des deux côtés.

**Étape 6 — Vérifier** :

1. Logbook **ouvert** sur votre PC.
2. Dans le carnet de la Remote Station : **Ctrl+clic** sur un de vos QSO, puis `📤 Renvoyer en UDP` (administrateurs) — ou faites simplement un QSO.
3. L'avis indique « **Agent <nom de votre PC> : 1** » et le QSO apparaît dans votre logbook dans la seconde.

**Ensuite, tout est automatique** : chaque QSO que **vous** faites (opérateur = vous) sous votre indicatif part vers LoTW et vers votre logbook. PC éteint : les QSO attendent (200 au plus pour le logbook, 30 jours pour LoTW) et partent dès qu'il se rallume. **Le logbook doit être ouvert** au moment où le QSO lui arrive : mettez-le au démarrage de Windows (touche Windows + R → `shell:startup` → copiez-y un raccourci du logbook).

| Problème | Solution |
|---|---|
| Le cadre Agent LoTW montre votre PC « hors ligne » | Allumez le PC ; sinon menu Démarrer → Remote Station → Appairer l'Agent LoTW avec un nouveau code. |
| L'avis dit « Agent … : 1 » mais rien n'arrive dans le logbook | Logbook ouvert ? Adresse d'écoute **127.0.0.1** (pas 192.168…) ? Même port des deux côtés ? Essayez l'autre format WSJT-X. Journal de l'agent : `C:\Program Files\RemoteStation\agent-lotw\RemoteStationAgentLoTW.out.log` (« QSO … transmis au logbook du PC »). |
| L'avis ne cite pas votre agent | « recevoir chaque nouveau QSO » pas coché, ou QSO fait par un autre opérateur, ou sous un indicatif du club sans « aussi mes QSO sous les indicatifs du club ». |
| L'antivirus bloque l'installateur ou l'agent | Ajoutez vous-même une exception pour le dossier `C:\Program Files\RemoteStation\` dans l'antivirus, puis relancez. |
| Bouton « Retirer ce PC » | Ne l'utilisez que pour un PC perdu ou remplacé : il coupe l'agent tout de suite (plus de LoTW ni de logbook depuis ce PC). |

<a id="l-config"></a>
### 14.5 Configuration

**Synchronisation ▾ → ⚙ Configuration…** (administrateurs) : les réglages généraux, en onglets **CLUBLOG**, **eQSL**, **LoTW**, **QRZ**, **UDP** et **SWISSLOG WEB**.

- Case **« Télécharger automatiquement les QSO lors de leur enregistrement »** : chaque nouveau QSO sous un indicatif du club part tout seul vers ce service.
- Ces onglets règlent les **indicatifs du club** (ON5VL, OR0L) ; un indicatif personnel se règle dans la fenêtre du service (cadre jaune). Exception : la **clé API Club Log** est celle du logiciel et sert à **tous** les indicatifs, membres compris. Identifiants et mots de passe du club (`👁` pour les voir pendant la saisie), temporisation (onglets eQSL et QRZ seulement, voir 14.4), et `Tester` pour vérifier la connexion au service (LoTW sur le VPS : dit si un Agent LoTW est connecté pour l'indicatif du club et avec quel lieu de station). La fenêtre n'affiche que « enregistré » pour les mots de passe ; laisser le champ vide garde la valeur, `✕` l'efface.
- Onglet **QRZ**, **Recherche des correspondants** : identifiant et mot de passe d'un compte QRZ.com. Dès qu'un correspondant est choisi (clic sur un indicatif, ligne Correspondant, fiche du carnet), son prénom, sa ville et, avec un abonnement XML, son locator sont remplis tout seuls (cases vides seulement), avec un rappel « QRZ.com : … » sous les bandes.
- Onglet **QRZ**, tableau **Indicatif / Clé API** (envoi au carnet QRZ) : une ligne par indicatif (TX call) avec sa clé API ; `+ Ajouter un indicatif` ajoute une ligne, `✕` retire la clé.
- Onglet **UDP** : envoi de chaque QSO aux logiciels de carnet. Une ligne par destination : case **Actif**, **Nom**, **Adresse**, **Port**, **Format** (WSJT-X « Logged ADIF », WSJT-X « QSO Logged », N1MM Logger+, ADIF brut), **Indicatifs** (0.44.1 : TX call dont les QSO partent vers ce logbook — **vide** = indicatifs du club seulement, comme avant ; une **liste**, ex. `ON6DP OP0P` pour votre logbook personnel ; ***** = tous). **📤 Renvoyer en UDP** (0.44.2, administrateurs) : dans le carnet, choisissez des QSO (Ctrl+clic / Maj+clic, ou « Tout sélectionner ») puis ce bouton de la barre de sélection : ils repartent vers les logbooks de l'onglet UDP, avec le même filtre « Indicatifs » ; l'avis dit combien sont partis vers chaque logbook (0.44.4 : seulement ceux que Windows a vraiment envoyés ; un envoi refusé par ce PC, pare-feu ou antivirus qui bloque node.exe, s'affiche « REFUSÉ PAR CE PC » avec la cause). Utile quand le logbook était fermé au moment du QSO, et pour essayer la liaison sans faire de QSO. Depuis la 0.44.5, il passe aussi par l'**Agent LoTW** du PC du logbook (« Logbook de ce PC »). **Attention** : sur le VPS (remote.op0p.be), une ligne UDP vers une adresse privée de chez vous (192.168…) ne peut pas arriver, internet ne mène pas à votre réseau. C'est l'Agent LoTW de ce PC qui remet les QSO au logbook, sur 127.0.0.1 : dans Swisslog, l'instance doit alors écouter sur **127.0.0.1** ; un bouton par logbook ajoute une ligne déjà remplie (adresse 127.0.0.1, port et format habituels ; survolez le bouton pour le réglage à faire dans le logbook) ; `✕` la retire. BoutonPortFormatRéglage à faire dans le logbook Swisslog2237WSJT-X « Logged ADIF »Options → Digital modes Interface → WSJT-X UDP settings : une instance « ONLY Log QSO requests », **Active**, même port ; **IP Address** = adresse du PC de Swisslog quand le serveur Remote Station tourne sur un autre PC (avec 127.0.0.1, Swisslog n'écoute que son propre PC) ; pare-feu de ce PC : UDP entrant autorisé sur ce port. Swisslog doit être ouvert au moment du QSO (rien n'est gardé en attente) : mettez-le au démarrage de Windows HRD Logbook (Ham Radio Deluxe)2333ADIF brutLogbook → Tools → Configure → QSO Forwarding, réception UDP « WSJT-X » port 2333 Log4OM2333ADIF brutSettings → Program configuration → Software integration → Connections : UDP inbound **ADIF_MESSAGE** port 2333 (ou JT_MESSAGE port 2237 avec un format WSJT-X) Logger322237WSJT-X « Logged ADIF »liaison UDP WSJT-X DXLab2237WSJT-X « Logged ADIF »SpotCollector → Config → WSJT-X, port 2237 ; SpotCollector inscrit le QSO dans DXKeeper (rien n'arrive : essayez « QSO Logged ») DXBase2237WSJT-X « Logged ADIF »liaison WSJT-X (UDP) : port et format à vérifier dans DXBase N1MM Logger+12060N1MM (XML contactinfo)Config → Configure Ports… → Broadcast Data, contactinfo ADIF brut—ADIF bruttout autre logbook qui reçoit de l'ADIF en UDP Deux logbooks sur le même PC : des ports différents.
- Onglet **SWISSLOG WEB** (0.44.53) : les QSO de **SWISSLOG Web** (le log web, sur ce serveur ou ailleurs) arrivent tout seuls dans ce carnet, **chacun sous l’indicatif qui l’a fait** (STATION_CALLSIGN : ON6DP, OP0P, ON6DP/P… ; à défaut, celui du log SWISSLOG Web). Dans SWISSLOG Web, **Fichier › Synchroniser avec Ultimate Remote…** → **Créer la clé** (affichée une seule fois) ; ici : case **Relever les QSO de SWISSLOG Web**, **Adresse** (`http://127.0.0.1:9100` quand SWISSLOG Web tourne sur le même serveur, sinon son adresse internet), **Clé**, **Premier passage** (**tout le log**, historique compris, par lots de 1000 QSO, ou seulement les QSO enregistrés à partir de maintenant), **Toutes les** (secondes, 60 par défaut), puis `OK`. `Tester` vérifie l’adresse et la clé ; `Relever maintenant` n’attend pas la minute ; la ligne d’état dit jusqu’à quel n° de QSO de SWISSLOG Web le carnet est à jour et le résultat de la dernière relève. Les **doublons** (même indicatif, bande et mode à 30 minutes près) sont ignorés, et les QSO relevés ne repartent ni vers LoTW, eQSL, Club Log, QRZ ni en UDP. Les modifications et suppressions faites dans SWISSLOG Web ne sont pas reprises. Case **Recommencer depuis le début** : tout est relu au prochain OK (utile après un changement de carnet dans SWISSLOG Web). Dans l’autre sens, une ligne de l’onglet **UDP** vers SWISSLOG Web (127.0.0.1, port de son emplacement « SEULEMENT les requêtes de mise en log de QSO », ex. 2238, format WSJT-X « Logged ADIF », vos indicatifs) : un QSO qui fait l’aller-retour n’est pas doublé. La clé reste sur le serveur, jamais renvoyée au navigateur.

| Service | À préparer |
|---|---|
| Club Log | E-mail du compte, mot de passe d'application (Club Log → Settings → App Passwords), clé API de l'application (demandée une fois au helpdesk Club Log). Un refus d'accès arrête les envois jusqu'au prochain test réussi. |
| eQSL | Indicatif et mot de passe eQSL ; « QTH Nickname » si le compte a plusieurs QTH. |
| QRZ.com | Une clé API du carnet QRZ par indicatif (QRZ → Logbook → Settings), abonnement XML ou supérieur. |
| LoTW | **TQSL** et le **certificat** de l'indicatif installés sur le PC où tourne le serveur, le nom du « Station Location » de TQSL, et l'identifiant du site LoTW pour les confirmations. Le certificat et son mot de passe ne quittent jamais ce PC. |
| UDP | Adresse, port et format attendus par le logiciel : voir le tableau de l'onglet UDP ci-dessus (Swisslog, HRD Logbook, Log4OM, Logger32, DXLab, DXBase, N1MM Logger+, ADIF brut). Les paquets partent du serveur : 127.0.0.1 si le serveur tourne sur le PC du club. |

<a id="l-net"></a>
### 14.6 Réseau : log commun et contests à plusieurs stations

À la manière de N1MM, plusieurs stations — chacune avec **son TRX et son propre serveur Remote Station** (installateur Windows, case « Serveur Remote Station », sur un PC à côté du TRX) — partagent **un seul log** et **une seule série de numéros de série** de contest. Chaque opérateur garde la main sur **son** TRX : toutes les stations émettent en même temps. **remote.op0p.be** est le **maître** (il tient le log commun et donne les numéros) ; **secours.op0p.be** (un second VPS, sans TRX) garde une copie complète et prend le relais si le maître tombe. Pas de VPN : les stations se connectent au maître en HTTPS (port 443), rien à ouvrir chez elles, même derrière un CGNAT (Starlink…).

**En bref : qui règle quoi**

| Serveur | Mode | Nom | Adresse de ce serveur | Maîtres (même liste partout) | Clé |
|---|---|---|---|---|---|
| remote.op0p.be (TRX du club, priorité 1) | **Maître** | REMOTE | remote.op0p.be |
| secours.op0p.be (VPS sans TRX, priorité 2) | **Maître** | SECOURS | secours.op0p.be |
| Station d'un membre (serveur Remote Station à côté de son TRX) | **Poste** | ON4LUC-1… | — |
| Station qui ne participe pas | **Hors réseau** | — | — |

- **Ce que le réseau n'est pas** : il ne sert pas à prendre la main sur le TRX d'une autre station. Les membres connectés à remote.op0p.be pilotent toujours le seul TRX du club, une personne à la fois ; pour émettre **en même temps**, chaque station a son propre TRX et son propre serveur, et le réseau met leurs logs et leurs numéros de série en commun.
- **Voir les stations connectées** : écran 🌐 Réseau de remote.op0p.be, tableau des liaisons (une ligne par station : nom, depuis quand, QSO reçus et envoyés, retard). Une station absente du tableau n'est pas reliée : vérifiez son mode, la liste des maîtres et la clé.
- **Hors contest** : rien de particulier ; chaque station partage ses QSO sous les indicatifs du club (réglage « Partager avec le réseau ») et garde pour elle ceux de l'indicatif personnel de ses membres.
- **Corrections et suppressions** : elles passent à toutes les stations ; les droits (« Qui peut modifier ou supprimer un QSO », 14.2) sont appliqués par le serveur où on les fait.
- **Logs en ligne** : synchronisations LoTW, Club Log, eQSL, QRZ depuis remote.op0p.be (il a les QSO de toutes les stations) ; l'Agent LoTW se relie à remote.op0p.be. Si remote.op0p.be est arrêté, les envois attendent son retour.

| Réglage (Logbooks → Synchronisation ▾ → 🌐 Réseau, administrateurs) | Ce qu'il fait |
|---|---|
| **Mode** | **Hors réseau** (par défaut) : la station travaille seule. **Poste** : à choisir sur **chacune des stations distantes** (le serveur Remote Station installé à côté de son TRX, par exemple chez ON4LUC) : elle envoie ses QSO au log commun et reçoit ses numéros de série du maître. **Maître** : seulement sur remote.op0p.be et secours.op0p.be. En résumé : remote.op0p.be et secours.op0p.be = Maître ; toutes les autres stations du réseau = Poste. |
| **Nom** | Nom de ce serveur dans le réseau : REMOTE, SECOURS, ON4LUC-1… |
| **Adresse de ce serveur** | Maîtres seulement : remote.op0p.be, secours.op0p.be. |
| **Maîtres** | Par ordre de priorité, un par ligne, **la même liste partout** : remote.op0p.be puis secours.op0p.be. |
| **Clé du réseau** | 16 caractères au moins, la même partout ; jamais affichée ni envoyée (vérifiée par calcul des deux côtés). À transmettre aux stations par un moyen sûr. |
| **Partager avec le réseau** | Postes seulement. **Seulement les QSO sous les indicatifs du club** (par défaut ; la liste vient du maître : ON5VL, OR0L…) : les QSO faits sous l'indicatif personnel du membre restent dans le seul carnet de sa station. **Seulement les QSO de contest** : tous ceux qui ont un contest. **Tous les QSO** de cette station. |
| **Envoyer aussi les QSO depuis le** | Poste qui rejoint le réseau : ses QSO déjà faits ne partent pas, sauf ceux depuis cette date (par exemple si l'activation a été oubliée au début d'un contest). |

**État** (bas de l'écran) : maître **ACTIF** ou **en attente**, liaisons ouvertes (serveur, depuis, dernier message, QSO reçus / envoyés, changements en retard : 0 = à jour) et derniers événements. Les chiffres « reçus / envoyés » comptent aussi les corrections et suppressions, et chaque serveur renvoie ce qu'il reçoit (l'autre l'ignore) : ce n'est pas un doublon. Évitez de cliquer sur Enregistrer sur le maître pendant un contest : il se remet 40 s en attente.

**Reprise automatique** : si remote.op0p.be ne répond plus depuis 30 s, secours.op0p.be devient **ACTIF** et les stations s'y rebranchent toutes seules ; au retour de remote.op0p.be, le secours lui renvoie les QSO faits entre-temps puis lui rend la main, et les stations reviennent. Sans aucun maître joignable, une station continue seule : ses numéros de série sont alors **provisoires** (message orange « N° PROVISOIRE ») — à vérifier après le contest.

**Contest à plusieurs stations** :

1. **Avant** : même version partout ; chaque station en mode **Poste**, « relié à REMOTE (actif) » ; le **même TX CALL** partout (ex. OR0L) ; le **même contest** choisi dans la page RTTY, CW ou SSB ; la série remise à 1 **une seule fois**, depuis une seule station (vaut pour toutes) ; envoi automatique vers LoTW / Club Log / QRZ / eQSL coupé si on n'en veut pas en direct (⚙ Configuration → onglets CLUBLOG, eQSL, LoTW, QRZ → décocher « Télécharger automatiquement… », sur chaque serveur).
2. **Pendant** : chacun trafique sur son TRX ; les numéros viennent du maître (jamais deux fois le même) ; chaque QSO part tout de suite au maître puis vers toutes les stations : le log du contest de chaque station montre les QSO de toutes (points, multiplicateurs, doublons communs).
3. **Après** : écran Réseau du maître, toutes les stations à 0 en retard ; Cabrillo depuis le carnet en grand de remote.op0p.be (TX CALL = OR0L, filtre de la colonne Contest, Import/Export ▾ → Vue affichée (Cabrillo)) ; envois LoTW / Club Log en lot (Synchronisation ▾), puis envoi automatique recoché.

L'envoi automatique vers les logs en ligne ne part que du serveur où le QSO a été loggé : les QSO copiés depuis une autre station ne sont pas renvoyés.

**Versions** : mettez à jour remote.op0p.be (🔔 Mise à jour) ; **secours.op0p.be s'aligne tout seul** sur la version du maître dans la minute (seulement quand il est en attente, jamais quand il le remplace). Les stations ne se mettent jamais à jour d'elles-mêmes (pas de redémarrage imposé pendant un contest) : l'écran Réseau du maître signale en orange celles qui ont une version plus ancienne, et leurs administrateurs reçoivent un message ; elles se mettent à jour par 🔔 Mise à jour, hors contest.

<a id="clavier"></a>
## 15. Raccourcis clavier

| Touche | Action |
|---|---|
| `Espace` (maintenir) | PTT ; en FT8 / FT4 / FT2, arrête l'émission automatique. Fonctionne aussi depuis une fenêtre séparée. |
| `W` (maintenir) | TXW : écoute de la fréquence d'émission (SPLIT). |
| `↑` `↓` | Fréquence ± un pas (celui de la ligne Step). |
| `F12` | **Enregistrer le QSO dans le carnet** (depuis la 0.43.14) : quand la fenêtre « Enregistrer le QSO » ou « QSO terminé » est ouverte, ou quand la fiche QSO du carnet (Détail QSO, page TRX SSB) contient un indicatif — comme le bouton d'enregistrement. Sinon, F12 garde son rôle (macro F12 en RTTY / CW). |
| `F1` … `F12` | Macros dans les onglets RTTY et CW (`F1`…`F8` en JTTY). |
| `Ctrl` + `Entrée` / `Entrée` | Émettre le texte tapé en RTTY et en CW / en JTTY. |
| `Échap` | Arrêter l'émission RTTY, JTTY ou CW en cours. |
| `Entrée` (fiche du carnet) | Enregistrer le QSO. |
| `Maj` + molette | Sur la valeur RIT / XIT : décalage par pas de 100 Hz. Sur la cascade RTTY : VFO ± 10 Hz par cran. |
| `Échap` (menus) | Ferme le menu ouvert : Opérateurs, TRX du club, DX Cluster, taille du dashboard. |
| `Entrée` (discussion) | Envoie le message aux connectés. |
| `Ctrl` + `F5` | Recharger la page après une mise à jour. |

Ces touches sont ignorées pendant que vous tapez dans un champ de texte.

<a id="problemes"></a>
## 16. Problèmes fréquents

| Symptôme | Cause probable et solution |
|---|---|
| Affichage bizarre, bouton qui ne réagit pas après une mise à jour | Ancienne version en mémoire : `Ctrl` + `F5`. |
| « … : pas disponible sur le Yaesu FTDX10 » (ou un autre TRX) | Ce modèle de TRX n'a pas cette fonction, ou ne la permet pas par le CAT (ex. double réception sur le FTDX10 ou l'IC-7300, qui n'ont qu'un récepteur). Rien n'est envoyé au TRX. Les fonctions absentes sont aussi souvent cachées. |
| « … : pas disponible à distance » | Le TRX a cette fonction, mais elle se règle au club, sur le TRX (menus SET, carte SD, mesure automatique du ROS…). |
| « Ce navigateur n'est ni Chrome ni Edge » | Ouvrez la page dans Google Chrome ou Microsoft Edge. |
| Voyant Serveur rouge | Votre connexion internet est coupée ; la page se reconnecte toute seule quand elle revient. |
| « Station hors ligne » | La page Station du PC du club est fermée ou le PC n'a plus internet : prévenez un responsable du club. |
| Pas de son, cascade vide, « La page Station n'envoie pas la BF » | Au club, la page Station doit avoir l'audio activé et la bonne entrée son (section 18). Chez vous, vérifiez le volume du PC et le curseur Volume. |
| Commandes grisées, « Prenez la main… » | Vous n'avez pas la main : `Prendre la main` ou `Demander la main`. |
| Rien n'est décodé en FT8 / RTTY… | Vérifiez le mode du TRX (DATA-U ; CW en CW), la fréquence (bouton ↺), le SQUELCH à 0, et DUAL RX coupé. L'onglet Synchro montre si la BF arrive. |
| Ma réponse FT8 part une période trop tard | Le clic est arrivé trop tard (après 2 s dans la période suivante). Cliquez dès que le décodage s'affiche. Si cela arrive souvent, regardez la case « Décodages » de l'onglet Synchro. |
| PTT refusé | Le message indique la raison : hors bande autorisée, ROS (faire TUNE), émission non autorisée, indicatif d'écouteur, durée maximale, TXW enfoncé… |
| Le badge TX est rouge alors que je n'émets pas | Normal : rouge foncé = VFO d'émission. L'émission réelle se voit aux chiffres de la fréquence en rouge et au badge TX rouge vif. |
| Clic sur ATT / IPO de l'autre VFO : le TRX change de côté un instant | Normal sur le FTX-1 : ces réglages ne se font que sur le côté actif ; le TRX y passe 2 à 3 s, sans émettre, puis revient. |
| « TUNE sans accord », émission bloquée sur la bande | L'antenne ne s'accorde pas sur cette fréquence : refaites un TUNE, essayez l'autre antenne ou une autre bande, et prévenez un responsable. |
| Une fenêtre séparée ne s'ouvre pas | Autorisez les fenêtres pop-up pour remote.op0p.be (icône à droite de la barre d'adresse). |
| Nom et QTH pas remplis | Le compte QRZ.com n'est pas réglé, ou la station n'est pas sur QRZ.com : tapez-les à la main. |
| Synchronisation : « non configuré » | Pas d'identifiants pour ce TX call : complétez le cadre « Identifiants … » de la fenêtre de synchronisation (14.4). |
| « Passage MAIN ↔ SUB refusé en réception simple » | Normal sur le FTX-1 : en réception simple, un passage sur SUB par le dashboard l'a mis en émission (constaté au club). En HF, il n'écoute qu'un côté à la fois : pour écouter la fréquence du VFO B, `A ⇄ B`. Le VFO B se règle quand même (molette, flèches, bandes). |
| Plus de son, cascade muette (seulement un ronflement tout à gauche), alerte « Plus de son du TRX » | La carte son USB du TRX s'est figée. Un responsable clique `Relancer la carte son` (alerte du dashboard ou menu du TRX) ; si cela ne suffit pas, éteindre et rallumer le TRX au club (section 18). |
| BW grisé, « NARROW ✕ » à la place de la largeur | NARROW est enclenché de ce côté : clic sur `NARROW ✕` ou sur le badge NAR de l'écran VFO. |
| Un badge (NB, ATT…) revient tout seul à son état d'avant | Le TRX a refusé le réglage (sans effet dans ce mode, ou côté inactif) : lisez le message sous les bandes. |
| DX Cluster en vert, mais un clic sur un spot ne fait rien | Le cluster est ouvert, mais vous n'avez pas la main : prenez la main pour que ses spots calent le TRX. |
| « Passage MAIN ↔ SUB par le dashboard désactivé » | Un administrateur a mis `ftx1SubCat` à `false` dans `config.json` : MAIN / SUB sur la face avant seulement. |

<a id="admin"></a>
## 17. Pour les administrateurs

Un clic sur le voyant `● Station` ouvre le menu **TRX du club** :

| Commande | Ce qu'elle fait |
|---|---|
| Nom d'un TRX (FTX-1, FTDX10, FTDX101D / MP, IC-7300) | Passe sur ce TRX, après confirmation. La station redémarre quelques secondes et la main est conservée. Le TRX doit être branché au PC du club et son port choisi une fois sur la page Station. Impossible pendant une émission. |
| `↻ Recharger la page Station` | Recharge à distance la page Station du PC du club (nouvelle version, page bloquée…). La station revient en une dizaine de secondes. |
| `🔊 Relancer la carte son du TRX` | Seulement pour ON6DP et ON4LUC (`stationEditors`). Redémarre la carte son USB du TRX sur le PC du club, quand la BF ne passe plus (section 18). Confirmation demandée ; refusé pendant une émission. Le résultat s'affiche sous les bandes (« Carte son du TRX : … redémarré ; audio relancé »). |
| `⌨ Lecture CAT…` | Diagnostic : lit une valeur brute du TRX (lecture seulement, liste de commandes autorisées). Plusieurs lectures sur une ligne (« VS;FT;ST; ») ; `Effacer` vide la fenêtre. |

Les administrateurs ont aussi accès au menu Synchronisation du carnet (14.4 et 14.5), à l'export de tous les TX call, et peuvent reprendre la main (section 6). Ils peuvent enregistrer le **réglage du club** de l'égaliseur du TRX (bouton `TRX EQ`) et ouvrir la page des **statistiques** (bouton 📊 STATS). La gestion des membres, des mots de passe et du serveur est décrite dans le **Guide des administrateurs** (`GUIDE-ADMINISTRATEUR.md`, dépôt du projet ; traductions `ADMIN-GUIDE.md` en anglais, `BEHEERDERSGIDS.md` en néerlandais, `ADMINISTRATOR-HANDBUCH.md` en allemand).

<a id="club"></a>
## 18. Le PC de la station (page Station)

> [!WARNING]
> **La page Station doit rester ouverte en permanence** sur le PC du club : c'est elle qui relie le TRX au serveur (CAT par le port série / USB, audio dans les deux sens, coupure du PTT si la liaison se perd). Fermée, la remote station est **hors ligne pour tout le monde** (plus de commande du TRX, plus d'audio, plus d'émission). Le carnet, les synchronisations (LoTW, Club Log, QRZ, eQSL), les confirmations et le cluster continuent, eux, sur le serveur.
> - L'installateur (kit du PC du club) la lance **au démarrage de Windows** : après une coupure de courant ou un redémarrage, elle revient seule ; le jeton n'est demandé qu'une fois.
> - PC du club **sans mise en veille** (Windows, écran, USB) : une page endormie est signalée « mise en pause » (journal, SYNCHRO).
> - Après une mise à jour qui le demande : **Ctrl+F5** dans la page, sans la fermer.
> - Réservée aux administrateurs ; les membres n'en ont pas besoin (le dashboard suffit, de chez eux).

Pour les responsables du club. Le PC relié au TRX ouvre **https://remote.op0p.be/station** dans Chrome (Web Serial). Sous Windows 10 / 11, l'installateur **RemoteStation-Setup** fait le nécessaire : raccourci « Remote Station - Page Station » (Chrome avec les bons réglages), lancement au démarrage de Windows, pas de mise en veille ; il peut aussi installer le serveur lui-même sur ce PC (voir LISEZMOI-WINDOWS).

La page Station est **réservée aux administrateurs** : à la première ouverture sur un PC, connectez-vous avec l'indicatif et le mot de passe d'un administrateur. Ce PC reste autorisé un an (renouvelé à chaque ouverture), jusqu'à « Se déconnecter ». Un membre non administrateur est refusé. Le navigateur du PC du club, qui garde le jeton de la station, se reconnecte aussi tout seul.

🔒 Les champs **Jeton de la station**, **Vitesse (bps)** et **Bits de stop** sont **verrouillés**, pour éviter une fausse manœuvre. Seuls **ON6DP** et **ON4LUC**, connectés à la page Station avec leur indicatif et leur mot de passe, peuvent les modifier : « Se déconnecter » en haut de la page, puis se reconnecter avec cet indicatif. La liste se règle dans `config.json` (`stationEditors`). Le choix du modèle, du port, de l'audio reste libre.

**FTDX101D / MP** : son USB en stéréo (récepteur MAIN à gauche, SUB à droite). En double réception (DUAL RX), la page Station envoie les deux voies : en RTTY, le décodeur B lit le récepteur SUB, avec sa propre cascade à droite de celle de A ; l'écoute reçoit le mélange des deux, comme au casque. En réception simple, une seule cascade, comme sur les autres TRX.

1. Le **jeton de la station** est repris tout seul du serveur dès qu'un administrateur est connecté à la page (rien à recopier). Choisir le **modèle** du TRX et son **port CAT** (la première fois). FTDX10 et FTDX101 : **CAT RTS** sur OFF dans le menu du TRX (sinon la liaison tombe toutes les 2 s). FTX-1 : l'**Enhanced COM Port** (CAT-1), et sur le TRX les réglages **RPTT SELECT** et **PC KEYING** sur OFF (réglage d'usine) : l'émission se commande par CAT.
2. **Activer l'audio** et choisir l'entrée son du TRX (« USB Audio CODEC » ou « USB Audio Device » selon le TRX) ; la barre de niveau doit bouger. Choisissez la carte elle-même, pas « Par défaut - … » ni « Communications - … » : ces entrées de Windows changent de carte quand un autre TRX est branché (la page les remplace d'ailleurs toute seule par la carte réelle).
3. **Sortie son vers le TRX** (émission FT8 / FT4 / FT2, RTTY, JTTY) : la carte son USB du TRX (« Haut-parleurs (USB Audio CODEC) »…), choisie toute seule si possible. Jamais les haut-parleurs du PC. Le TRX doit prendre la modulation DATA sur l'USB (menu du TRX). Régler le **niveau d'émission** pour que l'ALC reste faible. Limiteur d'ALC : la page Station **baisse toute seule** ce niveau dès que l'ALC dépasse **10 %** de la zone ALC du TRX en émission numérique, et garde le niveau atteint pour les émissions suivantes ; il ne remonte jamais tout seul (réglage `"digiAlcMax"` de `config.json` ; `0` = sans limiteur). Sur l'IC-7300 et l'IC-7760, le pourcentage est celui de la zone ALC de leur galvanomètre (0 à 120 en CI-V), comme sur l'écran du TRX. L'émission part à l'heure du serveur, même si l'horloge de Windows est décalée.
4. Garder la page Station **seule dans sa fenêtre** ; ouvrir le dashboard avec son bouton « Ouvrir le dashboard dans une autre fenêtre ».
5. Chrome → Paramètres → Performances : garder remote.op0p.be toujours actif ; Windows : mise en veille sur Jamais.

**Deux TRX (ou plus) branchés au même PC**, chacun sur son port USB : sélectionnez une fois chaque modèle sur la page Station, choisissez son port CAT et sa carte son (entrée et sortie). La page les retient **par modèle**. Ensuite, un administrateur passe de l'un à l'autre depuis le menu **STATION** du dashboard (section 17) : la page Station redémarre avec l'autre TRX, rouvre son port et sa carte son, en quelques secondes. Jamais pendant une émission.

### Les commandes de la page Station

| Commande / affichage | Ce qu'elle fait |
|---|---|
| Administrateur : … `Se déconnecter` | Indicatif connecté à la page. Se déconnecter (après confirmation) ferme la page Station : la station passe hors ligne jusqu'à la prochaine connexion d'un administrateur. |
| `Ouvrir le dashboard dans une autre fenêtre` | Pour piloter depuis le PC du club sans toucher à l'onglet Station (taper une autre adresse dans cet onglet coupe la station). |
| Voyant **Serveur** | Liaison avec remote.op0p.be ; en cas de coupure, nouvel essai après 1, 2, 4 puis toutes les 5 s. « Remplacée par une autre page Station » : une autre page a pris le relais, celle-ci se met en retrait (« Enregistrer et reconnecter » pour reprendre ici). |
| Voyant **TRX** et ligne de lecture | Port CAT ouvert, TRX qui répond ; fréquence, mode et état relus. |
| `Choisir le port du TRX` | Liste des ports série de Chrome ; choisir celui du TRX (FTX-1 : Enhanced COM Port). Le port est retenu **pour chaque modèle**, d'après l'identité USB du câble (fabricant, produit, rang) : en changeant de TRX à distance, la page retrouve le bon port même si Windows a renuméroté les ports COM. **Partager le TRX avec les autres logiciels du PC du club** (log, WSJT-X…) : utilisez **de préférence VSPE (Eterlogic)**, ci-dessous : la page Station parle alors directement au TRX et garde toutes ses fonctions (S-mètre et mesures, filtres, DSP, menus, spectre, passage en émission rapide). **DX Commander fonctionne aussi, mais avec des fonctions en moins.** Installation du PC du club en une fois (0.43.96) : dans le zip « Télécharger l'assistant carte son » de la page Station, double-clic sur **installer-poste-club.cmd** (VSPE, DX Commander, OmniRig si un autre logiciel en a besoin, assistant carte son, relais DX Commander, démarrage avec Windows, menu Démarrer « Remote Station ») ; un logiciel déjà installé : **P = passer** (garder la version installée) ou **E = écraser** (réinstaller par-dessus) — voir le Lisez-moi du zip. **Modèle « DX Commander (DXLab) »** (0.43.92) : la page Station passe par DX Commander, qui pilote le TRX (n'importe quel modèle qu'il connaît) et le partage avec les autres logiciels du PC du club, sans VSPE. Il faut : Commander lancé sur le PC du club, « TCP Network Service » de Commander avec **« Accept commands »** coché (port de base 52000, commandes sur 52002), et le **relais DX Commander** (0.43.95 : programme à part de l'assistant carte son, dans le même zip « Télécharger l'assistant carte son » de la page Station : double-clic sur **installer-poste-club.cmd** ou **installer-dxcommander.cmd** ; si un antivirus comme AVG le bloque, exception pour C:\ProgramData\RemoteStation\rs-dxcommander.ps1). Dans les réglages de la page Station : **Modèle du TRX = DX Commander**, port TCP (52002) et **puissance réglée sur le TRX** (Commander ne la transmet pas : elle sert à refuser l'émission aux opérateurs dont la licence est limitée en dessous), puis « Se connecter à DX Commander ». Ce qui passe par Commander : fréquence, mode, PTT (FT8 / FT4, phonie), donc tous les modes numériques par la carte son. Ce qui ne passe pas : S-mètre et autres mesures, filtres, DSP, menus, réglage de puissance, accord, spectre du TRX, VFO B, SPLIT (coupé : sur un FTX-1, le split de Commander ferait émettre le côté SUB). Sécurité : TRX passé en émission par un autre logiciel → remis en réception ; plus de nouvelles de la page Station pendant 3 s alors que le TRX émet → le relais envoie lui-même le retour en réception à Commander. **Commander n'est pas lancé par la page Station** (Chrome ne peut pas démarrer un programme ; le relais tourne avec le compte système, un Commander lancé par lui serait invisible) : faites-le **démarrer avec Windows** — touche Windows + R, `shell:startup`, Entrée, et copiez dans ce dossier « Démarrage » un raccourci vers DX Commander (ou vers DXLab Launcher, réglé pour démarrer Commander). La page Station réessaie toute seule toutes les 10 s : dès que Commander est ouvert, elle s'y connecte. **Relais version 2** (0.43.96) : avec la version 1, le TRX passait en émission jusqu'à 5 s après le début de la période FT8 et les changements de bande étaient lents (chaque lecture attendait Commander, l'ordre d'émission attendait derrière) ; le relais lit maintenant Commander de son côté et l'émission, la fréquence et le mode partent tout de suite. La page Station signale un relais ancien dans son journal : refaites **installer-poste-club.cmd**. **Délai de DX Commander pour passer en émission** (0.43.97, réglages de la page Station, 800 ms par défaut) : Commander met un moment à faire passer le TRX en émission ; en FT8 / FT4, l'ordre d'émission part d'autant plus tôt pour que le TRX émette avant le début du signal (+0,5 s après le début de la période). Le TRX passe en émission après le début de la période : augmentez ; bien avant : diminuez. **Séquences de Commander au tableau de bord** (0.43.96) : page Station, Réglages, « Séquences de Commander en boutons au tableau de bord », une par ligne `n° = nom` (ex. `3 = ATU` ; n° des « User-defined Controls » de Commander, 1 à 32), puis Enregistrer. Le dashboard montre alors un cadre **DX Commander** avec ces boutons, **seulement quand le modèle DX Commander est choisi** sur la page Station ; ils servent à celui qui a la main, jamais pendant une émission. Ne proposez aucune séquence qui fait émettre ou change la puissance : le serveur ne peut pas contrôler ce qu'elle envoie au TRX. Pour garder toutes les fonctions (mesures, filtres, spectre) avec un TRX connu de la Remote Station, préférez le partage du port par VSPE ci-dessous. **Port CAT partagé avec d'autres logiciels** (0.43.91 : log, DX Commander, WSJT-X… sur le PC du club) — **solution conseillée** : avec **VSPE** (Eterlogic), un **Splitter** par TRX, par exemple COM6 (IC-7300) → COM16, 17, 18, 19 ; la page Station prend un port virtuel (« Eterlogic Virtual Serial Port (COM16) »), chaque autre logiciel le sien (COM17…), **un logiciel par port**. Pièges : la **vitesse** du port source dans le Splitter (« Settings ») doit être celle du TRX (IC-7300 : 115200), sinon le TRX ne répond pas (VSPE : « Envoyé » augmente, « Reçu » reste à 0) ; sur l'IC-7300, laissez « USB SEND » et « USB Keying » sur OFF (un logiciel qui monte DTR / RTS ferait émettre) ; VSPE en administrateur, configuration enregistrée en autostart (Fichier → Autostart). Chrome ne donne pas le nom des ports virtuels : à la réouverture, la page essaie les ports virtuels autorisés et garde celui où ce TRX répond (Icom : son adresse CI-V ; Yaesu : même réponse à « ID; » que lors du choix). Les sécurités de la page Station ne valent que pour ses propres commandes : un autre logiciel sur le port partagé peut envoyer n'importe quelle commande au TRX. Le TRX passé en émission par un autre logiciel est remis en réception par la page Station (sécurité). Données du spectre de l'IC-7300 envoyées aussi aux autres ports : cochez **« Not allowed to block read flow »** sur les ports virtuels des autres logiciels (pas sur celui de la page Station), sinon un logiciel qui ne lit pas son port peut bloquer tout le monde. **CW** : sur l'IC-7300, la page Station envoie le texte au manipulateur du TRX par commandes CAT, qui passent par VSPE comme les autres (macros, texte, manipulateur du dashboard). La manipulation par DTR (« Port de manipulation CW (DTR) ») à travers un port virtuel est déconseillée (retard et irrégularité) ; un logiciel du PC qui manipulerait par DTR demanderait « USB Keying (CW) » sur DTR, et alors n'importe quel logiciel qui monte DTR ferait émettre : laissez-le sur OFF. **OmniRig** : la page Station ne l'utilise pas ; si un autre logiciel du club en a besoin, donnez-lui son propre port virtuel de VSPE (OmniRig et la page Station ne peuvent pas ouvrir le même port). |
| `Libérer le port` | Ferme le port CAT (le TRX n'est plus piloté) et oublie le choix automatique au prochain chargement. |
| `Port de manipulation CW (DTR)…` (FTX-1) | Choisir une fois le **2e port USB** du TRX (« Standard COM Port », pas celui du CAT). La page manipule alors elle-même la CW par la ligne DTR de ce port, au rythme exact des points et des traits, au lieu de passer par la mémoire du manipulateur du TRX. Pendant chaque émission CW, le menu PC KEYING du TRX est mis sur DTR (et RPTT SELECT sur OFF), puis remis sur OFF à la fin. Le port est retenu et rouvert tout seul ; `Ne plus manipuler par DTR` revient à la mémoire du manipulateur. |
| `Tester sans radio (simulation)` | TRX virtuel pour essayer la page et le dashboard sans émettre. |
| **Entrée son** | Carte son du TRX (section ci-dessus). Les alias « Par défaut » et « Communications » sont remplacés par la carte réelle. L'entrée et la sortie son sont retenues **pour chaque modèle** de TRX, comme le port. |
| **Sortie son vers le TRX** + **Niveau d'émission** | Carte son qui reçoit le signal des émissions numériques, et son niveau (1 à 100 %) : réglez-le pour que l'ALC reste faible. « — aucune — » : pas d'émission numérique. |
| **Niveau phonie à distance** | Niveau de la voix des opérateurs (phonie à distance) envoyée par la même sortie son : réglez-le en SSB pour que l'ALC bouge à peine. Le menu « source de modulation » du TRX est mis sur USB tout seul pendant leurs émissions, puis remis (micro du club). |
| Barre de niveau, état de l'audio | La barre bouge avec le son du TRX ; « Audio envoyé aux membres à l'écoute » ou « Audio prêt (personne n'écoute…) ». En orange : « Entrée son muette… » (carte son figée). |
| `Activer l'audio` / `Arrêter l'audio` | Démarre ou arrête la capture du son ; retenu et relancé tout seul au rechargement de la page. |
| `Relancer la carte son du TRX` | Redémarre la carte son USB du TRX par l'assistant (ci-dessous), puis relance l'audio. Grisé si l'assistant n'est pas installé. |
| « Assistant carte son : … » | En marche, ou non installé (avec le lien **Télécharger l'assistant carte son**). Vérifié toutes les minutes. |
| Carte **Commutateur d'antennes** (0.44.80) | Commutateur externe de 6 antennes au plus (section ci-dessous) : type, nombre d'antennes, noms, « réception seule », puis `Enregistrer le commutateur` ; une ligne d'état et un bouton d'essai par antenne. Réglable par tout administrateur de la page Station, même connecté avec le jeton (« Administrateur : STATION ») ; pas de verrou (0.44.81). |
| **Modèle du TRX** | FTX-1, FTDX10, FTDX101D / MP ou IC-7300 ; les administrateurs le changent aussi à distance (section 17). |
| **Jeton de la station**, **Vitesse (bps)**, **Bits de stop** | 🔒 Modifiables seulement par ON6DP et ON4LUC. La vitesse et les bits de stop doivent être ceux du menu CAT du TRX (38400 bps et 1 bit de stop par défaut). |
| `Enregistrer et reconnecter` | Garde les réglages dans ce navigateur et relance la liaison. |
| **Journal** | Tout ce qui se passe : liaison, port, TRX, audio, émissions, relances de la carte son, demandes à distance (rechargement, changement de TRX…). |

### Commutateur d'antennes (0.44.80)

Jusqu'à **6 antennes** sur un commutateur externe. Le dashboard montre alors, dans le cadre **Antenne**, un bouton par antenne pour celui qui a la main. Le serveur refuse le changement pendant une émission, bloque l'émission pendant le changement et après un changement raté, et refuse l'émission sur une antenne marquée « réception seule ». Chaque changement est noté dans le journal d'activité.

| Commutateur | Branchement | Réglages sur la page Station |
|---|---|---|
| **Carte relais USB (LCUS, CH340)** | Carte « LCUS » de 2 à 8 relais sur un port USB du PC du club. Pilotée par la page Station elle-même (Web Serial, 9600 bps), comme le port du TRX : pas d'assistant. | **Câblage des relais** : « 1 relais par antenne » (le relais n met l'antenne n en service ; la nouvelle d'abord, puis les autres coupées) ou « Code binaire sur les relais 1 à 3 » (entrées BCD d'un commutateur : antenne 5 = relais 1 et 3). Puis `Choisir le port de la carte relais…` (souvent « USB-SERIAL CH340 », jamais le port du TRX). La carte rebranchée ou le PC redémarré, la page remet d'elle-même l'antenne en service. |
| **Carte relais réseau** (Tasmota, ESP, carte Ethernet…) | Sur le réseau du club. Appelée par l'**assistant antennes** du PC du club. | **Adresse qui choisit l'antenne**, en http:// avec l'adresse IP en chiffres et `{n}` (1 à 6) ou `{i}` (0 à 5) ; exemple Tasmota : `http://192.168.1.50/cm?cmnd=Backlog%20Power0%200%3BPower{n}%201` (tous les relais coupés, puis le relais n). Facultatif : une adresse appelée juste avant (tout couper). |
| **Antenna Genius 4O3A** (ou un clone qui reprend son protocole) | Sur le réseau du club, port TCP 9007. Par l'**assistant antennes**. | **Adresse IP**, port TCP, **port radio** du TRX (A ou B). `Lire les noms de l'Antenna Genius` reprend ses noms d'antennes. Le choix met le port en manuel (`auto=0 source=MANUAL`) sur l'antenne choisie (RX et TX). Changement refusé si l'Antenna Genius voit le TRX en émission. Un changement fait sur place (ou par son mode automatique) est relu toutes les 30 s environ et suivi au dashboard. |

**Assistant antennes** (carte relais réseau et Antenna Genius seulement) : une page https ne peut ni ouvrir de liaison TCP ni appeler une adresse http du réseau local ; ce petit programme Windows le fait à sa place. Il est dans le zip « Télécharger l'assistant carte son » : `installer-poste-club.cmd` (étape 6) ou `installer-antennes.cmd` → « Assistant antennes installé et en marche (version 1) ». Il n'écoute que sur ce PC (`http://127.0.0.1:18097`), n'obéit qu'à la page Station de remote.op0p.be et ne joint que des adresses IPv4 du réseau local (10.x, 172.16 à 31.x, 192.168.x) écrites en chiffres. Journal : `C:\ProgramData\RemoteStation\rs-antennes.log` ; retrait : `retirer-antennes.cmd`. Si l'antivirus le bloque : exception pour `C:\ProgramData\RemoteStation\rs-antennes.ps1`.

Le **rotor** (orientation d'une antenne directive) n'est pas encore piloté.

### Carte son du TRX figée (plus de BF)

Il arrive que la carte son USB intégrée au TRX se fige en silence : barre de niveau vide sur la page Station, cascade muette (seulement un ronflement tout à gauche), plus rien à l'écoute. Après 45 s de silence avec le TRX connecté, la page Station l'indique en orange, et le dashboard aussi (sous « Activer BF TRX », avec un message aux responsables et à celui qui a la main).

- **Relancer la carte son du TRX** : bouton de la page Station, ou, pour ON6DP et ON4LUC, bouton « Relancer la carte son » de l'alerte du dashboard et menu du TRX (clic sur le voyant de la station). La carte son USB est redémarrée sur le PC du club, comme « Désactiver / Activer » dans le Gestionnaire de périphériques ; le son est coupé une dizaine de secondes, le TRX reste allumé, le port CAT n'est pas touché. Refusé pendant une émission.
- Il faut, une fois, installer sur le PC du club l'**assistant carte son** : lien « Télécharger l'assistant carte son » de la page Station (s'il n'est pas encore installé), décompresser, double-clic sur `installer-poste-club.cmd` (tout le PC du club d'un coup, 0.43.96) ou sur `installer-carte-son.cmd` (l'assistant seul), et accepter la demande d'administrateur. Il démarre avec Windows, n'écoute que sur le PC lui-même (127.0.0.1:18099) et n'obéit qu'à la page Station de remote.op0p.be. La première fois, Chrome peut demander l'accès aux « appareils du réseau local » : Autoriser. La page Station indique « Assistant carte son : en marche ».
- **Relance automatique** : si l'assistant est installé, la page Station relance seule la carte son après 45 s de silence (TRX en réception, jamais pendant une émission), une fois toutes les 10 minutes au plus ; le résultat s'affiche comme pour une relance à la main.
- **Assistant version 2** : à chaque démarrage de Windows, il coupe aussi la **mise en veille USB** (suspension sélective USB du mode d'alimentation, et « Autoriser l'ordinateur à éteindre ce périphérique » sur les concentrateurs USB et les cartes son USB), cause fréquente d'une carte son figée. La page Station indique la version et l'état de la veille USB ; avec la version 1, elle propose de retélécharger l'assistant : refaire une fois `installer-carte-son.cmd`.
- **Assistant version 3** (0.37.175) : quand Windows met la carte son du TRX **en erreur** (« Périphérique USB composite » en erreur, « USB Audio CODEC » disparu du Gestionnaire de périphériques), un simple redémarrage ne suffit pas : l'assistant la **retire et la fait redétecter** (comme « Désinstaller » puis « Rechercher les modifications sur le matériel »). Il **surveille lui-même** cette carte son toutes les 20 s, même page Station fermée, et la répare seul (au plus une fois toutes les 5 min). La ligne « Assistant carte son » de la page Station donne l'état de la carte son du TRX et la dernière réparation. Pour passer en version 3 : retélécharger l'assistant et refaire une fois `installer-carte-son.cmd`.
- **Assistant version 4** (0.37.187) : met aussi l'**horloge de Windows** à l'heure à la milliseconde, comme NetTime (service Windows Time réglé sur be.pool.ntp.org, europe.pool.ntp.org et time.cloudflare.com, interrogés toutes les 1 à 4 minutes), au démarrage, toutes les heures, et à la demande (onglet Synchro, `⟳ Mettre à l'heure`). La ligne « Assistant carte son » de la page Station donne l'écart mesuré. Désinstallez NetTime du PC du club pour éviter deux réglages concurrents.
- **Jamais une autre carte son à la place de celle du TRX** : si la carte son du TRX a disparu de Windows, la page Station ne prend plus le son du PC (« Mixage stéréo », haut-parleurs Realtek…) à sa place ; elle affiche l'alerte « Carte son du TRX absente », demande la réparation à l'assistant et repart seule dès que la carte revient. Une sortie son vers le TRX qui disparaît est fermée (émission numérique refusée) au lieu de partir dans les haut-parleurs du PC. Choisir à la main une carte son du PC affiche un avertissement.
- Si la relance ne suffit pas : éteindre et rallumer le TRX (le FTX-1 ne peut pas être rallumé par CAT).
- **Assistant version 6** (0.43.80) : la mise à l'heure de Windows **saute directement** à la bonne heure (comme NetTime), contrôle toutes les 15 minutes, correction dès 20 ms. Pour l'installer : page Station → lien de téléchargement de l'assistant → décompresser → double-clic sur `installer-carte-son.cmd` (il remplace l'ancien). Puis désinstallez NetTime.

Installation et réglages du serveur : voir le **Guide des administrateurs**, `GUIDE-ADMINISTRATEUR.md` (dépôt du projet ; aussi en anglais, néerlandais et allemand).

<a id="installer"></a>
## 19. Installer Remote Station (Windows ou Linux)

Pour un autre club, une station personnelle ou un serveur de secours. Le programme est le même ; deux façons de l'installer :

|  | Serveur Linux (VPS ou PC) | PC Windows 10 / 11 |
|---|---|---|
| **Pour qui** | **Conseillé pour un club** : accessible de partout en HTTPS, toujours allumé | Station seule, sans VPS, sur le PC à côté du TRX |
| **Fichier** | `remote-station-X.Y.Z.tar.gz` | `RemoteStation-Setup-X.Y.Z.exe` |
| **Mises à jour** | Bouton 🔔 du dashboard (administrateur) | Relancer un installateur plus récent (réglages, comptes et carnet gardés) ; la 🔔 signale la nouvelle version mais ne l'installe pas |
| **HTTPS** | Certificat Let's Encrypt installé tout seul | À prévoir pour un accès par internet (certificat ou tunnel) |

Les fichiers se téléchargent sur GitHub : dépôt **on6dp/Ultimate-Remote**, dossier **releases** (le tableau indique pour chaque version si un installateur Windows existe, avec les empreintes SHA-256).

### Linux : quelle version ?

- **Debian 12 ou 13**, ou **Ubuntu 22.04 ou 24.04 LTS**, en **64 bits Intel / AMD (x86-64)** : VPS ou PC. Ce sont les systèmes prévus par le script d'installation (il utilise `apt`).
- **Node.js** : installé par le script (version 22 si celle du système est trop ancienne). Node.js **22.13 ou plus** pour le carnet en base SQLite.
- Un **nom de site** (enregistrement DNS A, par exemple remote.monclub.be) déjà dirigé vers le serveur : le HTTPS est obligatoire pour le port série et le micro dans Chrome.
- **Raspberry Pi et autres ARM** : déconseillé. Le serveur démarre, mais sans les programmes natifs : FT8 / FT4 avec le décodeur de secours (moins sensible), ni JT65, ni JTTY, ni SSTV numérique (DRM).

### Linux : installation

1. Copier l'archive `remote-station-X.Y.Z.tar.gz` sur le serveur, dans votre dossier personnel (WinSCP depuis Windows).
2. Dans un terminal (PuTTY), une commande à la fois : `sudo tar -xzf ~/remote-station-X.Y.Z.tar.gz -C /opt` `sudo bash /opt/remote-station/deploy/install.sh --domaine remote.monclub.be --email vous@exemple.be --admin VOTREINDICATIF --sauvegarde 03:30`
3. Le script installe Node.js, nginx et le certificat HTTPS, crée le service, le jeton de la station (jamais affiché), le premier administrateur (mot de passe demandé) et la sauvegarde quotidienne, puis vérifie que le serveur répond.
4. Ouvrir **https://remote.monclub.be**, se connecter, puis régler le nom du club, l'indicatif et le locator de la station (guide des administrateurs, section 5).

Relancé sur un serveur existant, le script fait une simple mise à jour et ne supprime rien. Ensuite, les mises à jour se font avec la 🔔.

### Windows 10 / 11 : installation

- **Windows 10 ou 11, 64 bits**. Double-clic sur `RemoteStation-Setup-X.Y.Z.exe` et accepter la demande d'administrateur. Windows peut afficher « Windows a protégé votre ordinateur » (installateur non signé) : **Informations complémentaires** → **Exécuter quand même**.
- Cocher les parties voulues :
   - **PC du club** : raccourcis de la page Station et du dashboard, page Station au démarrage de Windows, pas de mise en veille (section 18) ;
   - **Serveur Remote Station** : seulement sans VPS. Service Windows sur le port 9000 ; **Node.js 20 ou plus** nécessaire (l'installateur propose de l'installer ; 22.13 ou plus conseillé). Sur ce PC : **http://localhost:9000**. Depuis internet : rediriger le port du routeur et passer en HTTPS (certificat dans `config.json` ou tunnel, par exemple Cloudflare Tunnel) ;
   - **Agent LoTW** : sur le PC qui a TQSL et le certificat LoTW (section 14.4). Avant : le certificat et un **lieu de station** pour chaque indicatif dans TQSL. Après : carnet → Synchronisation ▾ → Synchronisation LoTW… → le cadre bleu **« LoTW pour … : ce qu'il faut »** montre ce qui est prêt (✓) et ce qui manque (✗). Pas d'Agent : l'envoi par TQSL à la main ou par QRZ.com reste possible, et le carnet voit quand même ✓ et ★ (identifiant du site LoTW).
- Menu Démarrer → **Remote Station** : ajouter un membre, jeton de la station, configuration, redémarrer le serveur, journaux.
- Détails : fichier `LISEZMOI-WINDOWS.txt` installé avec le programme.

**Ce qui fonctionne sous Windows** : tout, comme sous Linux (FT8 avec le moteur de WSJT-X, JT65, JTTY, SSTV analogique). **SSTV numérique (DRM)** : depuis la 0.43.63, avec un installateur Windows de cette version ou plus récent ; sinon le bouton `Numérique` de l'onglet SSTV est grisé.
