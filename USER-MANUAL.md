<!-- Fichier produit par native/manual2md.js à partir de public/help.html : modifier la page HTML, puis relancer le script. -->

# Ultimate Remote — user manual

*Online version: **HELP** button on the dashboard or https://remote.op0p.be/help — [version française](MANUEL.md)*

- [1. Before you start](#intro)
- [2. Short glossary](#lexique)
- [3. Logging in](#connexion)
- [4. Guided first steps](#premiers)
   - [4.1 Listening to a band](#p-ecoute)
   - [4.2 A phone QSO (SSB) with your own microphone](#p-phonie)
   - [4.3 An FT8 QSO](#p-ft8)
   - [4.4 Logging the QSO](#p-log)
- [5. The screen at a glance](#ecran)
- [6. Taking and handing over control](#main)
- [7. Operating the TRX](#trx)
   - [7.1 The VFO displays](#vfo)
   - [7.2 Step row and bands](#step)
   - [7.3 Left column](#gauche)
   - [7.4 Right column](#droite)
   - [7.5 Operating SPLIT](#split)
- [8. Listening](#ecoute)
- [9. Transmitting and safety](#emission)
   - [9.1 Phone and contests: TRX SSB](#ssbcontest)
- [10. Operators and chat](#operateurs)
- [11. Layout and separate windows](#disposition)
   - [11.1 TRX front panels](#face)
   - [11.2 SDR page (like SmartSDR)](#sdr)
- [12. Digital modes](#numeriques)
   - [12.1 FT8 · FT4 · FT2](#ft8)
   - [12.2 JT65 and MSK144](#jt65)
   - [12.3 RTTY](#rtty)
   - [12.4 WSPR](#wspr)
   - [12.5 JTTY](#jtty)
   - [12.6 CW](#cw)
   - [12.7 SSTV](#sstv)
   - [12.8 Synchro](#synchro)
   - [12.9 QO-100](#qo100)
   - [12.10 FreeDV](#freedv)
   - [12.11 FreeDATA](#freedata)
- [13. Correspondent, macros and tags](#messages)
- [14. Logbooks (station logbook)](#logs)
   - [14.1 Logging a QSO](#l-fiche)
   - [14.2 The QSO list](#l-liste)
   - [14.3 Exporting](#l-export)
   - [14.4 Synchronisation (LoTW, eQSL, Club Log, QRZ)](#l-sync)
   - [14.4 bis Step by step: set up and check each service](#l-sync-pas)
   - [14.4 ter Step by step: the LoTW Agent (LoTW and your PC logbook)](#l-agent-pas)
   - [14.5 Configuration](#l-config)
   - [14.6 Network: shared log and multi-station contests](#l-net)
- [15. Keyboard shortcuts](#clavier)
- [16. Common problems](#problemes)
- [17. For administrators](#admin)
- [18. The station PC (Station page)](#club)
- [19. Installing Remote Station (Windows or Linux)](#installer)

> [!NOTE]
> The dashboard runs in **Google Chrome** or **Microsoft Edge**, on a PC, Mac, tablet or phone. It is designed for a **1920 × 1080** screen or larger; on a smaller screen, the panels stack one below the other. Button and field names are quoted as they appear in the interface, in the language chosen with the 🌐 button. After a server update, press `Ctrl` + `F5` to reload the page.

<a id="intro"></a>
## 1. Before you start

The **Remote Station** lets authorised operators use the **station transceiver (TRX)** from home, with nothing more than a web browser. The TRX (a Yaesu FTX-1 with its SPA-1 amplifier, or depending on the setup an FTDX10, an FT-710, an FTDX101D / MP or an IC-7300, FTDX5000 or IC-7760) is at the station, connected to a PC. That PC is linked over the internet to the server **Ultimate Remote** server, and that server is what you open in your browser.

1. You click a button on the dashboard (for example "20M").
2. The server passes the command on to the station PC.
3. The station PC sends the command to the TRX over its USB cable (the "CAT link").
4. The TRX changes band, and every connected member sees the new frequency.

The receiver audio travels the other way: it arrives in your browser, and the digital modes (FT8, RTTY, CW…) are decoded on the server.

> [!TIP]
> **The golden rules**
> - **Only one person operates** the TRX at a time: the one who "has control". Everybody else watches and listens.
> - **Everything you set acts on the real station TRX**, for everybody. If you are not sure about a setting, leave it as it is.
> - After a band change, always do a `TUNE` before transmitting (antenna tuning).
> - Respect your licence: authorised bands and power. The server checks this anyway.
> - When you leave, **release control** and switch SPLIT off if you used it.

<a id="lexique"></a>
## 2. Short glossary

Words that come up often in this manual and on the screen.

| Word | Meaning |
|---|---|
| TRX | Transceiver: the station's transmitter-receiver. |
| Having control (« avoir la main ») | Being the operator who is driving the TRX right now. Without control you can watch and listen, but not change settings or transmit. |
| VFO | The "tuning knob" of the TRX. There are two, **A** and **B** (on the FTX-1: **MAIN** and **SUB**), each with its own frequency and mode. |
| MAIN / SUB | The two receivers of the FTX-1. MAIN corresponds to VFO A, SUB to VFO B. The "active side" is the one you listen to and adjust. |
| PTT | Push To Talk: the button that keys the TRX into transmit for as long as you hold it. |
| CAT | The USB cable link between the station PC and the TRX, used to control it. |
| BF (AF) | Audio frequency ("basse fréquence" in French): the sound coming out of the receiver (what you hear, and what the decoder analyses). |
| Mode | The way of transmitting: **LSB / USB** (SSB, phone on HF), **CW** (Morse), **AM**, **FM**, **DATA-U** (digital modes through the TRX sound card), **RTTY**… |
| SSB (BLU) | Single sideband ("BLU" in French): phone on HF. LSB below 10 MHz, USB above. |
| Band | A frequency range: 80 m, 40 m, 20 m… (the smaller the number, the higher the frequency). |
| SWR (ROS) | Standing wave ratio ("ROS" in French): shows whether the antenna is properly matched. 1.0 is perfect, up to 1.5 is very good, above 2.5 transmission is cut. |
| TUNE / tuner | The tuner (antenna tuning unit) matches the antenna to the frequency. TUNE starts the tuning: the TRX sends a carrier for a few seconds. |
| ALC | Indicator showing whether the transmitter is being "driven" too hard. In digital modes, ALC must stay very low. |
| S-meter | Shows the strength of the received signal, from S1 (very weak) to S9, then S9+10, +20… dB (very strong). |
| Filter / BW | Width of the listening "window". Narrower = less noise and fewer neighbouring stations, but you must be tuned accurately. |
| SPLIT | Listening on one frequency and transmitting on another (for DX expeditions). |
| RIT / XIT | A small offset of the receive frequency (RIT) or transmit frequency (XIT), without touching the VFO. |
| Waterfall (« cascade ») | The scrolling picture in the digital-mode tabs: each coloured trace is a signal; the brighter or redder it is, the stronger. |
| QSO | A radio contact between two stations. |
| Correspondent (« Correspondant ») | The station you are making the QSO with (DX for short). |
| Report / RST | The signal report exchanged: **59** or **599** in phone / CW / RTTY, a number of **dB** (−15, +03…) in FT8. |
| Locator | Position as a Maidenhead grid square (e.g. JO20 for the Liège area). |
| TX call | The callsign under which digital transmissions go out and under which the QSO is logged: one of the station's or your own. |
| UTC | Universal time, used in radio (Belgian time − 1 h in winter, − 2 h in summer). |
| ADIF | Standard file format for exchanging QSOs between logging programs (.adi). |
| LoTW, eQSL, Club Log, QRZ | Websites to which you upload your QSOs to get confirmations (electronic QSLs) and awards. |
| DXCC | The official list of amateur-radio "countries" (entities). The prefix (ON, F, DL…) tells you the country of a callsign. |

<a id="connexion"></a>
## 3. Logging in

1. Open your station's address (given by its administrator) in Chrome or Edge.
2. Enter **your callsign** and **your password** (given by a station administrator), then click `Se connecter` (log in).
3. The browser stays logged in for **7 days**: when you reload the page, you go straight back to the dashboard.
4. `Déconnexion` (log out, top right) ends the session and forgets the browser: do this on a PC that is not yours.

- **Who can log in** (0.44.49): any radio amateur in the world, with **their callsign** as login (ON4ABC, F4ABC, DL1ABC, K1ABC…), and Belgian listeners (ONL…). No free-form logins: BONJOUR, ADMIN, ROOT… are refused. Everyone transmits in accordance with the licence of their own country. Accounts are still created by an administrator of the station.
- **Listener** callsigns (ONL…) can see and hear everything, but cannot transmit or change the power.
- After **15 minutes without any action**, you are logged out. A warning appears one minute before, with a `Rester connecté` (stay logged in) button. This never happens during a transmission.
- The `HELP` button at the top right opens this manual in a new tab.

<a id="premiers"></a>
## 4. Guided first steps

Four "recipes" to get started. Each button is described in detail further on (sections 7 to 14).

<a id="p-ecoute"></a>
### 4.1 Listening to a band

1. On the right, **RX audio** panel: click `🔊 Activer BF TRX` (listen to the TRX). Set the **Volume** slider just below (it only affects you).
2. To change band or frequency you must **have control**: click `Prendre la main` (take control) at the top (if nobody has it).
3. Click a band, for example `40M`, in the band row below the VFOs.
4. Choose the mode in the **Mode** panel on the left: `LSB` for phone on 40 m, `USB` on 20 m and above.
5. Tune the frequency: put the mouse over the digits of **VFO A** and use the **mouse wheel**. Each digit is set separately; the digit under the mouse goes up or down.
6. A station too strong? Lower the **RF GAIN** (RF front end panel) or switch `ATT` on. Lots of noise? Try `DNR` (noise reduction).

<a id="p-phonie"></a>
### 4.2 A phone QSO (SSB) with your own microphone

Your microphone (PC microphone, headset, USB microphone…) is sent to the TRX while you hold PTT: this is **remote phone**. It works in **LSB / USB** (and AM / FM on the FTX-1 and IC-7300). A headset gives the best result (no feedback, voice close to the microphone).

1. Take control, choose the band and LSB or USB. Afterwards, at each band change, the dashboard automatically sets **LSB below 10 MHz** and **USB above** (USB on 60 m); DATA, CW, AM and FM are left alone.
2. Open the **TRX SSB** page (`SSB` tab of the dashboard MODES row, or the front-panel SSB button); the microphone opens by itself (**SSB configuration** line; it only goes to the TRX with PTT). The first time, Chrome asks for microphone access: **Allow** (if access was refused, the `MICRO` button comes back to retry). Pick your microphone in the list if there are several.
3. The dashboard **recognises the type of microphone** from its name (headset, USB studio microphone, webcam, Bluetooth, built-in PC microphone…) and proposes a matching equaliser setting. Speak: the level bar must stay in the **green**, never in the red (**SAT**).
4. `MICRO EQ`: low cut, three adjustable bands (frequency, level, width), high cut, microphone gain, noise reduction. Listen to yourself **on headphones** with `🎧 MONITORING` (**Volume** slider just below), then `Enregistrer pour ce micro`: these settings come back automatically whenever you use this microphone, on any PC.
5. **Accord** panel: `TUNE`, then check the **SWR** and the **power**.
6. Make sure the frequency is clear, then hold `PTT` (or the `Space` bar) and **speak when the TX lamp turns red** (about half a second on the first press, immediately on the following ones). Release to listen: while you speak, the TRX audio is muted on your side.

> [!NOTE]
> At the station, the Station page switches the TRX “modulation source” menu to USB just before your transmission, and puts it back 20 s after your last transmission or as soon as you release control: the station microphone works again. The level of your voice at the TRX input is set on the Station page (“Niveau phonie à distance”): the ALC should barely move.

> [!NOTE]
> **Choppy or robotic voice on air** (fixed in 0.43.70): the Station page now plays remote voice and voice memories with a **continuous player** (no more joins every 20 ms) and a 0.15 s **queue** that grows by itself (0.6 s at most) if the sound arrives in bursts: one short silence instead of a choppy voice. Voice memories are sent 0.5 s ahead. If the sound still arrived in bursts, a message says so at the end of the transmission (number of gaps, queue reached). **Reload the Station page at the station** to benefit. During a voice memory, your microphone is no longer mixed into it.

**TRX equaliser** (FTX-1, FTDX10, FT-710, FTDX101): `TRX EQ` button in the same panel. These are the TRX's own PRMTRC EQ1 to EQ3 menus (PROC off, then PROC on). Take control, `Lire le TRX`, adjust, `Essayer sur le TRX`, then `Enregistrer mon profil`: your profile is put on the TRX whenever you take control, and the station setting is restored when you release it. Administrators can save the station setting.

<a id="p-ft8"></a>
### 4.3 An FT8 QSO

FT8 is the easiest mode to use remotely: everything is done with the mouse and the dashboard handles the sequence just like WSJT-X.

1. Take control. In the top bar, right of **LOG OUT** (0.44.34; on a narrower screen: right of 👁 FOLLOW THE OPERATOR), choose the **TX call**: one of the station's callsigns or your own. An operator with other personal callsigns sees them too in his list, and only he does (0.43.73): set by an administrator on the server (administrators' guide).
2. `FT8 · FT4 · FT2` tab in the centre, `FT8` button, then choose a band in the frequency list (e.g. "14.074 · 20m"). The TRX goes there by itself, in DATA-U.
3. Do a `TUNE` (Accord panel), then set a reasonable power (20 to 40 W is plenty for FT8).
4. Wait one or two 15 s periods: the stations heard appear in **Activité de bande** (band activity). **CQ** calls are in green.
5. **To answer a CQ**: click the station's **callsign** (dotted underline) or double-click its line. The TRX sends your call at the start of the next period.
6. Let it run: the **sequence advances by itself** (report, R-report, RR73, 73). The bar below the lists is red while transmitting, green while receiving.
7. As soon as the correspondent sends RR73, the **« Enregistrer le QSO »** (log the QSO) form opens already filled in: check it and save.
8. To call CQ yourself: click `Tx6` (CQ). When a station answers, double-click its message: the QSO then runs by itself.
9. To stop everything: `■ Arrêter` (stop) (or the `Space` bar).

<a id="p-log"></a>
### 4.4 Logging the QSO

1. After a digital QSO, the form opens by itself (FT8) or with the `Log QSO` button (JTTY, CW; also on the tab row, right of Logbooks); in RTTY, `LOG ↵` on the QSO line logs it at once.
2. For a phone QSO: `LOGS` tab, type the callsign (the UTC time fills in by itself), click `⇩ TRX` (take from the TRX) to copy the frequency and mode, then complete the reports.
3. `Enregistrer le QSO` (save the QSO) (or `Enter`). The QSO appears in the list. Under a station callsign, it is also uploaded to the online logbooks if the administrators have set that up.
4. To get your QSOs into your own logging program: **Import/Export ▾ → Mes QSO (.adi)** (Export → My QSOs).

<a id="ecran"></a>
## 5. The screen at a glance

### Top bar

The top banner buttons, the panel tabs and the logbook bar all share the same format (32 px high, rounded corners, capital letters). The `⏱` countdown is left of the `👥 n` button.

| Item | What it is | What it does |
|---|---|---|
| `● Serveur` | Link lamp between your browser and the server. | Green = connected. Red or grey: check your internet connection; the page reconnects by itself. |
| `● Station` | Lamp of the Station page on the station PC. | Green = the station PC is online. For administrators, a click opens the TRX menu (section 17). |
| `● FTDX5000` | The transceiver in use (FTX-1, FTDX10, FT-710, FTDX101D / MP, FTDX5000, IC-7300 or IC-7760). The list of transceivers is in the **Station** menu (administrators). | Green = the TRX answers over CAT; red = the TRX is transmitting. |
| Box in the centre (navy blue) | Logo, station name and place. The station callsigns are in the browser tab title. | — |
| `👥 n` | Number of members online. | Opens the **Opérateurs** (operators) panel: who is there, who has control, chat (section 10). A red dot means a new message. |
| Your callsign | The account you are logged in with. | — |
| Two boxes `UTC` · day | UTC time (cyan box, as used in the log, to the second) and the UTC date with the weekday. No more local time (0.44.27). | — |
| Name and version (e.g. « Ultimate Remote V.0.44.27 », 0.44.27) | Version of Remote Station installed on this server: to compare with another station, or to give when reporting a problem. **Administrators**: clicking it checks GitHub for a new version at once (« à jour », or the 🔔 Mise à jour button appears). Otherwise the server checks by itself every 15 minutes, and whenever an administrator logs in. | — |
| `Prendre la main` / `Libérer la main` | Large control button (take control / release control), coloured by state: gently pulsing **green** = control is free; **orange** = you have control; **amber** (administrator) = « Reprendre la main » (take control back) from whoever has it; **grey** = another member has control. | You become the operator, or you give control back (section 6). |
| `DX Cluster ▾` | Links the TRX to one of the station's DX clusters (logbook bar, just left of 🏆 Diplômes, 0.44.29; the menu opens upwards when there is not enough room below). | Click: choose **dx.op0p.be** (Ultimate Cluster) or **cluster.op0p.be** (CC-Cluster OP0P), opened in its own window (put it on the 2nd screen); if already open, its window comes to the front. DX CLUSTER in green = a cluster in this browser is connected (« ● relié » in the menu with control; without control « ● ouvert, prenez la main »: its spots tune the TRX only with control); yellow = no cluster open. One way only: the link is opened from the dashboard (logged-in member); from the cluster page nothing opens or drives the dashboard on its own. |
| `DX Cluster ▾` menu: « Vos spots… votre cluster telnet » | Below the two web clusters, the list of telnet clusters (as in VE7CC's CC Cluster): over 200 clusters, Belgian ones first; the **Chercher** (search) box filters the list (callsign, prefix such as ON, DL, W…, or address). Each member picks **their own** cluster for **their own** spots (band map, mode pages); green ● = the one in use. The server keeps the choice for your callsign. | Default: the station cluster. Spots you send always go to the station cluster. |
| Click on a spot of dx.op0p.be / cluster.op0p.be | The TRX tunes to the station. | Open the cluster in another window (2nd screen) **of the same browser** as the dashboard. Click a spot: FT8 / FT4 / FT2, JT65, JTTY, WSPR → the mode's tab opens, VFO A goes to the calling frequency and receive onto the signal; RTTY → RTTY tab, transmit decoder on the signal; CW → CW tab, VFO on the station (CW-L below 10 MHz, CW-U above); phone (SSB, AM, FM) → chosen VFO (A or B) and mode (LSB below 10 MHz, USB above). The callsign goes into Correspondant. You must have control; refused while transmitting. The cluster site must be allowed (`qsyOrigins` in config.json) and served over https. A **Remote Station DX Cluster** badge (shown only to members already logged in to the dashboard in this browser), at the top of the Alert / Show Only / Hide column on dx.op0p.be, bottom right elsewhere (or inside an element `id="rs-qsy-badge"` of the page): DX CLUSTER in green = dashboard open with control, **orange** = dashboard open without control, red = no dashboard; after a click it says « TRX calé sur le spot » (TRX tuned) or what is missing. |
| `Auto 100 %` | Dashboard size. | **Auto** (recommended): the dashboard is designed for a 1920 × 1080 screen; on a larger screen it is enlarged in the same proportion to fill the screen, without moving anything (2560 × 1440: about 130 %; 4K 3840 × 2160: 200 %). The **height** decides: a very wide screen only 1080 high (2560 × 1080) stays at 100 %, the extra width widens the waterfall and windows. The top of the menu shows the PC's screen and the size chosen by Auto. If Windows already enlarges the display (Settings › Display › Scale, often 125 % or 150 % on a 2560 × 1440 or 4K screen), Auto takes it into account and only adds the rest: 125 % × 105 % ≈ 131 %, the same size as a 2560 × 1440 screen at 100 % with Auto at 133 %. The menu also lets you choose the size yourself, from **50 % to 200 %**: below 100 % everything is smaller and you see more (useful on a laptop); sizes larger than the screen (in grey) are still allowed, but the layout gets tighter and some columns scroll. Setting kept in this browser. On a screen smaller than 1920, the layout already adapts by itself; Chrome's `Ctrl` + `−` can help. **Mode pages** (0.43.43): the CW, SSB and digital mode pages, the large logbook and the Propagation page follow the same setting, immediately, even if already open (same browser). |
| `HELP` | The manual. | Opens this page (French or English depending on your browser). |
| `Déconnexion` | End of session (log out). | Ends the session and forgets this browser. |

### The screen areas

1. **Left column**: Antenne (antenna), RF front end (receive), Mode, Filtres (filters), Station meters (measurements).
2. **Centre, top**: the two VFO displays (A / MAIN and B / SUB), the **Step** row (tuning step, VFO choice, SPLIT…) and the **band** row.
3. **Centre, bottom**: the tab row (no title above it): the **MODES** label (yellow frame), then FT8 · FT4 · FT2, SSB, RTTY, WSPR, JT65, JTTY, CW, SSTV (a mode tab opens that mode's page: TRX SSB, TRX CW, or TRX DIGI on that mode, with a title band at the top like the SSB page: TX call, then the page name for the tab, e.g. "ON4ABC - FT8/FT4/FT2", "ON4ABC - RTTY", "ON4ABC - WSPR" (TX call, dash, mode; since 0.43.8)… The window no longer has mode tabs (the mode is chosen in the dashboard): in their place, like the SSB page, `SYNCHRO` (click again: back to the mode), **TX CALL**, the **frequency of the chosen VFO** (the page's TX VFO in dual receive, pink for VFO-B), the mode (orange if unsuitable: DATA expected in FT8, CW in CW…), then, as at the top of the dashboard, **👥 number of connected members** (list on hover), your call and the control button (`PRENDRE LA MAIN` / `LIBÉRER LA MAIN` / "Main : call") — the same on the TRX SSB and TRX CW pages —, then the audio / decoding status and the UTC time, just left of "RETOUR"; each window — TRX SSB, TRX CW, TRX DIGI, logbook — reopens **at the place and size** it had when closed (TRX DIGI also stretches down to the bottom of the screen: taller message lists and band maps), and scrolls with the wheel when taller than the screen), then Logbooks (the dashboard opens on the **logbook**, which stays shown while the modes are in their own pages), the `Log QSO` button and Synchro.
4. **Propagation page** (**PROPAGATION** button right of **LOG QSO**, 0.44.40; from 0.44.30 to 0.44.39 it was in the centre of the dashboard): the page opens in its own window (for a 2nd screen; it reopens at the same place, a new click brings it to the front) and goes through the dashboard connection (cluster spots for openings, bars and VHF; callsign or prefix lookup for the path forecast). Opened on its own (bookmark), it shows indices and calculations, without spots; a locator can always be typed. At the top: the Ultimate Remote card (UTC time, date) on the left, the title in the centre (0.44.41). The dashboard opens on the logbook (0.44.39). Content: instead of the station log, everything about propagation, computed for **your locator** (**LOCATOR** box at the top, kept in this browser; empty = your station). **Indices**: solar flux, Kp, sun at your locator (sunrise, sunset, grey line), MUF of the ionosonde nearest to you, A index, X-rays, Bz / Bt, solar wind, NOAA scales, noise, sunspots, protons, aurora. **HF bands from your locator**: for each band from 160 m to 6 m, **F2 3,000 km** (open below 85 % of the MUF, marginal, closed; « absorbed by day » for the low bands in full daylight), **NVIS** (short range, below foF2), the **hamqsl** forecast for day or night at your place, and the **openings heard near you**: per continent (EU, NA, SA, AF, AS, OC, AN), the number of different stations spotted in the last 30 minutes by spotters within 2,000 km of your locator (the greener, the more). **Map**: night and grey line, your locator (star), one- and two-hop F2 circles (3,000 and 6,000 km), MUF of every up-to-date ionosonde (colour by MUF, hover: foF2, age of the measurement). **Charts**: Kp of the last hours and over 7 days, solar flux and sunspots, max MUF, max Kp and A index day by day. **VHF and ionosphere**: aurora, sporadic E, foF2, MUF, M(3000)F2 factor, geomagnetic field, noise. **Images** (refreshed every quarter of an hour, loaded from their sites): the Sun (NASA SDO, 193 Å and sunspots in visible light), aurora (NOAA); an image that does not come hides its box (0.44.35; the D-RAP HF absorption, never shown, is removed). « F2 » and « NVIS » are a simple estimate from the nearest ionosonde; « Propagation page ↗ » opens the full page. **HF path forecast** (0.44.31): **TO** box (a locator such as FN42, a callsign or a prefix such as W, VK, ZS) or one of the destination buttons (W1, W6, PY, ZS, JA, VK, ZL, UA9). For each UTC hour today: the path **MUF** (green), the **FOT** (85 % of the MUF, dashed blue) and the estimated **LUF** (red), then a band-by-hour grid: **green** = recommended band (between LUF and FOT), **orange** = possible (between FOT and MUF, or just below the LUF); the yellow column is the current hour. Above: distance, azimuth (and long path), number of F2 hops, sunrise and sunset at both ends. It is an **estimate** (not VOACAP): foF2 from the sunspot number and the sun elevation at the reflection points, corrected with the nearest real ionosonde when there is one, M factor from the hop geometry. **VHF near you**: 6 m, 4 m, 2 m, 70 cm and 23 cm spots from the last hour whose DX or spotter is within 1,200 km of your locator, with the distance (read from the locators in the comments, e.g. JO20<ES>IN83) and the propagation mode (ES, TROPO, MS, AURORA, EME… as given by the spotter, otherwise « ES ? » or « TROPO ? » from the distance). Links to William Hepburn's tropo forecast and the DXMaps map. **Moon**: position from your locator (azimuth, elevation, visible or not), rise and set, phase, distance, EME path loss at 144, 432 and 1296 MHz and the difference from perigee. **Meteor showers**: the next showers (peak, ZHR, « active » during the shower) for meteor scatter (MSK144). The browser tab title starts with **Ultimate Remote** on every page (0.44.31). **Bands from JO20** (0.44.33, the first 4 characters of your locator): one bar per band, from 160 m to 6 m. **Now** button: from real DX cluster spots (skimmers included) of the last 15 minutes between your area (within 2,000 km) and the rest of the world, both ways (what stations near you hear, and stations near you heard far away): **Wide** (at least 3 continents and 6,000 km), **Open** (3,000 km or more), **Fair**, **Weak**, **Quiet** (no spots, which does not mean the band is closed); the bar height follows the number of stations and the distance, hovering gives the details. **Forecast to DX** button: for the current hour, to the destination chosen in the path forecast (TO box): **Excellent** or **Good** (between LUF and FOT, best near the FOT), **Possible** (between FOT and MUF), **Weak** (just below the LUF), **Closed**. Cyan = open, yellow = fair, grey = nothing. The chosen button is kept in this browser. **Layout** (0.44.32): the boxes fit together like a brick wall, each as tall as its content, with no gaps: the indices on two balanced rows, then bands and map side by side, the path forecast and VHF, then the Moon, meteor showers, charts and images. The band-by-hour grid uses the full width of its box.
5. **🌐 Language** (0.44.19): button just left of `👁 SUIVRE L'OPÉRATEUR` (dashboard, modes page, TRX SSB, CW and FreeDV pages, front panel; in the dashboard and the front panel: just right of your callsign, 0.44.29). Choice of **Français**, **English**, **Nederlands**, **Deutsch**, **Español**, **Italiano**. The choice is kept in this browser and followed at once by every open page; HELP then opens this English help. **First step**: buttons, labels, menus, column titles and the example texts of the boxes are translated; tooltips (on hover) and messages stay in French for now. Data (callsigns, decoded messages, logbook) is never translated. Dictionary: `tools/i18n/*.tsv` (one line per text: French, then the 5 languages), to complete then `python3 tools/i18n/build.py`. **0.44.42**: also translated: the AF spectrum hint, the DX Cluster menu, the transceiver settings (NB level, DNR level, Contour freq, APF freq, Preamp…), the digital mode notes and the whole « Online logbook configuration » window; the Synchronisation ▾ menu widens to keep each entry on one line. « Antenne » is the right word in Dutch and German. **0.44.43**: **tooltips** (the small text shown when the mouse rests on a button) are translated too: dashboard, VFOs, voice, key, propagation, logbook and digital mode pages. Logbook column titles are larger, and a column is never narrower than its title. **0.44.44**: also translated: titles that were still in English in the French version (Station meters, RF front end, RF gain, IF shift, Step, Logbooks, Log QSO…) and the tooltips of the DX map, the TRX CW, TRX SSB and FreeDV pages, the front panel and the Station page.
6. **Top band** (0.44.23): a single line — 👥, your callsign, 🌐 the language (0.44.29), PRENDRE LA MAIN, DÉCONNEXION, `👁 Suivre l'opérateur` (follow the operator), then STATS, size, FENÊTRE, INSTALLER and HELP on the right; if the window is too narrow, this group moves to a 2nd line.
7. **Right column**: RX audio (listening), DSP (noise reduction), Accord (tuner), TX (PTT and power).
8. Under the tabs: the **QSO** line (the station worked, its reports and the TX call — only one TX CALL, in the top bar right of LOG OUT (0.44.34; the SYNCHRO button is no longer on the dashboard: it is on the TRX DIGI page); 0.44.7: the second, empty « TX CALL » that could appear below the tabs is gone), in the mode tabs and Synchro; it is hidden in the **Modes** and **Logbooks** tabs, where the logbook form (DÉTAILS QSO) has the call and reports. The **TX call** is on the tab row, right of SYNCHRO.

- **Fold a panel**: click its title (for example "DSP"); a second click opens it again. Your choice is remembered.
- **Separate window**: the `⧉` button of a panel opens it in its own window (section 11).
- Below the band row, a message line shows confirmations and refusals (« Prenez la main… » (take control…), « PTT refusé : … » (PTT refused)).

<a id="main"></a>
## 6. Taking and handing over control

- Only one person **has control** (operates the TRX); everybody sees and hears the same thing.
- `Prendre la main` (take control, top bar): possible if nobody has it. The button then becomes `Libérer la main` (release control).
- If someone already has it: open the `👥` panel and click `Demander la main à …` (request control from …). The operator receives the request (their panel opens) and can click `Passer la main à …` (hand control to …). You can also send them a message in the chat.
- **Fairness**: if the operator has had control for **45 min** and another member has requested it (request valid 15 min), the operator is warned; control passes to the requester **2 min** later, never in the middle of a transmission (at its end). With no pending request, you can keep control as long as you are active (released after 15 min without any action).
- **🔔 Mise à jour X.Y.Z** (administrators, top right, yellow button with a ringing bell): a new Remote Station version is published. Click: what is new, then `Installer maintenant` — the VPS downloads the official release, checks its fingerprint and installs it (station off for about one minute, members warned); then Ctrl+F5. The very first time, update by hand (see the admin guide).
- **📊 STATS** (administrators, top right): usage statistics page — **per operator** (time with control and time connected, transmitting, sessions, days, QSOs, bands and modes), **per callsign** (TX call transmitted under: the station's callsigns, one's own… — time with control under that TX call (recorded since 0.42.32), transmitting, number of QSOs, days, **operators** who used it with their QSO count, bands and modes of the QSOs, last QSO; with an operator chosen: only his QSOs), chart per day, weekday × hour map (Belgian time), session log (who, when, how long, bands, modes, TRX), CSV export for Excel; period and callsign to choose. Recorded minute by minute in `logs/usage-YYYY-MM.jsonl`; before this version, durations estimated from the control log.
- **One account, one operator**: your account can be open in several tabs or on several devices **on the same network** (same internet address). A login from **another address** closes the sessions open elsewhere (they will have to type the password again) and administrators are told: do not lend your account.
- **Countdown**: left of the `👥 n` connected-members button, `⏱ 14:58` gives the time left before control is released (and the session closed) without any action; each setting or transmission resets it to 15 min; orange under 2 min, « ⏱ en émission » during a transmission, « ⏱ TX auto FT » while FT automatic transmit is on (TX enabled, CQ, GUET), even on receive between two transmissions (0.43.82), « ⏱ CW en cours » while CW is being sent. When a member is waiting for control (fairness), it turns into a red badge `⏱ main → ON4XXX dans 1:45`.
- **When you leave**, click `Libérer la main`. With no action for **15 minutes**, control is released automatically.
- The top-bar button shows `Main occupée` (control taken) when someone else has it, and `Prendre la main ici` (take control here) if you already have it in another tab or another browser. An administrator sees `Reprendre la main` (take back control): they can take it back if needed, after confirmation.
- Without control, the commands are greyed out and a message reminds you « Prenez la main » (take control).
- **Following the operator** (for remote training): `👁 Suivre` (follow) button just after the digital-mode tabs. When on (green), your screen shows the same tab as the operator in control (RTTY, FT8, CW…) and changes along with them. Clicking another tab yourself stops following; a click on `👁 Suivre` starts it again. This button is not shown to the operator in control. It switches on **by itself** when you arrive while another member has control, and each time another member takes control afterwards.

<a id="trx"></a>
## 7. Operating the TRX

All the commands in this section require **having control**, except listening and the volume. They act on the real station TRX and everybody sees the result. Some exist on only one TRX: they are greyed out or absent on the others. When a button is lit (coloured), the function is on; a click switches it off.

<a id="vfo"></a>
### 7.1 The VFO displays

At the top centre, two displays: **VFO A (MAIN)** on the left and **VFO B (SUB)** on the right. They look like the display of the TRX.

| Item | What it shows | What a click (or the mouse wheel) does |
|---|---|---|
| `RX` | Green: this is the VFO being listened to. | Click: this VFO becomes the receive VFO (like the MAIN / SUB key of the TRX; not on the IC-7300). |
| `TX` | Dark red: a transmission would go out on this VFO. Bright red with a glow: transmitting. | Click on the TX of the other VFO: SPLIT (listen on one VFO and transmit on the other, section 7.5). Click on the TX of the VFO being listened to: SPLIT off. |
| `BW 2.4K` | Receive filter width of this VFO. | **Mouse wheel** over it: forward = wider, towards you = narrower, one notch at a time among the widths the TRX offers in this mode (on the Yaesu: 300 Hz to 4 kHz in SSB, 50 Hz to 4 kHz in CW, RTTY and DATA). « FIX » in AM / FM (fixed width), « NAR » when NARROW is on (the wheel is then refused, with a message). IC-7300: the wheel steps through FIL1, FIL2 and FIL3. On VFO B (FTX-1, FTDX101): width of the SUB side. |
| `SFT −40` and the small filter | Filter shift (IF SHIFT, or TWIN PBT centre on Icom), next to `BW` above the S-meter. Below the S-meter, left of the frequency, a small white-framed graph, Icom style, shows the passband (orange, red low edge, blue high edge) around 1500 Hz (700 Hz in CW), on a fixed 7 kHz scale like the IC-7300 (filters under 1 kHz enlarged, AM 20 kHz): its width follows BW and its position SFT, independently; with an offset TWIN PBT both filters are outlined in red and blue and the orange is their overlap. Low · centre · high edges in Hz underneath, in bold white. NOTCH on: blue V cut in the filter, ▼ mark above and its frequency (« N 1100 »); it follows FRÉQ. NOTCH and the wheel on the NOTCH badge. **Mouse wheel** on the drawing's **BW** box: filter width; on the **SFT** box or the drawing: shift (IF SHIFT; Icom: both PBTs) — the BW / IF SHIFT sliders in the left column follow. On Icom rigs the badge shows the actual width "BW 2.8K" (instead of FIL1). Next to it (or below when space is short), a needle meter like the rig's own display: S (S1…S9 white, +20…+60 blue), PO in watts (full scale of the connected rig), then SWR; turn the **mouse wheel** on the meter for the next screen: S / PO / SWR → S / PO / COMP → S / SWR / ALC → Po / Id / Vd (on receive the needle then shows the Vd voltage); next to it, a 3rd **AF spectrum** box of the received audio (with « 🔊 Activer BF TRX »), the filter in red, the NOTCH (gap, orange line and square) and the CONTOUR (blue half-circle), like the FTDX101 filter box; the **mouse wheel** on this spectrum moves the NOTCH (FRÉQ. NOTCH in the right column follows). The three boxes sit on one line, next to the frequency or below it when space is short; **clicking** one of them (filter, meter or spectrum) **enlarges it in the middle of the screen** for a better view, with a banner above it showing the VFO (« VFO A · MAIN » in green, « VFO B · SUB » in pink), its frequency, mode, band and the box name (the wheel still works there); click it again, click beside it or press Esc to put it back; the needle follows the S-meter on receive and power on transmit. Scales change with the rig. | Set with the BW / IF SHIFT sliders in the left column. To make room the frequency digits are slightly smaller; the graph is hidden in narrow windows and in FM. |
| **Needle meter** (three scales) | Wheel: S / PO / SWR → S / PO / COMP → S / SWR / ALC → PO / Id / Vd; click: enlarged. **In receive**, the red needle shows the **received signal** (S-meter; Vd voltage on the PO / Id / Vd screen); **in transmit** it disappears and the **level markers** of each scale are read instead (since 0.42.43) (small triangle under the arc, in the colour of its name: S, PO, SWR, COMP, ALC, Id, Vd): the transmit readings (PO, SWR, COMP, ALC, Id, Vd) can be read at once. In receive only the Id marker remains (the S is shown by the needle). |
| « TX VFO-A (MAIN) » / « TX VFO-B (SUB) » | Reminder of the VFO a transmission would go out on: orange frame, **solid orange background when SPLIT is on**; the **SPLIT** button also turns orange with SPLIT in bold white. | — |
| MAIN / SUB · 20M | Side of the TRX and band of this VFO. | — |
| S-meter (S1 … +60) | Received signal strength. Greyed out on the VFO not being listened to. | — (when transmitting, look at Station meters). |
| Frequency digits | The frequency in MHz. Red while transmitting; greyed out if this VFO is used neither to receive nor to transmit. | **Mouse wheel** on a digit (forward = up) or **drag** up / down (one step every 14 pixels; with a finger on a tablet): that digit goes up or down, from the MHz down to the last digit, the hertz; carries are handled automatically (7.099 → 7.100). **Single click on a digit**, without moving: that digit becomes the **step** of the Step row, of the ◀ ▶ arrows and of the `↑` `↓` keys (it is underlined). **Click** elsewhere on the display: this VFO becomes the one tuned by the arrows, the keyboard and the band keys (its letter is underlined). The frequency always stays within the TRX coverage. |
| Mode (USB, DATA-U…) | The mode of this VFO. | It is changed in the **Mode** panel on the left. |
| `RIT` | Offset of the receive frequency only. | On both VFOs, **each its own** (independent RIT, XIT, CLEAR and offset) on the FTX-1, FTDX101 and FTDX5000 — on the last two the rig only sets the selected side: a click on a VFO's RIT / XIT / CLEAR selects it first (MAIN or SUB); if the rig has a single clarifier (FTDX10, IC-7300…), VFO B shows the same one as VFO A. Click: on / off. **Mouse wheel** over the displayed value (+0.00 kHz): ± 10 Hz, ± 100 Hz with `Shift`. Useful if the correspondent drifts a little. |
| `XIT` | Offset of the transmit frequency only. | Click: on / off. Mouse wheel over the value: as for RIT. Useful for a small split of a few kHz. |
| `CLEAR` | — | Resets the RIT / XIT offset to zero. |
| `ATT` | Input attenuator. | Click: on / off. For a very strong local station or an overloaded band (the noise drops too). Greyed out on 2 m / 70 cm. On the FTDX10: OFF, 6, 12 or 18 dB. |
| `IPO` / `AMP1` / `AMP2` | Preamplifier (HF and 6 m). IPO = no preamp. | Each click moves to the next one. AMP1 / AMP2 help on quiet high bands (15, 10, 6 m); on 80 / 40 m, IPO is usually enough. |
| `AMP` | Preamp on 2 m / 70 cm. | Click: on / off. |
| `NB` | Noise blanker: suppresses impulse noise (engines, electric fences). | Click: on / off (the level is set in the DSP panel). |
| `DNR` | Digital noise reduction (hiss). | Click: on / off; level in the DSP panel. |
| `NOTCH` | Manual filter that cuts out one frequency (a whistle). | Click: on / off; its frequency is set in the DSP panel. |
| `DNF` | Automatic notch: removes whistling carriers by itself. | Click: on / off. Avoid it in CW and digital modes (it can remove the wanted signal). |
| `NAR` | Narrow filter (NARROW). When on, the TRX imposes its narrow width: the BW slider of the Filters box is greyed and shows « NARROW ✕ ». | Click: on / off. Clicking « NARROW ✕ » in the Filters box also turns it off and gives the BW slider back. |
| `AGC AUTO` | Reminder of the AGC setting. | It is changed in RF front end (this badge is not clickable). |
| `RFG 80` | Reminder: RF GAIN is turned down (here to 80 %). Absent when it is at maximum. | Turn it back up with the RF GAIN slider of the RF front end panel. |
| `LOCK` | The front panel of the TRX at the club is locked. | Turned off with `LOCK` in the Step row. |

> [!TIP]
> **Clickable badges (ATT, IPO / AMP, NB, DNR, NOTCH, DNF, NAR)**
> - **Grey** = function off; **coloured** = on (green for ATT and preamp, orange for NB, DNR, NOTCH, DNF, blue for NAR). On hover the badge only brightens and gets a dotted outline, without changing colour: you can see its state under the mouse.
> - **One click** is enough: the new state shows at once, then the TRX read-back confirms it within a second. If the badge goes back to its previous state, the TRX refused it (function without effect in this mode, for example): the message under the bands says so.
> - **Mouse wheel** on `NB`, `DNR` (or NR): changes their level (shown in the badge, « NB 5 », and in « Niveau NB / DNR » in the right column); on `NOTCH`: the notch frequency. You need control.
> - You must have control; refused while transmitting. On hover, a tooltip recalls the name of the setting and what the click does.
> - NB and DNR: the click switches on at the last level used (or mid-range) and off; the exact level is set in the DSP panel. IPO / AMP1 / AMP2 and multi-step ATT (FTDX10, FTDX101: 6 / 12 / 18 dB): each click goes to the next step.

> [!TIP]
> **FTX-1: the two sides, MAIN and SUB**
> - The VFO B display sets NB, DNR, NOTCH, DNF and NAR of the SUB side.
> - ATT and preamp belong to each side, but the TRX only reports them for the active side: a click on those of the other VFO switches the TRX to that side for 2 to 3 s, without transmitting, then back. As long as they have never been read, they show "?".
> - The RF front end, Filtres and DSP panels set the **VFO chosen** with the `VFO A` / `B` keys (or MAIN / SUB), like the modes: their title shows « A · MAIN » or « B · SUB ». On the FTDX101 and FTDX5000, choosing B sets the SUB side without changing the rig's active side (MAIN stays lit); on the FTX-1 they follow the rig's active side.
> - **FTDX101D / MP** (true dual receiver): the VFO B display sets the SUB side directly (ATT, IPO / AMP, NB, DNR, NOTCH, DNF, NAR, BW), without changing side or TRX state.
> - **FTDX5000** (also a true dual receiver): same as the FTDX101 for VFO B; `DUAL RX` listens to MAIN and SUB together. SPLIT means transmitting on the other VFO (the TRX has no separate SPLIT command). Preamp IPO1 / AMP1 / AMP2 / IPO2, power 5 to 200 W. Not yet: CONTOUR / APF, keyboard CW macros, dual decoding of digital modes (audio comes from one receiver only).
> - **IC-7760** (trial, two true receivers): MAIN = VFO A, SUB = VFO B, as on the FTDX101. `DUAL WATCH` listens to MAIN and SUB together, `MAIN` / `SUB` picks the receiver of the main dial, `A ⇄ B` swaps MAIN and SUB, `A = B` equalises them; SPLIT transmits on SUB. Each receiver has its own settings (badges under each VFO): FIL1 / FIL2 / FIL3 and width, PBT, ATT (3 to 45 dB), P.AMP1 / P.AMP2, AGC, NB, NR, NOTCH, AUTO NOTCH, antenna ANT 1-4; S-meter on each side; power 5 to 200 W. The radio's scope (MAIN) goes to the page, CW uses the radio's keyer. To check on the first trial: power in watts, USB audio (one channel or MAIN | SUB in stereo). Front-panel page: **/ic7760**.

<a id="step"></a>
### 7.2 Step row and band row

Below the VFO displays.

| Command | What it does | When to use it |
|---|---|---|
| `1 Hz` … `100 kHz` (Step) | Chooses the step of the ◀ ▶ arrows and of the keyboard arrows `↑` `↓`; the matching digit of the VFO display is underlined. A single click on a digit of a VFO display also chooses the step. Remembered in your browser. | 100 Hz to 1 kHz to search in SSB; 10 Hz for fine tuning, 1 Hz for the finest (RTTY, digital modes, CW zero beat); 10 to 100 kHz to move across a band. |
| `A` / `B` (VFO) | Chooses the VFO tuned by the arrows and the band keys. On the FTX-1, also switches the TRX to that side (like MAIN / SUB). | To work on VFO B. |
| `◀` `▶` | Moves the frequency down / up by one step. | Step-by-step searching. |
| `MAIN` / `SUB` | Active side of the TRX (receive and transmit together), like the front-panel key, without transmitting. Takes 1 to 2 seconds. **FTX-1: only in dual receive (DUAL RX, one VFO on 144 / 430 MHz).** In single receive the dashboard refuses: the transceiver went into transmit (seen at the club on 24 and 25/10). To listen to the VFO B frequency on HF: `A ⇄ B`. An administrator can allow it for tests (`ftx1SubSingle`). | FTX-1: listen and transmit on VFO B. |
| `SPLIT` | Transmit on the other VFO than the one being listened to. | DX expeditions (section 7.5). |
| `TXW` | **Hold** the button (or the `W` key): you listen on the transmit frequency; release = back to the DX. The VFOs are put back automatically (also after 15 s or if the link drops). PTT is refused while TXW is held. | In SPLIT, to listen to the pile-up and find a gap. |
| `DUAL RX` | FTX-1: dual receive (MAIN and SUB heard together) or single receive. The FTX-1 refuses dual receive with both VFOs on HF / 50 MHz, even on the same band (tried at the club: 20 m + 15 m, then 7.074 + 7.090 MHz); one VFO must be on 144 / 430 MHz. The button is then greyed out (explanation on hover). To follow two stations on the same HF band: the two decoders of the RTTY tab. | Monitoring two frequencies. In digital modes, switch it off so that only the active side is decoded. |
| `A → B` / `B → A` | Copies the frequency and mode of one VFO to the other. | Preparing a SPLIT. |
| `A ⇄ B` | Swaps the two VFOs. | Switching quickly between two frequencies. |
| `LOCK` | Locks the **front-panel controls of the TRX at the club**. The dashboard remains usable. On the FTDX101 it acts on the **chosen VFO** (VFO A / MAIN or VFO B / SUB): each has its own LOCK. | So that someone at the club does not change anything during your operating. |
| **Bands**: `160M` … `70CM` | Changes band, on the chosen VFO (A / B): the FTX-1 and the FTDX101 return to the last frequency and mode used on that band (like their BAND key); the FTDX10 and the IC-7300 go to the usual frequency of the band (e.g. 7.100 MHz in LSB, 14.200 MHz in USB). Only the bands of the connected TRX are offered: `4M` (70 MHz) with the FTDX10, the FTDX101 and the IC-7300, `2M` and `70CM` only with the FTX-1. The current band is highlighted. The small `⧉` in the top right corner of the panel opens it in a separate window. | Changing band. A « **TUNE obligatoire** » (TUNE required) reminder then flashes on the right until the next TUNE. |
| `Mode auto` | Green = on. When the VFO enters another part of the band (band key, wheel, arrows), the TRX takes the **IARU Region 1 band plan mode**: CW in the CW segment, DATA-U in the digital segment and on the FT8 / FT4 / WSPR / JT65 / JTTY and SSTV frequencies (e.g. 7.074, 14.230), phone in **LSB below 10 MHz** and **USB above** (USB on 60 m), FM at the top of 10 m, on 2 m and 70 cm. Example on 20 m: 14.000–14.070 CW, 14.070–14.099 DATA-U, 14.101–14.350 USB, except 14.227–14.236 (SSTV) in DATA-U. **Your choice wins**: a mode picked by hand stays as long as you remain in the same segment (USB on 14.004 for example); a digital tab or a cluster spot also sets its own. Beacons and mixed segments: nothing changes. One click switches it off or on (kept in your browser). | Leave it on: you always land in the right mode. |

**BANDS and STEP on one row** (0.44.38): on a wide screen they go on a single row, with slightly narrower buttons (50 px) if needed; the band-change reminder no longer takes room (it sits on the edge of the box).

**BANDS above STEP** (0.44.36): the **BANDS** row comes first, the **STEP** row below; band and step buttons have the same characters (bold white) and the same width, aligned under the labels. On a very wide screen both rows follow each other on a single row (BANDS then STEP).

**STEP and BANDS on one row** (0.44.35): the strip that was right of the Step and Bands rows is removed; when the screen is wide enough, the **BANDS** row (160M … 70CM, MODE AUTO) takes its place, right of LOCK, and the box is a single row (more room for the centre tab). Otherwise BANDS stays below STEP. The indices (SFI, Kp…) and the « Bands from JO20 » bars are in the propagation view (PROPAGATION button); the indices are also still in the title of the TRX DIGI, SSB and CW pages.

**Propagation and space weather** (since 0.43.0; on the dashboard until 0.44.33, now in the propagation view (PROPAGATION button) and in the title of the mode pages): one tile per measure, with a **green** (good), **orange** (fair) or **red** (poor) dot, in this order: solar flux (SFI), real-time Kp index, **sunrise and sunset in UTC (GMT)** at the station locator (green dot by day, orange during the grey line, grey at night; civil dawn and dusk on hover), **MUF** measured by the nearest up-to-date ionosonde (**Dourbes** first; name and distance on hover; 3,000 km hop: MUF = foF2 × M(3000)F2 factor, both on hover; « Jusqu'au 20 m » = highest band open), A index, X-rays, Bz / Bt field, solar wind, NOAA scales (R: radio blackout, S: protons, G: storm), noise, sunspots, protons, aurora — those that do not fit are hidden. The same strip is in the **TRX DIGI**, **TRX SSB** and **TRX CW** windows, on the title line, on the right (since 0.43.5; larger title, on a navy background since 0.43.6). Details on hover; updated by itself every 5 minutes (NOAA SWPC, KC2G / GIRO) and every 30 minutes (hamqsl.com). **Click**: the **Propagation page** (address **/prop**, separate window): all tiles in large, Kp over the last hours and 7 days, day-by-day history (SFI, sunspots, max MUF, max Kp, A index; recorded by the server, kept 120 days), HF conditions per band (day / night), VHF and foF2.

**Clocks** (0.43.26): the mode pages (CW, SSB, digital), the large logbook and the Propagation page show, next to their title (mode pages: right after the title, in place of the former « Remote Station · … » subtitle, 0.43.35), the same card as the dashboard banner (0.43.34): logo, « Ultimate Remote » and the version (0.44.27), then the boxes `UTC` (log time) and the weekday with the UTC date. In a narrow window the name then the logo are hidden and only the clocks remain.

**Logging out from a mode page** (0.43.39): on the CW, SSB and digital mode pages, the red `DÉCONNEXION` button is right of `PRENDRE / LIBÉRER LA MAIN`. It releases control, logs the dashboard out (back to the login screen, password asked next time) and closes the page. Remember to log out at the end of your session, even from a mode page.

The grey line below the bands is a reminder of useful actions; the message line just below it shows confirmations and refusals.

<a id="gauche"></a>
### 7.3 Left column

**Antenne** (antenna)

| Command | What it does |
|---|---|
| `ANT 1` / `ANT 2` | Chooses the antenna socket of the SPA-1 amplifier (FTX-1), or ANT 1 / ANT 2 / ANT 3 on the FTDX101. Refused during a transmission. The FTDX10 and IC-7300 do not allow this choice remotely (buttons greyed out). After changing antenna, do a new TUNE. |
| **Commutateur** (switch): `1 …` to `6 …` (0.44.80) | Only if the club has an **external antenna switch** set on the Station page (relay board, 4O3A Antenna Genius or clone): one button per antenna, with its name; right of « Commutateur », the antenna in use. You need control; refused during a transmission. During the change, the chosen button blinks and transmitting is blocked (one second at most). `RX` before the name = **receive-only** antenna: transmitting is refused while it is in use. « ⚠ en défaut » (faulty): the last change failed (position uncertain); transmitting stays blocked until an antenna is chosen again. After changing antenna, do a new TUNE. |

**RF front end** (the receiver input)

| Command | What it does | Advice |
|---|---|---|
| **RF GAIN** | Receiver sensitivity (0 to 100 %). | Usually leave it at maximum; lower it if a band is very noisy or a nearby station overloads the receiver. |
| **AGC** `OFF` `FAST` `MID` `SLOW` `AUTO` | Automatic gain control: how fast the receiver turns the volume down after a strong signal. | AUTO is almost always fine. FAST for CW, SLOW for SSB. Avoid OFF (very loud, distorted sound). |
| Preamp, ATT | Same as the badges on the VFO display (section 7.1). | — |

**Mode**

| Button | Use |
|---|---|
| `LSB` / `USB` | SSB phone: LSB below 10 MHz (160, 80, 40 m), USB above (20 m…). |
| `CW-L` / `CW-U` | Morse. Both are used; the dashboard picks **CW-L below 10 MHz** and **CW-U above** by itself when it changes the mode (DX cluster spot, band map, frequency list of the CW tab), like LSB / USB in phone. |
| `RTTY-L` / `RTTY-U` | RTTY decoded by the TRX itself. For the dashboard's RTTY, use DATA-U. |
| `DATA-L` / `DATA-U` | Digital modes through the TRX sound card: **DATA-U** for the dashboard's FT8, FT4, FT2, RTTY, JTTY, WSPR, JT65, SSTV. |
| `PSK` | PSK31 decoded by the TRX. |
| `AM` / `AM-N`, `FM` / `FM-N`, `DATA-FM` | Amplitude modulation, frequency modulation (N = narrow), digital over FM (repeaters, packet…). |
| IC-7300: `CW` / `CW-R`, `RTTY` / `RTTY-R`, `USB-D` / `LSB-D`, `AM-D`, `FM-D` | Icom names: CW = CW-U, CW-R = CW-L (reverse); **USB-D** replaces DATA-U for the dashboard digital modes. |

The chip in the title (**A · MAIN**, **B · SUB**, or **A** / **B** on a transceiver without SUB) shows which VFO changes mode: the one chosen with A / B, as in the Filter and DSP panels.

**Filtres** (filters)

| Command | What it does | Advice |
|---|---|---|
| **BW** (WIDTH) | Receive filter width. FTDX101: up to 4.0 kHz, and at the very bottom of the scale **« défaut »** (default, badge « BW DEF »): the TRX returns to its default width and its WIDTH indicator goes off. | SSB: 2.4 to 2.7 kHz; CW: 300 to 500 Hz; FT8: 3 kHz (the whole audio band). |
| **ROOFING** (FTDX101D / MP) | Roofing filter (R.FIL on the TRX): 12k, 3k, 1.2k, 600, 300 Hz. 1.2k and 300 only if the optional filter is fitted. Like BW, it sets the VFO shown in the panel title (A · MAIN or B · SUB). | 12k or 3k in SSB and digital; 600 or 300 in CW against a strong station close by. |
| **IF SHIFT** | Slides the passband up or down without changing frequency. | Pushes an interfering station out on one side. Set it back to 0 afterwards. |
| `CONTOUR` | Tone control that attenuates part of the audio. | Makes a voice easier to understand. |
| `APF` | Audio peak filter, CW only. | Makes a weak CW signal stand out. |
| `NARROW` | Narrow filter: switched on and off with the `NAR` badge of the VFO display. When on, the TRX imposes its narrow width: the BW slider is greyed and shows `NARROW ✕` (explanation on hover); clicking `NARROW ✕` turns NARROW off and gives the BW slider back. | Crowded band. If BW is greyed on one VFO and not on the other, NARROW is on for that side. |
| IC-7300: **FILTRE**, **PBT** | FIL1 / FIL2 / FIL3 (wide, medium, narrow) and Twin PBT (narrowing from both edges). | — |

**Station meters** (measurements, mostly useful when transmitting)

| Meter | Meaning | Normal value |
|---|---|---|
| RX / TX | State of the TRX; on the right, duration of the current transmission. | — |
| **Po** | Output power (watts). | The power set in the TX panel. |
| **SWR** | Antenna match. | Below 1.5; above 2.5, transmission is cut. |
| **ALC** | Is the transmitter being driven too hard? | Digital modes: as low as possible (ideally 0). Phone: a little ALC on the peaks. |
| **Id** / **Vd** | Current and voltage of the final stage. | For the station managers (monitoring). |
| **COMP** | Compression of the speech processor (phone). | A few dB when PROC is on. |
| **S** | S-meter of the active side. | — |

<a id="droite"></a>
### 7.4 Right column

**RX audio**

| Command | What it does | Who it affects |
|---|---|---|
| `🔊 Activer BF TRX` | Plays the receiver audio in your browser (listen to the TRX). A second click mutes it. | Only you (no control needed). |
| `🎧 STÉRÉO` | Two-receiver TRX (FTDX101…), in DUAL RX: VFO A (MAIN) in the left ear, VFO B (SUB) in the right ear; off: both mixed. Each VFO screen's AF spectrum shows its own receiver. Same setting as STÉRÉO on the SSB page. | You only. |
| **Volume** | Volume of your listening (0 to 150 %). | Only you. |
| **AF LEVEL** | Volume of the TRX loudspeaker at the club. | Everybody (with control). Does not affect your listening or the decoders. |
| **SQUELCH** | Mutes the audio until a signal rises above the threshold. | Everybody. Useful in FM; leave it at 0 on HF and in digital modes, otherwise the decoders no longer hear anything. |
| « ⚠ Plus de son du TRX sur le PC du club » (no more audio from the TRX) | Orange alert: for 45 s the Station page has received no audio from the TRX although it is connected (frozen TRX USB sound card). | Everybody sees it. ON6DP and ON4LUC have the `Relancer la carte son` (restart the sound card) button (section 18). It disappears as soon as audio is back. |

**DSP** (signal processing)

| Command | What it does |
|---|---|
| **NB** | Noise blanker level (OFF, then 1 to 10). Start low and raise it until the clicks disappear. |
| **DNR** | Noise reduction level (OFF, then 1 to 10; up to 15 on the FTDX10). Too high and the voice sounds "metallic". |
| `NOTCH` + **Fréq. NOTCH** | Switches the manual notch on and sets its frequency (10 to 3200 Hz): turn it until the whistle disappears. |
| `DNF` | Automatic notch. |

**Accord (tuner)**

| Command | What it does |
|---|---|
| `TUNER` | Switches the antenna tuner in or out of line (the SPA-1's for the FTX-1). It is switched back in automatically when the TRX connects and at every HF / 6 m band change. |
| `TUNE` | Starts tuning: the TRX sends a carrier for a few seconds while the tuner looks for the best match. **Required after a band change**; then check the SWR. The reminder « ⚠ Band change: TUNE required… » shows for **5 seconds**, in blinking bold red, on the top edge of the BANDS / STEP box (0.44.38); « ⛔ TUNE without match (HI-SWR): transmit blocked » stays as long as transmitting is blocked. TUNE counts as a transmission: you need control and transmit permission. |

**TX**

| Command | What it does |
|---|---|
| `RX` / `TX` lamp | Real state of the TRX (green when receiving, red when transmitting). |
| `PTT` | **Hold** to transmit (or the `Space` bar); release = back to receive. The small text below says why PTT is unavailable (« Prenez la main pour émettre » (take control to transmit)…). |
| **Puissance** (power) `−` `+` | Lowers or raises the TRX power, one step per click: 5 W (0.5 W on the FTX-1 without the SPA-1 amplifier). Ranges: FTX-1 0.5 to 10 W alone, 5 to 100 W with the SPA-1; FTDX10, FTDX101D and IC-7300 5 to 100 W; FTDX101MP 5 to 200 W. Your licence limit is shown below (ON2: 100 W, ON3: 25 W); above it, the power is brought back down automatically. **ON3 licence**: transmitting only on 80, 40, 30, 20, 15, 10 m, 2 m and 70 cm (refused on 160, 60, 17, 12, 6 and 4 m, with the reason shown); receiving stays free everywhere. |
| **Fréquence CONTOUR / Fréquence APF** | **FILTRES** panel, under the CONTOUR and APF buttons: contour frequency (10 to 3200 Hz, FTDX5000: 100 to 4000 Hz) and APF (in CW). Follows the selected VFO (MAIN / SUB). |
| **Gain micro** (mic gain) | Level of the **club microphone** in phone (TRX MIC GAIN menu). Remote phone has its own level (Station page, « Niveau phonie à distance »). Greyed for a few seconds on opening, until the TRX gives its value. |
| `PROC` + **Niveau PROC** (PROC level) | Speech processor (compressor): the voice "punches through" the noise better. Keep the level moderate, otherwise the modulation sounds unpleasant. On the IC-7300: COMP. |
| `MIC EQ` (FTDX10, FTDX101) | Switches the TRX parametric equaliser on or off (set with `TRX EQ`). |
| `VOX` | Voice-operated transmit: can only be **switched off** remotely, never on. |
| **SSB CONFIGURATION** | Remote phone (section 4.2): `Configuration micro` (your microphone to the TRX; green dot = on; click again = off), `TRX EQ` (TRX PRMTRC menus, your profile), microphone choice and recognised type, level bar (stay in the green, never **SAT**), `MICRO EQ` (equaliser of your microphone in the browser), status line, `🎧 MONITORING` (listen to yourself, headphones) and its **Volume** (0 to 300 %, no effect on what goes to the TRX). |

<a id="split"></a>
### 7.5 Operating SPLIT (transmit and receive on two frequencies)

SPLIT is mainly used for a **DX expedition** listening away from its own frequency ("UP 5", "listening 14 200 to 14 210"). You **listen to the DX on VFO A** and **transmit on VFO B**.

1. Set **VFO A** to the DX frequency, in the right mode. Check that `RX` is green on VFO A.
2. Click `A → B`: VFO B takes the same frequency and mode.
3. Set the **transmit frequency on VFO B** with the mouse wheel on its digits, for example +5 kHz for "UP 5". On the FTX-1, the wheel on VFO B does not change the side you are listening to: you stay on A.
4. Click `SPLIT` (or `TX` on the VFO B display). The **TX** lamp and the glowing frame move to VFO B; the reminder shows « Émission sur B » (transmit on B).
5. Listen to the DX on A; **hold TXW** (or `W`) to listen to the pile-up on your transmit frequency. To call, **PTT**: the transmission goes out on VFO B (digits in red). On release, back to receive on A.
6. To finish: click `SPLIT` again (or `TX` on VFO A). The TX lamp goes back to A.

> [!TIP]
> **Good to know**
> - Transceiver rule: without SPLIT you transmit on the VFO you listen on; with SPLIT, on the other one.
> - **FTX-1**: SPLIT is handled by the dashboard, by swapping the VFOs. On PTT, the Station page swaps A and B on the transceiver (A ⇄ B), transmits from the active side on the frequency and in the mode of the transmit VFO, then, once receive is confirmed, puts the VFOs back. On the transceiver display the frequencies swap during the transmission: this is normal; the dashboard shows the VFOs in place. A very short press (under a quarter of a second) does not transmit. A SPLIT set on the front panel is followed by the dashboard.
> - The frequency **actually transmitted** (VFO B, XIT included) is checked: outside the authorised bands, PTT is refused.
> - Small offset (a few kHz): `XIT` on VFO A is enough, without SPLIT.
> - In **FT8 / FT4 / FT2**, there is no need for SPLIT: the transmission is placed within the audio passband with the TX marker of the waterfall (right click).
> - Switch SPLIT off at the end of the pile-up: otherwise the next operator would transmit on VFO B without knowing it.

<a id="ecoute"></a>
## 8. Listening

- **RX audio** panel → `🔊 Activer BF TRX`, then set your **Volume**. Everybody can listen, even without control.
- The audio arrives with a small delay (a fraction of a second): this is normal over the internet.
- **Digital transmission** (FT8, FT4, RTTY…, 0.43.83): the band audio is cut as soon as the signal has started (audio delay included) and comes back at the end of the transmission. Before, the band could still be heard at the start of the transmit cycle.
- If you hear nothing: check your PC volume, then the Station lamp. The club's Station page must have audio enabled (section 18). The message below the button says what is missing.
- **AF LEVEL** and **SQUELCH** act on the TRX itself, for everybody.
- No more audio, a silent waterfall with only a hum at the far left, and the orange « Plus de son du TRX » alert: the TRX USB sound card has frozen. A station manager restarts it remotely (`Relancer la carte son` button), otherwise the TRX must be switched off and on at the club (section 18).

<a id="emission"></a>
## 9. Transmitting and safety

1. **Have control** and an account allowed to transmit (ONL listeners cannot).
2. Be in a **band authorised** for your licence.
3. After a band change: `TUNE`, then check the **SWR**. A reminder flashes to the right of the 70CM key until the TUNE (on 2 m and 70 cm there is no tuner: only "check the SWR"). The SPA-1 tuner only works on HF and 6 m, and the amplifier must be switched on.
4. Set the **power** (TX panel).
5. Transmit: hold `PTT` (or `Space`), or use the transmit buttons of the digital modes.

> [!WARNING]
> **Automatic safety features** (cannot be bypassed from the dashboard):
> - Transmission only in the authorised bands, checked on the frequency actually transmitted (SPLIT and XIT included).
> - Maximum length of one transmission: **120 s**, then it is cut; release the PTT before transmitting again.
> - Immediate cut if you lose the link, if the club PC loses internet, or if the Station page closes.
> - **SWR** above 2.5:1, or **HI-SWR** reported by the TRX: transmission cut and PTT refused on that frequency (± 25 kHz) until a successful TUNE. The `TUNE` button itself is always allowed (it is the cure).
> - **TUNE without a match**: if the FTX-1 reports HI-SWR at the end of a TUNE, transmitting is **blocked on the whole band** (except TUNE) to protect the amplifier. A red message appears to the right of the bands. The block is lifted as soon as a TUNE succeeds; otherwise, try the other antenna or tell a station manager.
> - At the club, the TRX goes back to receive if it transmits without modulation for 2 min (**20 s in digital modes**: DATA, RTTY, PSK — e.g. a frozen sound card during an FT8 series) or for 5 min without a break.
> - Power limited to your licence class; listener callsigns: no transmission at all.

Transmitting is only possible if the administrators have enabled it on the server.

<a id="ssbcontest"></a>
### 9.1 Phone and contests: the TRX SSB page

`SSB` tab of the dashboard tab row, or `SSB` button of the front-panel **MODES** line: a separate page (address **/ssb**), attached to the page that opened it (same connection, same control), like TRX CW (`RETOUR` button top right: close the page and go back to the opening page, also in TRX CW); with control, the TRX goes to LSB (below 10 MHz) or USB if it was not already in SSB. At the top: TRX frequency and mode (orange outside LSB / USB), who has control (`PRENDRE LA MAIN`), and on the far right `RETOUR` (no RX / TX lamp: the PTT turns red while transmitting). Next to PRENDRE LA MAIN: `👁 SUIVRE L'OPÉRATEUR` (remote training), the same as on the dashboard, the TRX DIGI page and the front panel: your pages show the same mode and markers as the operator who has control, and the header shows the mode they are on ("Main : ON4LUC · sur FT8"); greyed for the operator who has control. Just below, **phone** as under the front panel: the large `PTT` button (hold, or the space bar when the cursor is not in a box; it turns **red** as soon as the TRX transmits, also during a voice memory) and the **SSB CONFIGURATION** line (`MICRO EQ`, mic level, `TRX EQ`, then the TRX mic settings **GAIN MICRO**, **NIVEAU PROC**, **VOX** (no PROC button: **NIVEAU PROC at 0 = PROC off** ("OFF"), above 0 the PROC switches on by itself — only in SSB or AM on the TX VFO; `TRX EQ` is **green** when the TRX equaliser is on, on a **black background** when it is off; MIC EQ is switched on or off in the TRX EQ window), on the same line as SSB CONFIGURATION (shorter GAIN MICRO and NIVEAU PROC sliders, 0.44.18); since 0.44.19 `Profil de …` takes the place of VOX (no VOX button in this page any more), and `🔊 ÉCOUTER LE TRX` with its **Volume TRX** is in the header, right of SUIVRE L'OPÉRATEUR (also in the FreeDV page); sound **Entrée** (input) and **Sortie** (output) in yellow, `🎧 MONITORING` and its volume, then `🔊 ACTIVER BF TRX`: the TRX audio in your headphones (green while listening; click again: stop) and its **Volume TRX** (the same slider as in the dashboard; the "Volume" next to MONITORING is that of your own voice)). The microphone opens by itself when the page opens (no more MICRO button; it only comes back if the browser refused the microphone); the chosen output is also used to listen to the TRX; the voice goes through the opening page's connection, same safety as the front-panel PTT. On the left of the page (and of TRX CW), the **band map**: DX cluster spots of the TRX band, phone part (TRX SSB) or CW part (TRX CW), red line = TRX frequency; call in green, struck in red if already in the contest log on this band, greyed after 20 min; `−` / `+`: narrower / wider range, wheel: scroll, double-click: back; click on a spot: the call in the page and, with control, the TRX on its frequency (LSB / USB or CW). In the TRX DIGI page, the band map is also on the left. At the top of the page, **above the PTT** (since 0.44.17, like the RTTY page; also in TRX CW, above the keyer, and in the FreeDV page), the **two VFOs** box (two-VFO TRX): without SPLIT, only the active VFO; in SPLIT, VFO A and VFO B side by side with frequency and mode, **RX** in green on the receive VFO, **TX** in red on the transmit one (red background while transmitting); `SPLIT ON / OFF` (receive on one VFO, transmit on the other; the dashboard shows the same SPLIT), `A ⇄ B` (swap), `A → B` (copy), **B = A** −1 / +1 / +2 / +5 / +10 kHz (VFO B next to VFO A, SPLIT set automatically), and a **kHz** box per VFO to type a frequency (Enter). To transmit on your frequency while listening elsewhere: your frequency in VFO B (transmit), the listened frequency in VFO A (receive), SPLIT ON. With control, not while transmitting. The title starts with the **TX call** (callsign used on the air, e.g. "ON5VL - SSB" or "ON6DP - SSB"): without a contest, the one chosen in the form's TX CALL box; in a contest, the station's (TX call chosen with control). Same in TRX CW. Next to the title, the **TX CALL** list (also in TRX CW; the TRX DIGI page has it in each mode's bar): with control, the callsign used on the air **and** for the QSOs logged (ON5VL, OR0L of the station, your own and your other personal callsigns), hence in ADIF and Cabrillo exports; the logbook form follows it.

**VFO screens**: the same as the dashboard ones (RX / TX, BW, SFT, S-meter, frequency, filter, dial, audio spectrum, RIT / XIT, mode, ATT, NB, NOTCH, AGC…), copied live; a click or the mouse wheel on a screen acts as in the dashboard (wheel on a frequency digit, on BW, on the badges…); a click on the filter, dial or spectrum **enlarges** it in the middle of the screen, as in the dashboard (click or Esc to close). Just below: SPLIT, A ⇄ B and A → B.

**Both VFOs, DUAL RX and stereo listening** (TRX with two receivers: FTDX101, IC-7760, FTDX5000, FTX-1): in the middle of the VFO box, under SPLIT, `DUAL RX ON / OFF` (with control) switches both receivers on; both VFOs are then shown side by side, **VFO A · MAIN** in green and **VFO B · SUB** in pink. `🎧 STÉRÉO` (FTDX101 and FTX-1, which send their two receivers separately): headphone listening with **VFO A (MAIN) in the left ear** and **VFO B (SUB) in the right ear** ("🎧 G" / "🎧 D" in the VFOs); it switches DUAL RX on if needed (with control) and starts the dashboard TRX listening. Everyone chooses stereo for themselves (no control needed); click again = both receivers mixed in both ears. FTX-1: dual receive only if one VFO is above 118 MHz.

**Band map** (phone spots from the DX cluster) on the left; with a TRX that has two true receivers (IC-7760, FTDX101, FTDX5000…), a 2nd map on the right: the **VFO-A** (MAIN) band on the left, the **VFO-B** (SUB) band on the right. Click a spot: the call goes into the form and, with control, that VFO goes to its frequency.

**Without a contest** ("— pas de contest —"): **LOG DU QSO** box, the logbook entry form as in the Logbooks tab (call, UTC date and time, ⟳ Maintenant, frequency from the TRX, mode **USB or LSB only** (the TRX's, otherwise LSB below 10 MHz and USB above), ⇩ TRX, RST, TX call, QO-100, name, QTH, locator, power, remark, IOTA / WWFF / POTA / BOTA / LLOTA references, ＋ Ma référence) and `ENREGISTRER LE QSO`: the QSO goes to the general logbook. Dupe questions appear in this page only; the dashboard form is left alone. Below the form, down to the bottom of the page: the **latest phone QSOs outside contests** (SSB, LSB, USB) from the general logbook, newest at the top (date, time, call, band, frequency, reports, name, QTH, country, TX call, operator); **LOG SSB** box like LOG RTTY: a click on the **LOG SSB ⤢** title enlarges it in the middle of the page (Esc: back); `EXPORTER ▾`: **Mes QSO SSB (.adi)** = your phone QSOs outside contests, **ADIF (.adi)…** = with filters (TX call, operator — all operators for an administrator —, phone outside contests or all phone, from / to dates). In a contest, the page only shows the chosen contest's QSOs (log on the right: UTC, band, call, sent report **Env.** then the sent exchange **TX #** (serial number, zone… per the rules), received report **Reçu** then **RX #**, **DXCC**, **Pts** = QSO points per the rules (0 for a dupe, struck through), contest name); they are also in the general logbook, with the contest name in the **Contest** column. **Correcting a QSO**: a click on its callsign in the contest log opens its details just below (over the following QSOs): call, UTC date and time, frequency, mode, reports, TX # / RX # exchanges, name, contest, remark; `ENREGISTRER` corrects the QSO in the general logbook, `SUPPRIMER` removes it (after confirmation), `FERMER` or Esc. A member only corrects their own QSOs (an administrator, all).

**Propagation** (without a contest, right of the QSO list): solar flux **SFI**, sunspots, **A** and **K** indices, X-rays, solar wind, Bz, geomagnetic field, noise (green = good, yellow = fair, red = poor; hover: explanation), then the calculated **HF conditions** per band group, day and night — the column matching the current time at the station (day or night at the club locator) is highlighted — and the VHF state (aurora, Sporadic E in Europe). Source: hamqsl.com (N0NBH, NOAA data), read by the server every 30 minutes.

- **Contest**: list of phone contests with, for each one, the **exchange** a Belgian station gives and the entry **categories**; next to the list, the usual date, a note and the `RÈGLEMENT ↗` (the official rules of the chosen contest in a new tab; if unknown, a web search "contest name + rules + year") (rules) link. Contests marked ***** have "usual" categories: check that year's rules.
   - CQ WW DX SSB: **59 + CQ zone (14)**; single-op HP / LP / QRP, multi-single HP / LP, multi-two, multi-multi, multi-distributed, checklog; Classic, Rookie, Youth overlays.
   - CQ WPX SSB: **59 + serial number**; single-op HP / LP / QRP (36 of 48 h), multi-one HP / LP, multi-two, multi-multi, multi-distributed; Tribander-wires, Rookie, Classic, Youth overlays.
   - ARRL DX SSB: **59 + power** (100, 400, KW…); only W / VE stations are worked; single-op HP / LP / QRP, multi-single, multi-two, multi-multi.
   - IARU HF: **59 + ITU zone (27)** (IARU HQ stations send their abbreviation); single-op phone, single-op mixed, multi-single, multi-two.
   - WAE DX SSB (DARC): **59 + serial number**; single-op LP / HP, multi; QTCs are not handled by the page.
   - UBA DX SSB: **59 + serial number + UBA section** (LGE for the club; XXX for a non-member); CH / CL (24 h), BH / BL (12 h), AH / AL (6 h), D multi-op, E QRP, BASE (ON3).
   - ON Contest SSB: **59 + serial number + section** (LGE); categories A and A2.
   - EU HF Championship: **59 + year of first licence** ("00" to replace); SSB HP / LP, mixed HP / LP, unlimited, QRP.
   - The others (RDXC, SP DX, HA DX, OK/OM, YO DX, King of Spain, Helvetia, PACC, WAG, Coupe du REF, ARI, Ukrainian DX, CQ-M, ARRL 10 m: 59 + serial number; CQ 160 m, JIDX: 59 + CQ zone; LZ DX: 59 + ITU zone; All Asian: 59 + age) and "Other contest".
- **Category**: your entry category; depending on the contest, **Power** (when the category does not set it), **Band** (single band), **Assisted** (DX cluster spots used) and **Overlay** are added. It is written in the Cabrillo header (CATEGORY-OPERATOR, -POWER, -BAND, -ASSISTED, -MODE, -TRANSMITTER, -OVERLAY, -TIME). Kept per contest in this browser.
- **Exchange**: editable (`<CNTR>` serial number, `<CQZ>` CQ zone, `<ITUZ>` ITU zone); in green, what to say on the microphone. **N°**: serial number, **automatic +1 at each logged QSO** (only when the exchange contains `<CNTR>`), `−1` / `+1` to correct; same number as the TRX CW page and the RTTY contest.
- **Contest log** (N1MM style): line **Call · RS · Sent · RS · Received** (**Sent** is filled in by itself with what to say: zone, power… or **this QSO's serial number**, which moves to the next one as soon as the QSO is logged; you can change it by hand), `LOG ↵`, `EFFACER` (wipe, `Alt`+`W`), `Space` = next field; **DUPE** blinking on a red background when the call is already in the contest log on the same band (hover: time of the earlier QSO); nothing shown = valid QSO; **Spot cluster** box (see below); on the right, the QSOs, counts per band, rate (QSO / h), **Depuis** (start date) `ADIF` (.adi file of the contest QSOs) and `CABRILLO` (contest file with the chosen category). QSOs go to the **general logbook** (contest, sent and received exchange, LSB / USB from the TRX). A spot clicked in a band map puts the call in the **Indicatif** box.
- **Score** (below the voice memories): per band, QSOs, points and multipliers, then the **estimated score** from the contest rules (CQ WW, CQ WPX, ARRL DX, IARU HF, WAE, UBA DX, ON Contest, EU HF; hover the score for the rule used; other contests: generic rule, "estimation"). Dupes not counted; WAE QTCs and the UBA DX bonus not counted. **Évolution**: hour by hour (UTC), the QSOs of the hour, the running total and the score at the end of the hour.
- **Indicatifs probables** (likely calls): while typing the start of a call (2 characters or more), the known calls containing it: those of the contest log, then the **Super Check Partial** list (MASTER.SCP, active contest calls, downloaded weekly by the server), green if not yet in the log, struck through if already worked on the band; click to put it in the call box. Empty box: the **stations spotted in SSB** on the TRX band (DX cluster), newest first; click puts the call and, with control, the TRX on its frequency.
- The **contest log** (right) runs down to the bottom of the page; every QSO is also in the general logbook, **Contest** column.
- **Spot cluster** (box next to LOG ↵, also under the "LOG DU QSO" form without a contest, in the TRX CW and TRX DIGI pages and in the logbook): ticked, each QSO **when it is logged** is also spotted on the band-map DX cluster (call, frequency, mode and contest, or "TNX QSO"), under **your operator call** (your account, e.g. ON6DP) — not the TX CALL. Same setting in every page. Only for accounts allowed to transmit; at most one spot every 20 s and 30 per hour; the result is shown ("Spot envoyé au cluster de ON6DP…" or the reason for a refusal).
- **Enter key** (ESM): **RUN** (you call CQ): empty box → voice memory **T1** (CQ); call typed → cursor in **Reçu** (say the exchange on the microphone); received exchange typed → QSO logged, then **T3** (TU / QRZ) if recorded. **S&P** (you answer): call → **T4** (your call); received exchange → QSO logged.
- `🎙 Ma voix` (next to the Voice memories title, **all TRX**): records T1 … T8 with **your own voice**, with this PC's microphone. First turn your microphone on (`Configuration micro`), then for a memory: `● REC`, speak (30 s at most), `■ STOP`; `▶` plays it back on this PC (nothing is transmitted), `✕` erases it, the left box gives it a **name** (16 characters, shown on the F key). The status column says where each memory comes from: **votre voix** (your voice, green), **synthèse EN / FR** (synthesis, blue) or **vide** (empty). Memories are kept on the server, for you only (you find them on any PC); a memory recorded with your voice replaces the synthesis message of the same memory. No recording while transmitting. Contest tip: CQ, your callsign and « QRZ? » in your voice; report and serial number spoken at the microphone.
- `🗣 Config. Macros` (next to the Voice memories title, also without a contest): 8 standard messages in **English** or **French**, spoken by a natural synthetic voice of the server, with your **TX call** spelled in the phonetic alphabet.
   - **Top line** (yellow labels): **Langue** (one message set per language; in French, messages for the Coupe du REF), **Voix**, `▶ Écouter` (blue button: message T1 played on your PC, nothing transmitted), **Vitesse** (100 to 320 words per minute; 170 to 200 gives a contest pace) and **Espacement des lettres** (short pause between the spelled words of the call, 0 to 300 ms).
   - **Voices**: "Voix Kokoro (les plus réalistes)" group (US and GB English, male and female — George, Michael, Emma, Bella…; in French: Siwis) and "Voix Piper" group (in French: Tom, Gilles, Pierre, Jessica, Siwis). Installed on the server by an administrator: Kokoro with `sudo bash /opt/remote-station/deploy/install-kokoro.sh`, Piper with `install-voix.sh`. espeak-ng voices (too choppy) are no longer offered.
   - **{CALL}** = the spelled **TX call**: in English ON6DP → "Oscar November Six Delta Papa"; in French "Oscar Novembre Six Delta Papa", digits said in French (six, eight and five said in full, even before a letter), months said in French, abbreviations the French way (CQ = "cé kiou", QRZ, QSO); in English the Z of QRZ is said "zed".
   - **Prononciations** box: "word=said as", one line per word (e.g. `Romeo=Roméo`), to fix a mispronounced word, kept per language.
   - In English: T1 CQ contest, T2 CQ, T3 Thank you / QRZ, T4 your call, T5 Again please, T6 Your number again, T7 Is this frequency in use, T8 73. Texts and names can be edited.
   - Tick the memories wanted then `GÉNÉRER`: the server makes the voice **once** and keeps it as memory T1 … T24; then the key or button transmits it **at once**, without waiting. When the TX call changes, these messages are **remade by themselves** with the new call (or at transmit time, 1 to 3 s that time); a memory re-recorded with the microphone is no longer remade. `✕ Fermer` closes the box without generating; settings are kept.
   - **Same voice everywhere** (0.43.71): each memory keeps the voice and language it was made with; only **ticked** memories are remade by GÉNÉRER. On the right of each line: the memory's current voice, in **orange** if it is not the chosen voice (older generation, other language, old robotic espeak voice); the matching keys show a **⚠** and an orange frame. `Tout cocher` then `GÉNÉRER` remakes them all with the chosen voice. An old espeak memory remade when the TX call changes takes the last natural voice chosen.
   - **24 memories in 2 rows of 12** (0.43.76 – 0.43.78): row 1, each button **framed in red**: **F1 to F12** (T1 … T12); row 2, each button **framed in blue**: **Ctrl+F1 to Ctrl+F12** (T13 … T24). Each button shows the key **in green** and the recorded length, then the text; a paler button = empty memory. When space is short (contest mode, small screen), 6 buttons per row: F1–F6 and F7–F12 in red, Ctrl+F1–F6 and Ctrl+F7–F12 in blue. Clicking the button does the same as the key. Config. Macros and "🎙 Ma voix" have 24 lines (T9 to T24 empty at first, to write or record). "Messages par défaut" only resets T1 to T8. **Ctrl+F4** is kept by Windows (it closes the window): for T16, click the button. If Chrome also keeps another key for itself (F11 full screen, F12 tools), the button always works. The front panel (VOICE TX) keeps T1 to T8.
   - Level: messages are made at the level of a microphone voice (about −18 dB), with 0.4 s of silence at the start (switch to transmit) and a clean end; on the air, switch the speech processor (**PROC**) off for these memories and adjust VOICE TX **TX LEVEL** if needed: an over-driven synthetic voice sounds "robotic".
- **Voice memories** `F1` … `F8` = your memories **T1 … T8** (also **without a contest**: they then sit above the logbook form; texts are edited in “Config. Macros”) (with **your own voice**: `🎙 Ma voix`, all TRX; or the synthetic voice: `🗣 Config. Macros`; on the IC-7300, also MENU → VOICE → REC on the front panel), duration under the name; the key turns red while transmitting, `Esc` stops it. The rest is said on the microphone with the `PTT` of the page that opened the SSB station page. Same safety as phone.

<a id="operateurs"></a>
## 10. Operators and chat

- The **Opérateurs** (operators) panel opens and closes with the `👥` button in the top bar. A red dot on `👥` means a new message. When another member's message arrives, `👥` **blinks** (until the panel is opened), the author's callsign blinks in the list for 20 s, the message shows at the bottom of the screen and a **beep-beep** sounds; `🔔` next to « Envoyer » turns the beep off or on (🔕 = off), kept in this browser.
- ON6DP, ON4LUC and ON5VL (the station's own account) are **never logged out** for inactivity (only with « Déconnexion »); control is still released after 15 min without any action. Server setting `idleExempt`.
- It shows the connected members and who has control.
- **Chat**: type a message in « Message aux connectés… » (message to connected members) then `Envoyer` (send) (or `Enter`). All connected members see it. Messages are not kept after a server restart.
- The `Demander la main à …` and `Passer la main à …` buttons appear there when relevant (section 6).
- The **Modes** tab (first tab in the centre) is the station log: logins, control taken and handed over, transmissions (frequency, mode, power, duration), tuning, safety cuts, station online, TRX connected…

<a id="disposition"></a>
## 11. Layout and separate windows

- `⧉` button at the top right of a panel: the panel opens in **its own window**, to place wherever you like (on a 2nd screen…). In that window, `⧉ Ramener` (bring back) puts it back in the dashboard. The **VFO A (MAIN)** and **VFO B (SUB)** displays each have their own (since 0.43.10): each can go to its own window, separately.
- **The whole dashboard in its own window**: `⧉ Fenêtre` button in the top bar. The dashboard reopens in a window of its own, without address bar or tabs, that you place and size wherever you like; its position and size are remembered for next time. The original tab shows « Dashboard ouvert dans sa fenêtre » (with a button to bring it back or to the front). Chrome must **allow pop-ups** for remote.op0p.be.
- **Install it as an app** (Chrome, Edge): `⤓ Installer` button in the top bar (or the install icon at the right of the address bar). Remote Station then gets its **desktop icon** and Start-menu entry and always opens in its own window. The button disappears once installed; to uninstall: ⋮ menu of its window → Uninstall.
- On the front-panel page (/ftdx101), **band maps** on each side of the TRX: VFO A's band on the left, VFO B's on the right (cluster spots around the VFO frequency; − / + (or Shift + wheel): range 5 to 200 kHz, or the whole band of the VFO (default: all the band's spots); when the calls do not fit, a **scrollbar** appears and the wheel scrolls the list (the VFO is kept in view, except for 15 s after you scroll by hand); in SPLIT both maps switch to ±10 kHz around their VFO; click a call: that VFO goes there; under the band name, ALL · FT8/4/2 · SSB · CW · RTTY shows only the spots of that mode, click again for all).
- On the front-panel page (/ftdx101), the digital modes have their own page: `📟 Numériques` button in the top bar (`✕ Fermer` closes it).
- The `⧉` button to the right of the tabs (at the very end of the row, after **TX CALL**; on the same line since 0.44.11 on a 1920 × 1080 screen) opens **all the digital modes** in a separate window. `RETOUR` (bring back into the dashboard) (or `Ramener ici` (bring back here) in the dashboard) puts them back.
- The `Space` bar (PTT) also works from a separate window.
- The layout is remembered: on the next load, the windows reopen in place if Chrome **allows pop-up windows** for remote.op0p.be (icon at the right of the address bar → Always allow).
- **Collapse a panel**: click its title (or `Enter` when the title has focus); a second click reopens it. Remembered in this browser.
- **Size of the whole dashboard**: `Auto 100 %` menu in the top bar (section 5), from 50 to 200 %.
- **Drag handles** (double-click: original size, remembered in this browser): under the waterfall (height of the waterfall and lists), between the two FT8 lists and between the two RTTY decoders (widths), on the left edge of the band map (its width), on the right edge of the logbook column titles (column widths).
- **Band map**: on a 1920 × 1080 screen or larger, it is a column of its own, **far right**, full height (the RX audio / DSP / Tuner / TX column sits just to its left). It only appears on tabs with spots (FT8 · FT4 · FT2, JT65, RTTY, WSPR, JTTY, CW). On a smaller screen it stays at the right edge of the centre window.

<a id="face"></a>
### 11.1 TRX front panels

Each supported TRX has its **front panel in the browser**: a separate page where **each key and knob does the same as on the TRX**, with the **digital modes** as in the dashboard (below the front panel, or in its own "digi" page). The dashboard remains the main page (logbook, remote voice…).

- **Same login** as the dashboard (no password to type again in the same browser), same `Prendre la main` button, same safety checks.
- The page only works when **this TRX is the one in service**; otherwise it says so.
- **Address**: your server's address followed by the path in the table, for example **https://your-server/ftdx101**.
- A key that has **no CAT command** does not work remotely: a message explains it, and the setting is made at the station.

| TRX | Front panel | Digital modes | Receivers |
|---|---|---|---|
| [**FTDX101D / MP**](#face-ftdx101) | /ftdx101 | below the front panel | 2: MAIN and SUB |
| [**FTDX5000**](#face-ftdx5000) (trial) | /ftdx5000 | /ftdx5000/digi.html | 2: VFO-A (MAIN) and VFO-B (SUB) |
| [**FTDX10**](#face-ftdx10) | /ftdx10 | /ftdx10/digi.html | 1 |
| **FT-710** (on trial, 0.44.61) | not yet (no photo of its front panel) | in the dashboard | 1 |
| [**FTX-1**](#face-ftx1) (Field head and Optima amplifier) | /ftx1 | /ftx1/digi.html | 2: SUB on the left, MAIN on the right |
| [**IC-7300**](#face-ic7300) | /ic7300 | /ic7300/digi.html | 1 |
| [**IC-7760**](#face-ic7760) (trial) | /ic7760 | /ic7760/digi.html | 2: MAIN and SUB |

The FTDX101MP front panel; below it, the digital modes (FT8, RTTY, WSPR, JT65, JTTY, CW, SSTV, Synchro) as in the dashboard. What each control does:

- **Band keys** act on the active receiver (MAIN or SUB); white LED under = MAIN band, blue above = SUB band. **MAIN / SUB**, **MAIN/SUB** choose the receiver (the chosen key is lit as on the TRX: MAIN white with black text, SUB blue). **RX** SUB = dual receive; **TX** MAIN / SUB = transmit VFO. SPLIT on: transmission moves to the VFO that is not selected (MAIN selected → TX SUB; SUB selected → TX MAIN); SPLIT off: it returns to the selected VFO; **MAIN⇆SUB** swaps (hold 1 s: copy MAIN → SUB).
- **MODE**: next mode; **hold at least 1 s**: the table of all modes, click the one you want. **SSB**, **CW** (switching to CW from another mode turns BK-IN on; BK-IN can then be turned off or on again without changing mode), **BK-IN**, **SPLIT**, **CLAR RX / TX**, big **CLAR** (hold: offset to zero), **LOCK**, **FAST** (1 kHz per notch) / **FINE** (1 Hz per notch).
- **NB DNR DNF NOTCH CONT APF**: top row SUB, bottom row MAIN; NB / DNR: short click on / off, hold at least 1 s: « NB LEVEL » / « DNR LEVEL » box on the screen (− / + or wheel). **Knobs**: wheel or drag; dual knobs: centre = inner knob, edge = ring; SHIFT ◎ WIDTH: WIDTH 300–4000 Hz in SSB with the default width in the middle, SHIFT −1200 to +1200 Hz; small orange LEDs above when not at default; hold the centre at least 1 s: SHIFT 0 and default WIDTH; the screen filter follows the width.
- **MULTI**: clarifier offset when CLAR is on, otherwise the function shown in the last box of the screen (« MULTI RF POWER » at first), chosen in **FUNC**. **FUNC** opens the function menu in the screen, used with the mouse: click a box (red frame), then click **−** (left of the box) or **+** (right), wheel over it or turn MULTI (RF POWER, MONI LEVEL, DNR LEVEL, NB LEVEL, VOX GAIN, VOX DELAY, ANTI VOX, R.FIL, MIC EQ, STEP DIAL, and in FM RPT, ENC/DEC, TONE FREQ of the selected VFO, read from the TRX; SPEED, PEAK, MARKER, COLOR, LEVEL for the page waterfall and, with control, the TRX scope (MAIN or SUB, selected side; changes made at the station are followed by the page); SPAN too (1 kHz to 1 MHz on the TRX, the page showing received audio, 5 kHz max). RADIO / CW / OPERATION / DISPLAY SETTING open the **TRX menus** as on its screen (sub-menus on the left, settings with their value read from the TRX on the right; click a setting then − / +, wheel or MULTI, with control: written to the TRX and read back; greyed settings are read-only). EXTENSION SETTING: at the station only. Grey boxes: not available remotely (memories, SCAN, DECODE, REC/PLAY). As on the TRX, some boxes grey out depending on the selected VFO's mode: RPT, ENC/DEC and TONE FREQ outside FM; MIC EQ in CW, DATA, RTTY and PSK; DECODE in FM.
- Below the panel, on one line: the big **PTT** button (hold, or the space bar) and **👁 Suivre l'opérateur**; below, the **MODES** row. Remote phone settings (microphone, audio input / output, equalisers, MONITORING, operator profile) are in the **TRX SSB** page, as from the dashboard, so the whole front panel fits on the screen (its width follows the window height). **MOX**: latched transmit (click: TX, next click: RX). **MONI**: hear your own modulation (« MONITORING », headphones; microphone on first). **Band map**: full-height column on the right.
- **TUNE**: tuner on / off; hold at least 1 s: tune (after confirmation). **VOX** (can only be switched off), **PROC**.
- **PHONES** jack: listen. `🎧 Stéréo MAIN | SUB`: switches dual receive on, then MAIN in the left ear and SUB in the right ear (handy in SPLIT with a headset).
- **Screen**: meters (S MAIN / SUB; TX: PO, SWR) with each receiver's filter (in CW, below the filter, the tuning indicator « − … + » as on the TRX: red mark in the middle = the pitch, small grey line = the strongest signal within ± 200 Hz; line in the middle (white) = tuned, it stays in the middle when transmitting; NOTCH on: a dip in the passband at its frequency; CONT on: a small shallow blue « V » at the top of the filter at the CONTOUR frequency, following the CONT knob (the deep dip is the NOTCH), as on the TRX), frequencies (click to type), ANT / ATT / IPO / R.FIL / AGC (click: next value), and instead of the TRX scope (not sent over CAT) the **spectrum and waterfall of the received audio**, MAIN | SUB side by side in dual receive (FAST: also switches the FTDX101's FAST key on the selected side, MAIN or SUB; LED read from the TRX); each part runs from 0 to the top of its filter passband (within the SPAN) so it fills its whole width; in the small filters next to the S-meters the spectrum is drawn on the filter scale. The **MULTI** box at the bottom of the screen shows, as on the TRX, the selected VFO's scope with an **OSCILLOSCOPE** (10 ms/div) and an **AF-FFT** (0–4 kHz with waterfall) below; click again to go back. Bottom row: SPAN (2 to 6 kHz), MONO (as on the TRX: a single VFO on screen, the selected one — meter left, large filter right, frequency, full-width boxes, one scope; MONO shown in blue; click again: MAIN and SUB), EXPAND (as on the TRX: meters reduced to their top part, flattened filters, frequencies moved up and larger scope; EXPAND shown in blue; click again: normal display), MULTI (FUNC menu), HOLD (freeze). Top right: **👥** and the number of connected members; click: their callsigns (connection IP address for administrators), who has control, and **messages** between members (🔔 beep and red dot when a message arrives), as in the dashboard; next to Take / Release control, your callsign (and the controller's if someone else). **👁 Suivre** (follow the operator, for remote training; below the front panel, right of Profil de …, greyed out for the one in control): your front panel shows the same screen as the operator (DISP, MONO, EXPAND, MULTI, 3DSS, FUNC menu); it turns on by itself when another member has control; one of those keys stops it, a click on 👁 Suivre restarts it. In the 📟 Digital page, the button of the same name follows the digital-mode tab. Above SSB CONFIGURATION, the **MODES** line (FT8/FT4/FT2, SSB, RTTY, WSPR, JT65, JTTY, CW, SSTV): SSB opens TRX SSB, CW opens TRX CW, the others open TRX DIGI (/ftdx101/digi.html) on that mode, or switch it there if already open. Right after: **DX Cluster**, as in the dashboard: opens the station's web cluster in its own window linked to the TRX (click a spot: the selected VFO goes there, with control); « open automatically at each connection » box (opens on the first click in the page). The server's cluster spots always reach the band maps.
- **Front-panel digital modes**: the **MODES** row opens **TRX DIGI** (digital modes page, /ftdx101/digi.html) on that mode (SSB: TRX SSB; CW: TRX CW); the mode shown there is lit in light blue. On that page: **LOGBOOKS** opens the station log in its own window (entry, list, sync to LoTW / eQSL / Club Log / QRZ, ADIF or Cabrillo export; all QSOs go to the same station log), **SYNCHRO** (FT8 / FT4 / FT2, WSPR, JT65 only), **Follow the operator** (same as the front-panel FOLLOW button), and on the tab line, right after SYNCHRO, the **TX call** choice (fluo yellow). Announcements are fluo yellow and blink for 1 s. Hover a call to see its DXCC country, distance and bearing.
- **FT8 / FT4 / FT2 on MAIN and SUB**: with DUAL RX on, both receivers are decoded at once: two waterfalls side by side (VFO-A · MAIN left, VFO-B · SUB right) with each VFO's frequency large — on red with « TX » for the transmitting VFO — and its mode; four columns (band activity and RX frequency for each VFO) separated by a grey line, each with its own scrollbar. **Width of each VFO** (0.44.52): drag the small light grip in the middle of the grey line (between the two waterfalls, or between the VFO-A and VFO-B columns) left or right: VFO-A or VFO-B gets wider, from 30 to 70 % of the width, waterfall and columns together; the setting is kept in this browser and also applies to JT65, WSPR, JTTY and CW; double-click the grip: half and half. Narrow screen (under 1100 px): the waterfalls are stacked, no grip. **TX line** (0.43.89, Station page reloaded): the DT column shows the **DT of your transmission**, as other stations see it (0.0 = signal started on time); in orange beyond 1.5 s (FT8) or 0.8 s (FT4): started too late, others decode your message badly or not at all; its tooltip says where the delay comes from (waiting for decoding, Station page, TRX). The lists stay **at the bottom**, on recent traffic; scrolled up with the wheel or the scrollbar to read back, they return by themselves 8 s later (0.43.86). Each waterfall has its RX / TX marks (the TX flag is blue on the VFO that doesn't transmit), **mouse-wheel zoom** (down to 300 Hz; the same for both waterfalls, so both VFOs show the same width), its own settings and a height grip. Double-click a message (or click its call) in a VFO-B column: the reply goes out on SUB; in a VFO-A column, on MAIN. The **TX VFO-A / VFO-B** buttons show and change it and follow the TX VFO chosen on the TRX. Two band maps: VFO-A on the left, VFO-B on the right, each with its own filters and scrollbar. Same in the **TRX DIGI** page opened from the **dashboard** (FTDX101 with DUAL RX): both VFOs may be on different bands, each band map shows its own VFO's band. DUAL RX off, or a single-receiver rig (FTDX10, IC-7300…): one waterfall, two columns and one band map.
- **JT65, WSPR, JTTY on MAIN and SUB**: same layout as FT8 in DUAL RX — two waterfalls side by side, VFO-A decodes on the left and VFO-B decodes on the right (WSPR: stations heard by each receiver; JTTY: activity and RX frequency of each VFO; double-click a VFO-B message to transmit on VFO-B), two band maps.
- **CW on MAIN and SUB**: FTDX101 in DUAL RX — two separate CW receivers: two waterfalls and two receive panes, each with its own filter, squelch, level, tone and speed. Click a waterfall to lock onto the nearest signal, hold the left button to drag the marker. Double-click a received callsign: it becomes the DX station and transmission moves to the VFO it was heard on.
- **CW zoom and TRX filter**: mouse wheel on a CW waterfall zooms around the pointer (down to 200 Hz wide). The two light-blue bars show that VFO's TRX filter (WIDTH or NAR) centred on the CW pitch, following the TRX. With control: drag a bar, or Ctrl + wheel on the waterfall, to set the TRX bandwidth.
- **RX MAIN / RX SUB (FTDX101 front panel)**: like the TRX RX keys — RX MAIN mutes or restores the MAIN receiver (e.g. to listen to SUB only), RX SUB switches DUAL RX on or off. Green LED = receiver on.
- **RTTY on MAIN and SUB**: two decoders, one per receiver, each with its waterfall and band map. Each decoder header shows the **VFO frequency large, as on the TRX** (red « TX » for the transmitting decoder) and the tracked signal frequency small. Decoders start on **1500 Hz**. The **frequency scale** above each waterfall **tunes the VFO** (wheel: 10 Hz per notch, 50 Hz when spinning fast; or drag), across the whole band, while the decoder marks stay put; set the marks **inside the waterfall** (click / drag; wheel there = zoom), as in FLDIGI and MixW. Height grip under the decoding windows. Default squelch 9 dB (about −6 dB SNR in 3 kHz).
- **RTTY macros and contests**: 12 personal macros (F1–F12, saved on the server under your call; right-click or ✎ to edit). **F11 « TX »** sends the typed text, **F12 « RX »** returns to receive. The editor lists the macro tags (FLDIGI standard fields) by group with help on hover and a preview. **Contests**: contest list taken from N1MM Logger+, editable exchange (<EXCH>), name, CQ / ITU zones, **serial number** (advanced by the TU macro once per station; −1 / +1 / ↺ 001), and a second row of 12 contest macros on F1–F12 when a contest is chosen (by default **F10 TX** = send the typed text, **F11 RX** = back to receive, **F12 Log** = QSO form); to its right, `RÈGLEMENT ↗` (rules) opens the contest's official rules (CQ WW RTTY, CQ WPX RTTY, ARRL RTTY Roundup, WAEDC RTTY), otherwise a web search for the rules, in a new tab. The QSO form keeps sent / received exchange and contest for Cabrillo.
- **SYNC** (LED on): SUB takes the MAIN frequency and the main dial then tunes both receivers together; click again: off. **KEYER**: CW electronic keyer. Clicking the **MIC/SPEED ◎ PROC** knob without turning: KEYER in CW, PROC in SSB (LED on; click again: off).
- Finer spectrum (2048-point analysis, each column keeps the strongest peak).
- **Band map**: right-hand column, full height. Its `⧉` button moves it into **its own window** (another screen, any size); `⧉ Ramener` or closing the window brings it back. Reopened on the next page load if Chrome allows pop-ups for the site.
- **Digital modes**: the `⧉` button at the end of the tabs opens them in their own window (with their band map, same connection); `⧉ Ramener sous la face avant` brings them back.
- **CONT/APF** ring around the NOTCH knob: CONTOUR frequency (10–3200 Hz); in CW with APF on: APF frequency (−250 to +250 Hz). Hold the NOTCH centre at least 1 s: NOTCH 1500 Hz, CONTOUR 1000 Hz, NOTCH / CONT / APF off. LEDs above SYNC, SPLIT, CLAR RX / TX, FAST, LOCK light orange when on. PROC only in SSB / AM on the transmit VFO.
- **PROC** / **KEYER**: bright orange LED above the MIC/SPEED knob while the processor (SSB) or keyer (CW) is on; click again: off.
- **DISP**, as on the transceiver, one click after another: MAIN waterfall → SUB above MAIN → MAIN | SUB side by side → enlarged filters (each receiver's width and shift with its audio spectrum) → back. To see SUB: `🎧 Stéréo MAIN | SUB`.
- **VC TUNE**: the small key switches the preselector of the active receiver on / off (orange LED, off when stopped). The large VC TUNE key, independent, makes the **outer ring** of the main dial tune the preselector (LED to its left); click again: the ring tunes the frequency of the **other receiver** than the selected one (SUB selected → VFO A, MAIN selected → VFO B). As on the TRX, a red « − … + » bar above the filter shows the preselector position.
- **S.MENU**: the **SCOPE MENU** as on the transceiver, over the top of the waterfall: SPEED, PEAK (peak hold OFF / LV1 … LV3), MARKER (filter passband and centre marker), COLOR, LEVEL (click left −, right +, or wheel). Closes by itself 3 s after the last action.
- No effect remotely (a message explains): ON/OFF, ZIN/SPOT, QMB, C.S, memories.

The picture is the front panel drawn by the Yaesu PCC-5000 software. Two receivers: **VFO-A = MAIN**, **VFO-B = SUB**.

**What the page shows**

- **The front-panel display** follows the TRX: VFO-A frequency, clarifier, ANT / ATT / IPO / AGC of MAIN and SUB, TX, mode, BUSY, NAR, FAST, LOCK, NB, MONI, KEYER, BK-IN, PROC, TUNER, HI-SWR; VFO-B display and the small filter displays (BW, SHIFT). When transmitting, the **TX** indicator turns bright red.
- **Below the front panel, on the left: an enlarged copy of the display**, laid out as on the TRX — VFO-A (MAIN) at the top, VFO-B S-meter bar in the middle, VFO-B (SUB) at the bottom. For each VFO, all ANT / ATT / FLT / IPO / R.FLT / AGC values are listed and the TRX's one lights up in yellow. Status grid on the right (TX, LSB, USB, CW, BUSY, AM, FM, NAR, FAST, RTTY, PKT, LOCK, NB): lit in white, TX in red. Top strip: VFO-A frequency (large) and VFO-B, clarifier, active VFO. FLT (VRF / μ-T) stays off: no CAT command.
- **On the right: the page's screen** — meters, frequencies, scope; CENTER, SPAN, 3DSS, MONO, MULTI, EXPAND, HOLD keys at the bottom. No DISP key on the FTDX5000. The scope and waterfall come from the **received audio** sent by the Station page.

**Controls**

| On the front panel | What it does |
|---|---|
| **A** / **B** | VFO of the main dial. **ANT**, **ATT**, **IPO**, **R.FLT** and **AGC** act on this VFO, as on the TRX. |
| **A ► B**, **A ⇄ B** | Copies VFO-A into VFO-B; swaps the two VFOs. |
| **CLAR/VFO-B** knob | VFO-B frequency, or clarifier offset with RX CLAR / TX CLAR. |
| **RX** / **TX** under the VFO-B display | RX: dual receive. TX: transmit on VFO-B (SPLIT). |
| Knob under each VFO | Centre: SHIFT; ring: WIDTH. |
| Dual knobs | MIC ◎ RF PWR, SPEED ◎ PITCH, VOX ◎ DELAY, MONI ◎ PROC, NB ◎ SQL, AF ◎ RF GAIN: as on the TRX. |
| **CONT/APF** of each VFO | CONTOUR ON / OFF (in CW: APF ON / OFF; only one at a time), key lit when on. **Press for at least 1 s**: CONTOUR frequency (100 – 4000 Hz, − / + or mouse wheel). Also in the dashboard, for both VFOs. |
| **R.FLT** (roofing filter) | AUTO → 15 kHz → 6 kHz → 3 kHz → 600 Hz → 300 Hz on VFO-A (600 and 300 Hz: optional filters); AUTO, 15k, 6k, 3k on VFO-B. The display lights the filter in use; the R.FLT box of the screen and the dashboard show and set it. |
| **MENU**, or the **MULTI** box at the bottom right of the screen | Opens and closes the FTDX5000 settings screen: RF POWER, MIC GAIN, PROC, MONI, VOX GAIN / DELAY, KEY SPEED, CW PITCH, NB, DNR, SQL, STEP DIAL. `Esc` also closes it. The TRX's numbered menu 001 – 176 stays at the station. |
| No CAT command | VRF, TXW, memories…: a message explains it. |

One receiver only: no MAIN / SUB, DISP, MONO or dual receive.

- **Screen**: S-meter, VFO-A large and VFO-B small (greyed), ATT / IPO / R.FIL / AGC boxes, filter (WIDTH, NAR, R.FIL 12k / 3k / 500 Hz, IF SHIFT, NOTCH, CONTOUR) and audio scope. Bottom row: CENTER, 3DSS, MULTI, EXPAND, SPAN, SPEED (waterfall speed).
- **Top indicators**: TX, VFO-A and VFO-B (green = receive, red = transmit), FINE, STEP.

| On the front panel | What it does |
|---|---|
| **BAND** | Band table on the screen. |
| **A/B** | Swaps the VFOs; long press: A → B. |
| **STEP/MCH** | Fast tuning (STEP indicator). |
| **FINE** | 1 Hz per step (the TRX's FINE key follows). |
| **CONT/APF** | CONTOUR, or APF in CW. |
| **VOX/MOX** | Click: VOX; long press: MOX. |
| **FUNC** knob | Sets the function of the box to the right of VFO-B, chosen in the FUNC menu (click the knob or the box). |

Same screen as the FTDX101 front panel (meters, filters, frequencies, boxes, scope, DISP, MONO…), but as on the TRX **SUB is on the left and MAIN on the right**. The band maps follow: VFO-B (SUB) on the left, VFO-A (MAIN) on the right.

**The screen**

- ANT, ATT, IPO, NAR, AGC boxes; frequencies with the last 3 digits (Hz) smaller; filters as on the TRX (white line, grey inside, spectrum in the passband).
- **Touch an S-meter**: METER table (PO, COMP, ALC, VDD, ID, SWR; TEMP not remotely). The 2nd scale under the S-meter and the needle when transmitting follow this choice.
- Status bar: "FINE" black on white, "FAST" in blue, "SPLIT" black on white (it flashes twice when switched on: added by the page), "S-DX" when Super DX is on.
- With the FUNC screen closed, **turning FUNC** sets the last box chosen, whose name is shown at the top right (e.g. RF POWER), with the "RF POWER 83W" frame on the scope, as on the TRX.

**The scope** (bottom row)

| Key | What it does |
|---|---|
| **D-MODE** | CENTER: frequency in the middle. CURSOR: fixed window where the green ▼ (receive) and red ▼ (transmit) move. FIX: window at the start of the band, "R ▶ / T ▶" at the edge when you go outside it. |
| **SCOPE** | MAIN or SUB (written below): scope of the chosen VFO. Its settings are in the FUNC screen. |
| **SPAN** | 5 kHz to 1 MHz, read from and sent to the TRX. The TRX's own scope does not go through CAT: the page shows the **received audio** (3 kHz). In CENTER, as soon as SPAN is wider than 3 kHz, this audio fills the whole width with its own scale ("received audio: 3 kHz (SPAN … on the TRX)" at the top right). In CURSOR / FIX: the real SPAN window, with the received audio at its frequency. |
| **SPEED** | SLOW1, SLOW2, FAST1, FAST2, FAST3, STOP table; press again: closed. |
| **3DSS**, **MULTI** | As on the TRX. |

**With the mouse on the scope** (with control):

- **Click** the spectrum or waterfall: that scope's VFO goes to the clicked frequency, like touching the TRX screen. On hover: the frequency under the mouse.
- In CURSOR / FIX, **drag with the left button**: the green receive ▼ follows the mouse (the received audio moves with it).
- **Right button** (click or drag): places the red line, the transmit frequency on the other VFO, and turns SPLIT on if it is off.
- **In SPLIT**, as on the TRX: in CURSOR / FIX, fixed SPAN window, red ▼ on the transmit frequency and green ▼ moving with the main dial; in CENTER, only the red transmit line moves.

**Keys**

| On the front panel | What it does |
|---|---|
| **MAG BAND** | Short press: next band (1.8 → 3.5 → 7 → 10 → 14 …). 1 s press: the TRX's band table (1.8 to 430). AIR and 70/GEN: not remotely. |
| **N/W MODE** | Short press: NARROW ⇄ WIDE (filter of the active receiver). 1 s press: mode table. |
| **SPLIT** | Virtual SPLIT, as in the dashboard: nothing is sent to the TRX before transmitting. **Press for more than 1 s**, as on the TRX: the other VFO takes the same frequency and SPLIT turns on — you transmit there (red ▼, fixed) and the main dial moves the receive frequency (green ▼, frequency in orange). |
| **CLAR** | 1st press CLAR RX, 2nd CLAR TX, 3rd CLAR RXTX, 4th off. The bands around the main dial turn red and the **main dial sets the offset** (10 Hz per step, 1 Hz in FINE); in CLAR RX the displayed frequency follows. Long press: offset to zero. |
| **DISP** | As on the TRX, at each press: normal screen → one VFO (the selected one) with the scope → MAIN and SUB one above the other, without scope, with their ATT / IPO / DNF / AGC boxes (click: change) → enlarged filters → back. ATT and IPO of SUB: the FTX-1 CAT only reads and sets them on the side in service ("—" until SUB has been); otherwise, on the TRX front panel. |
| **BACK** | Closes the open table. |
| **FINE/FAST** | Short press: FINE (fine tuning). 1 s press: FAST. The TRX follows. |
| **LOCK** | Administrators only. |
| **BUSY/TX** SUB / MAIN indicators | Red on the transmitting VFO. |
| Not remotely | QMB, V/M, M▸V, PMG, MOX, MESSAGE / PLAY / RECORD; VOX can only be turned off. **S-DX** (Super DX, weak-signal boost): no CAT command, set at the station. |

**Knobs**

| Knob | What it does |
|---|---|
| Main dial | Frequency of the active receiver. |
| **SUB DIAL** | VFO-B (SUB) frequency. Click: active receiver MAIN ⇄ SUB, as on the TRX (in dual receive only, for safety). |
| **SUB DSP** and **MAIN DSP** AF/RF/SQL | Centre: AF; ring: RF. **1 s press** (or click on its filter frame): DSP screen of that receiver — large filter, SHIFT, WIDTH, NOTCH, CONTOUR (APF in CW) tabs; turn to set, push: next tab, 1 s press: closed. |
| **FUNC** | **2 s press**: FUNC screen (below). Screen closed: turning sets the last box chosen. |

**The FUNC screen** (2 s press on FUNC; another 2 s press: exit)

- 3 pages SSB / CW / FM-C4FM, as on the TRX: D-LEVEL, ATT, IPO, DNF, AGC, MIC EQ, PROC LEVEL, TUNER, NB, DNR, ANT, TXW, RF POWER, MIC GAIN, AMC LEVEL, VOX GAIN / DELAY, MONI LEVEL, KEYER, BK-IN, CW SPEED / PITCH, BK-DELAY, ZIN, CW SPOT, RPT SHIFT, SQL TYPE, TONE FREQ…
- **Turn FUNC**: moves the orange frame. **Push FUNC**: sets the box (turning changes the value, push again: done). FWD / BACK: next / previous page. With the mouse: click a box, then − / + or the wheel.
- Page 3 (FM / C4FM): **SQL TYPE** in all modes (OFF, ENC, TSQ, DCS, PR FREQ, REV TONE); **TONE FREQ** (67.0 to 254.1 Hz) and **DCS** (023 to 754) in FM, greyed in other modes.
- **DTMF**: the TRX's DTMF CODE screen — keypad on the left, memories 1 to 10 on the right (▲ ▼), read from the TRX. Choose a memory and type the code (16 characters at most): it goes to the TRX when you stop typing (with control). A memory cannot be erased through CAT; nothing is transmitted from this screen.
- On the TRX only (no CAT command): APRS S.LIST / M.LIST, APRS BCN-TX, DG-ID TX / RX, HOME, REV, T-CALL.

**The TRX menus** (administrators)

- **RADIO**, **CW**, **OPERATION**, **DISPLAY**, **EXTENSION**, **APRS SETTING** (bottom box of page 3) and **APRS BEACON** (APRS BEACON box, in FM) are **for administrators only**; other operators get the message "réservé aux administrateurs", and the server checks it too.
- As on the TRX: title, sub-menus on the left, 5 settings on the right with their value read from the TRX ("lecture sur le TRX…" while reading); ▲ ▼, wheel or FUNC to scroll; BACK: back to the FUNC screen.
- **Click a setting** (yellow frame): its possible values appear below, the current one highlighted; − / +, wheel or FUNC: the value goes to the TRX and is read back. While the screen is open, the sub-menu is read again every 8 s.
- Values follow the TRX screen (Field head powers in tenths of a watt: 6.0W on battery, 10.0W on HF; RPT SFT FREQ in 50 kHz steps; APRS symbols "/> (Car)"…).
- **DATE&TIME**: read from the TRX; "Mettre à l'heure de votre PC" button (with control). **PRMTRC EQ** (TX AUDIO): labelled TRX EQ, set through the profiles ("Ouvrir TRX EQ" button).
- **Always blocked**, even for administrators (they would cut the station off): CAT-1 and CAT-3 link, MOD SOURCE, USB MOD GAIN, RPTT SELECT, PC KEYING, CW MEMORY 5, transmit equaliser (through the profiles), AUTO POWER OFF.
- Read but changed on the TRX: texts (MY CALL, APRS CALLSIGN, messages, status texts, groups…). No CAT command: WIRES-X, DAY / MONTH… At the station only: SD CARD, SOFT VERSION, CALIBRATION, RESET.
- **Caution**: BEACON TYPE set to AUTO or SMART makes the TRX transmit on its own.

| Menu | Sub-menus |
|---|---|
| RADIO | MODE SSB, AM, FM, DATA, RTTY, DIGITAL, WIRES-X |
| CW | MODE CW, KEYER |
| OPERATION | GENERAL, BAND-SCAN, RX-DSP, TX AUDIO, TX GENERAL, KEY/DIAL, OPTION |
| DISPLAY | DISPLAY, UNIT, SCOPE, VFO IND COLOR |
| EXTENSION | DATE&TIME, MY POSITION, SD CARD, SOFT VERSION, CALIBRATION, RESET |
| APRS SETTING | GENERAL, MSG TEMPLATE, MY SYMBOL, DIGI PATH |
| APRS BEACON | BEACON SET., AUTO BEACON, SmartBeac., BEACON TEXT |
| APRS FILTER | LIST SETTING, STATION LIST, POPUP, RINGER, MSG FIL. |

**Listening and modes**

- **🎧 Stéréo MAIN | SUB** button: dual receive, MAIN in the left ear and SUB in the right (the FTX-1 outputs both receivers in stereo over USB). Dual receive is only possible when one of the VFOs is above 118 MHz, not with two HF frequencies. In /ftx1/digi.html, the 2nd RTTY decoder then reads SUB, with its waterfall.
- In CW-L / CW-U, BK-IN is turned on automatically each time you switch to CW. Automatic FT8 transmission always uses the main VFO.

One receiver. The screen is the IC-7300's; no row of keys under the scope.

**The screen**

- **Top**: TUNE; the **TX** indicator (red on black when receiving in an amateur band, white on red when transmitting, crossed out outside the amateur bands); the mode in its blue badge (click: mode table); the filter drawing (it follows FIL1 / 2 / 3 and TWIN PBT); the FIL box (click: next FIL); the time; the MULTI knob box ("RIT ΔTX" when they are on); the orange **SPLIT** badge; **RFG** in orange under the mode when RF gain (RF/SQL) is not at maximum.
- **Below**: P.AMP, ATT, IP+, NB, NR, AN / MN, COMP, VOX, BK-IN, AGC indicators; **S/Po** bar graph (click: S/SWR, S/ALC, S/COMP, S/Vd, S/Id, the reading shown when transmitting); "VFO A" and the large frequency (click: type a frequency). On its right: RIT / ΔTX offset, or in SPLIT the other VFO's frequency (in red while transmitting; the transmit VFO becomes large).
- **Under the frequency**, by default: a scope strip and the meters, like the TRX's METER (ALC, COMP, SWR, Id, Vd, TEMP — the temperature is not read through CAT).
- A setting that changes (P.AMP, ATT, AGC, NB, NR, NOTCH, FILTER, COMP…) is shown briefly in the middle of the screen, as on the TRX.

**The TRX scope**

- The spectrum and waterfall are the IC-7300's own (CI-V 27 00, about 10 frames per second, relayed by the Station page only while an IC-7300 page is open): 0 in the middle, scale following SPAN (±2.5k → −2.0 … +2.0; ±250k → −200 … +200), edges in FIX.
- **Click the spectrum or waterfall**: the VFO goes to the clicked frequency (100 Hz steps, 10 Hz in CW; with control).
- Needed on the TRX: SET → Connectors → CI-V: "CI-V USB Port" = Unlink from [REMOTE] and "CI-V USB Baud Rate" = 115200. Otherwise the waterfall shows the received audio.

**Keys and knobs**

| On the front panel | What it does |
|---|---|
| **TWIN PBT** (top left) | Centre: inner PBT; ring: outer PBT; click: CLR (both to the middle). When you turn or push it (here or on the TRX), the **BW / SFT** frame shows for 2 s on the scope: passband, shift, filter drawing with its edges in Hz. |
| **P.AMP/ATT** | Click: OFF → AMP1 → AMP2; long press: ATT. |
| **MULTI** | Pushed: MULTI menu of the mode (RF POWER, MIC GAIN, COMP, MONITOR; in CW: KEY SPEED, CW PITCH), set by turning the knob. |
| **FUNCTION** | FUNCTION screen: P.AMP/ATT, AGC, NOTCH, NB, NR, IP+, VOX (BKIN in CW), COMP, TBW (WIDE / MID / NAR), MONI, with the state under each key (light blue frame = on). A click changes the setting on the TRX (VOX: can only be turned off remotely). |
| **MENU** | MENU screen, 2 pages (① ② and ↩ buttons): see the next table. |
| **M.SCOPE** | Large meter screen without scope (large frequency, large S/Po, ALC, COMP, SWR, Id, Vd, TEMP); 2nd press: default screen. |
| **QUICK** | QUICK MENU: BAND, SPLIT, A=B, A/B, TUNER, TUNE, LOCK. |
| **EXIT** | Closes the open table. |
| **▼ ▲** | Previous / next band. |
| **A/B** | Goes to the other VFO ("VFO A" / "VFO B" above the frequency; CI-V does not say which VFO is in use: the page follows it when A/B is pressed from the dashboard or on the TRX). Long press: A = B. |
| **MPAD** | Writes the frequency into the page's MEMO PAD. |
| **CLEAR** | RIT / ΔTX to zero. |
| **TRANSMIT** | Latched transmit. |
| **XFC** | In SPLIT, while you hold it: the two VFOs are swapped (you listen on your transmit frequency), restored when released. Outside SPLIT: nothing. |
| **AUTO TUNE** (CW) | Tunes the TRX to the strongest CW signal within ± 400 Hz of your pitch, found in the received audio (you must be listening to the TRX); with RIT on, the RIT is corrected. "AUTOTUNE" shows briefly; signal too weak: a beep. |

**The MENU screen**

| MENU → | What it does |
|---|---|
| **SCOPE** | SPECTRUM SCOPE. Row <1>: **SPAN** (±2.5k … ±500k), **HOLD**, **CENT/FIX** (in FIX: EDGE 1 to 4, edges sent by the TRX, "…k/10dB" grid, "<<" / ">>" when the frequency goes outside; long press: SCROLL-C / SCROLL-F), **EXPD/SET** (enlarged scope). Row <2>: **REF** (−20 to +20 dB with the main dial or the wheel, DEF = 0 dB; click again: done), **SPEED** (SLOW / MID / FAST), **MARKER** (T marker). **Long press on EXPD/SET**: SCOPE SET, 4 settings per page as on the TRX (Scope during Tx, Max Hold, CENTER Type Display, Marker Position, VBW, Averaging, Waveform Type, Waterfall…, colours read-only; **Fixed Edges**: the 3 edges of the current range, click = type "low-high" in kHz). With M.SCOPE, the scope goes under the large S/Po. |
| **AUDIO** | AUDIO SCOPE under the scope strip: FFT 0 – 4.0 kHz with its waterfall, oscilloscope on the right. FFT **ATT** keys (OFF, 10, 20, 30 dB; long press: OFF), **HOLD**, oscilloscope **LEVEL** (0, −10, −20, −30 dB), **TIME** (1, 3, 10, 30, 100, 300 ms/Div; 100 at start). ATT, LEVEL and TIME have no CAT command: they are set in the page and remembered in this browser. **EXPD/SET**: enlarged AUDIO SCOPE; long press: AUDIO SCOPE SET read from the TRX (Waveform Type Fill / Line and Waterfall Display can be changed, colours read-only). EXIT: back. |
| **VOICE** (voice modes) | VOICE TX. **T1 … T8 are your own voice memories**, recorded with your microphone and kept on the server: you find them on any PC (the IC-7300 keeps its own on its SD card). **Click T1 … T8**: the memory is transmitted in real time, with the PTT checks (control, bands, power, VOX, SWR); **1 s press**: repeated every Repeat Time seconds, 2 minutes at most; a click on a T key (or the PTT) stops it. **TX LEVEL**: transmit level of the memories (50 % = recorded level; DEF = 50 %). **REC/SET → REC**: choose T1 … T8, ● REC (microphone on: MICRO button under the front panel; 30 s at most), ■ STOP, ▶ to listen in the page (nothing is transmitted), NAME (16 characters, shown under the key), CLEAR. **REC/SET → SET**: Auto Monitor (you hear the memory while it goes out) and Repeat Time (1 to 15 s). |
| **KEYER** (CW) | Memories M1 … M8 of the TRX keyer, read from the TRX; a click sends the memory ("*" = contest number, counted after sending; −1 key to go back). The memories are edited on the TRX. |
| **METER** | The meters under the scope strip. |
| **SWR** | SWR GRAPH: SWR measured during your transmissions (TUNE, carrier, voice), as bars per frequency, red above 1.5; STEP 10k / 50k / 100k / 500k, BAR 3 to 13 bars; RECALL: graph centred on the frequency of the last SWR reading, without moving the VFO (click again: the graph follows the VFO again). The automatic ▷■ sweep does not transmit remotely. |
| **MEMORY** | The TRX memory channels read through CAT; click: frequency and mode into the VFO. |
| **SCAN** | PROGRAM (P1 – P2) or ΔF (± ΔF SPAN) scan, FINE; receive only; click PROG or ΔF again: stop. **SET**: SCAN Speed (Slow / Fast) and SCAN Resume (OFF / ON), read from the TRX; a click changes the value. |
| **MPAD** | MEMO PAD: ▲ ▼, DEL, DEL ALL, **EXPAND** (10 lines over the whole screen, without scope; click again: normal). |
| **SET** | TRX settings read through CI-V, 5 per page. **Can be changed**: Tone Control/TBW, Function, Display, Time Set (Date and Time set from this PC's clock) — click: next value, or − on the left / + on the right. The transmit part of Tone Control (SSB TX Bass / Treble, TBW WIDE / MID / NAR, AM and FM TX Bass / Treble) is also kept as **each operator's profile**: **TRX EQ** button of the SSB CONFIGURATION row ("Lire le TRX", "Essayer", "Enregistrer"); it is put on the TRX when you take control, and the station setting is restored when you hand it back. **Read-only**: Connectors (link with the station), language, REF Adjust, Calibration Marker, Inhibit Timer; Others: Information only (not Touch Screen, Reset, Emergency). SD Card: not remotely. |
| **RECORD**, **PRESET** | No CAT command. |

Photo of the controller (Icom). Two receivers: **MAIN on the left**, **SUB on the right**. The screen is the TRX's at power-on.

**The screen**

- **Left column**: ANT, P.AMP, ATT, DIGI-SEL, IP+, AGC, COMP of the selected receiver (click to change; cyan bar to the right of the key = on, grey = OFF). **1 s press on AGC**: table of AGC time constants (SSB, CW, RTTY, PSK, AM, FM × FAST, MID, SLOW) — the current box is changed with the main dial or the wheel, DEF = factory value, ↩ or EXIT close it; a mode is set while the TRX is in it. **1 s press on DIGI-SEL**: MULTI column with DIGI-SEL chosen (the MULTI knob sets the tuning). In CW / RTTY / PSK the 7th key becomes **1/4**: main dial 4 times slower, 25 Hz per step.
- **Each half** (MAIN, SUB): **ANT · BW · SFT** header (AN / MN; red NOTCH box when the manual notch is on), bar S-meter (S · 1 · 3 · 5 · 7 · 9 · +20 +40 +60 dB; when transmitting Po 0 – 200 W) and SWR, TX and power, "VFO [mode] [FIL]" and the large frequency. **RFG** in orange: that receiver's RF gain is not at maximum (turn the outer ring of AF-RF/SQL, usually to 12 o'clock). DUAL-W / SPLIT in the middle.
- **Click ANT, BW or SFT**: settings window for that receiver — ANT 1 to 4 and RX ANT; FIL1 / FIL2 / FIL3 and width (main dial, wheel or − / +); SFT: both PBTs together, CLR in the centre.
- **Click the mode**: MODE window (SSB — LSB below 10 MHz, USB above —, CW ⇄ CW-R, RTTY ⇄ RTTY-R, PSK ⇄ PSK-R, AM, FM, DATA = USB-D1 even below 10 MHz). Click FIL: next filter. ↩ or EXIT close these windows.
- **Frequency**: click a kHz or Hz digit → small ▼ above it; the main dial and the wheel (on the frequency) then change that digit (click the same digit again: ▼ removed). 1 s press on the MHz: 1 MHz steps. **Click the MHz**: BAND STACKING REGISTER (1.8 … 50, GENE: last frequency and mode of each band, remembered in this browser) and **F-INP** (TRX keypad or PC keyboard: "14.074" then ENT; SPLIT puts the typed frequency on SUB and turns SPLIT on; MEMO not remotely).
- **Small screen on the right**, in turn with the **SUB DISP** key: the meter (S, Po, SWR, COMP, ALC, Vd; click: METER window — needle reading when transmitting, or Multi-function bars), the filter of the selected receiver (grid, spectrum and waterfall of the received audio in the passband; FIL, SHARP / SOFT and MN appear on touch for 10 s), the band keys (1.8 … 50, GENE, F-INP).
- Message "TRX muet : RF deck alimenté et relié à la tête ?": the TRX does not answer. At the station: check that the RF deck (the large box) is powered and connected to the controller, then restart the IC-7760.

**The scope**

- SPECTRUM SCOPE: the TRX's own scope, sent over CI-V (without it: the received audio). In **DUAL**: MAIN at the top, SUB at the bottom, each with its waterfall, orange frame around the active VFO's. Without DUAL-W: one scope only (the current VFO's), needle meters at the top (SUB's greyed), larger frequencies.
- **Click**: ×3 magnifier around the clicked point; click in the magnifier: that scope's VFO goes to this frequency; click elsewhere: magnifier closed. Button **held and dragged**: the frequency follows the mouse.
- Header as on the TRX, with the settings read for the selected receiver: M (Max Hold), S, T (Scope during Tx), HOLD, speed ▸▸▸ / ▸▸ / ▸, RBW and VBW, CENTER / FIX / SCROLL, MAIN (red) or SUB (blue), "Grid 5k/10dB". Under the waterfall: frequencies in MHz and ±SPAN.
- **<MENU1>** row: SPAN (EDGE in FIX), HOLD, CENT/FIX (long press: SCROLL-C / SCROLL-F), MAIN/SUB (active VFO), DUAL (one or two scopes), EXPD/SET — as on the IC-7300. **1 s press on <MENU1>**: **<MENU2>** row — REF (wheel: ± 0.5 dB; 1 s press: 0 dB), SPEED, RBW (WIDE / MID / NAR), VBW (NARROW / WIDE), MARKER; another 1 s press: back. **1 s press on EXPD/SET**: SCOPE SET, 3 pages in the TRX's order (including Dual Scope Type, Dual Scope Auto Select, Fixed Edges of the current range). With the MULTI column open, EXPD/SET disappears.

**Keys and knobs**

| On the front panel | What it does |
|---|---|
| **MAIN** / **SUB** | Receiver of the main dial (white curved strip above the main dial). NB, NR, NOTCH, APF/TPF, TWIN PBT and FIL act on this receiver, as on the TRX. |
| **CHANGE** | Swaps MAIN and SUB; 1 s press: MAIN = SUB. |
| **DUAL-W** | Dual receive (also puts the scopes in DUAL). |
| **SPLIT** | Transmit on SUB. |
| **XFC** | While held: listen on the transmit frequency. |
| **RIT** / **ΔTX** / **CLEAR**, **RIT/ΔTX** knob | RIT / ΔTX offset; CLEAR: to zero. |
| **TWIN PBT** | Ring: width (BW); knob: shift (SFT) of the selected receiver. A BW / SFT frame shows for 2 s (on the left for MAIN, on the right for SUB); white LED as soon as the passband is shifted or narrowed; push (CLR): back to the middle. |
| **MAIN AF ◎ RF/SQL**, **SUB AF ◎ RF/SQL** | Volume and RF gain of each receiver. |
| **NOTCH** | OFF → AN → MN (no AN in CW). In MN: MN box to the right of FIL and NOTCH column on the right — POSITION with the MULTI knob or the wheel, WIDTH: WIDE → MID → NAR; orange "N" mark in the small screen. |
| **NB**, **NR** | Click: ON / OFF. **Press for at least 1 s**: settings column (NB: LEVEL, DEPTH 1 – 10, WIDTH 1 – 100; NR: LEVEL 0 – 15); click a box, then the MULTI knob. |
| **APF/TPF** | Audio peak filter (CW): OFF → WIDE → MID → NAR. |
| **TUNER** | Antenna tuner on / off; press for at least 1 s: tune (short transmission, with control). |
| **VOX/BK-IN** | In CW: BK-IN OFF → SEMI → FULL. In voice modes: VOX (can only be turned off remotely). |
| **TRANSMIT** | Latched transmit (click: transmit, next click: receive). |
| **AUTOTUNE** (CW) | Tunes the receiver to the received CW signal so that it falls on your pitch. |
| **MULTI** | Click: MULTI column on the right of the screen — RF POWER, MIC GAIN, COMP, DIGI-SEL, MONITOR (in CW: RF POWER, KEY SPEED, CW PITCH, DIGI-SEL, SIDETONE; in RTTY / PSK: RF POWER, DIGI-SEL, MONITOR). Click a box, then turn MULTI; short click on a box already chosen: ON / OFF (DIGI-SEL, COMP, MONITOR); ↩: exit. |
| **MENU** | The TRX MENU screen: see the next table. |
| **FUNCTION** | FUNCTION panel under the (shortened) scope: APF (CW), NOTCH, NB, NR, TRACKING / VOX (BK-IN in CW), TBW, MONI, DPD; click: next value or ON / OFF, blue frame = on. FUNCTION or EXIT closes it. |
| **M.SCOPE** | At each press: scope + MULTI-FUNCTION METER → METER only → scope only. A 1 s press on the meter scale of the large screen also shows the METER only. EXIT does not change this screen. |
| **QUICK** | Band table. |
| **EXIT** | Closes the open table or menu. |
| Indicators | Blue POWER: TRX linked to the station. White in TUNER, NB, NR, APF/TPF, NOTCH: function on. Blue in VOX/BK-IN. TX/RX: green when receiving, red for the transmitting VFO. |

**The MENU screen**

| MENU → | What it does |
|---|---|
| **METER** | MULTI-FUNCTION METER under the shortened scope: S, Po, ALC, COMP, SWR, Id, SUB S, Vd (TEMP cannot be read through CI-V); P-HOLD: peak hold. |
| **AUDIO** | The M.SCOPE screen. |
| **SWR** | Measured when transmitting. |
| **ANTENNA** | ANTENNA MEMORY: antenna 1 – 4 for each of the 12 frequency ranges (current range in light blue; click: next antenna); [ANT] Switch Manual / Auto; Temporary Memory; TYPE ANT1 – ANT4, RX-ANT and external tuner read-only. The ANTENNA MEMORY, TEMP-M and [ANT] SW settings are for administrators. Exit: ↩ or EXIT. |
| **SET** | **Tone Control/TBW**: RX (SSB, AM, FM, CW, RTTY, PSK: RX HPF/LPF, RX Bass, RX Treble) and TX (SSB: TX Bass, TX Treble, TBW; SSB-D: TBW; AM, FM: TX Bass, TX Treble) — click a setting: + / − window (or main dial, or wheel); ↩ or EXIT sends the value to the TRX. **Display** (3 pages, in the TRX's order: LCD Backlight, LED Bright, Display Font, Meter Response / Type / Peak Hold, Memory Name, Filter Effect Screen, Screen Saver, External Display, Opening Message; My Call and Display Language read-only). A list setting opens a choice window (value in use in light blue). **Others → Information**: firmware versions (not readable through CI-V: noted by hand, to update after a TRX update). **Network**: read-only, administrators; never changed remotely (it would cut the link between the controller and the RF unit). DPD Adjustment, SD Card, USB Flash Drive: on the TRX. |
| **MEMORY**, **SCAN**, **MPAD**, **RECORD**, **PRESET** | Greyed: not remotely yet. |

<a id="sdr"></a>
### 11.2 SDR page (like Flex SmartSDR)

New in 0.44.58, at **https://your-server/sdr** (`📡 SDR` button on the dashboard and on the front panels). It shows the band like Flexradio's **SmartSDR**: a large **spectrum** (panadapter) on top, the **waterfall** below, and **you tune the rig by clicking on signals**. It also works on a phone.

The spectrum comes from one of two **sources**:

| Source | Rig | What you see |
|---|---|---|
| **Rig scope** | IC-7300, IC-7760 | The rig's own scope (sent over CI-V). CENTER: ±2.5 kHz to ±500 kHz around the VFO; FIX: between the EDGE limits. IC-7760 in DUAL: MAIN on top, SUB below. |
| **RX888** | all rigs | The station SDR receiver (RX888 MkII, via SDR++ and the SDR agent): **0 to 60 MHz**, with zoom down to a few kHz. |
| **Simulated RX888** (0.44.61) | all rigs | To try the page without a receiver, like "Test without a radio" on the Station page: `Tester sans RX888 (simulation)` button, or `SRC` → "RX888 simulé (démo)". **Made-up** 0–60 MHz spectrum (CW, FT8, SSB, broadcast, a signal at each cluster spot), orange "SIMULATION" banner. Clicks still tune the real rig. |

- **AUTO** (`SRC` button): the page switches to the **RX888** by itself when the selected receiver is on the RX888 antenna (**ANT 2**), and back to the rig scope with another antenna. On a rig without a scope (Yaesu), the RX888 stays on screen with a banner "the RX888 listens to the ANT 2 antenna". `SRC` also lets you force either source.
- **Flag** of each receiver (A = MAIN, B = SUB): antenna, filter width, **TX** (red: the transmitting receiver; SPLIT on the IC-7300), the **large frequency** (click to type it, e.g. 14.074 or 14074) and the mode. **Red** line: transmit frequency; yellow: the other receiver. The **B** flag only appears when the SUB is listening (DUAL RX, DUAL WATCH on the IC-7760), is selected (on the rig or with `B · SUB`) or transmits in SPLIT (0.44.59).
- **Grey passband** on the spectrum and the waterfall. Its **edges can be dragged**, on the spectrum **or in the waterfall** (grab the **small grey handles**, one on the spectrum and one in the waterfall on each side: they sit in front of the VFO line, which is very close to the edge in SSB; the width is shown while dragging, with "max" when the rig cannot go wider, for example 4.0K in SSB on Yaesu rigs; if the passband is narrower than the handles, the drag direction picks the edge): one edge moves, the other stays put; with **Shift**, both edges move apart or together. Icom: this is TWIN PBT; on the IC-7760, dragging wider than the filter also widens the filter (BW). Yaesu (0.44.62): the width (WIDTH, in the rig's steps) and IF SHIFT; NARROW is switched off by itself. `PBT CLR` (Icom) or `SHIFT 0` (Yaesu) centres the passband again.
- **One panorama per VFO** (0.44.62, RX888 and simulated RX888): on rigs with two receivers (FTDX101, FTX-1, FTDX5000, IC-7760), when the SUB is in use, the VFO A panorama is at the top and the VFO B panorama at the bottom, each with its own waterfall, band and zoom (for example 20 m at the top and 40 m at the bottom). Click, wheel and `BAND` in a panorama act on its VFO. On single-receiver rigs (IC-7300, FTDX10, FT-710), a single panorama. `DISP` → "Un panorama par VFO": untick to go back to one panorama showing A and B. With the IC-7760 scope, the rig's DUAL does the same.

| Gesture | What it does |
|---|---|
| **Click** on the spectrum or waterfall | The passband moves under the mouse (in CW: the signal right on frequency). |
| **Click a spot** (callsign at the top of the spectrum) | The rig tunes to the DX cluster spot. |
| **Wheel** | Zoom around the pointer, like KiwiSDR and OpenWebRX (0.44.85): up = narrower, down to 1 kHz wide (RX888); rig scope: next / previous SPAN. Below ~5 kHz the picture is enlarged without more detail (one FFT point ≈ 61 Hz, 30 Hz with `--fft-max 21`). `DISP` › « Molette sur le spectre » (wheel on the spectrum): « Accord » (tuning) for the reverse. |
| **Ctrl + wheel** (or ← → keys) | Tuning step (AUTO: 10 Hz in CW / RTTY / DATA, 100 Hz in SSB); Shift: × 10. |
| **Drag** the background | RX888: moves the view along the band (the frequency does not change). Rig scope: continuous tuning. |
| **Drag a receiver line** | Continuous tuning. |
| **Drag an edge** of the passband (spectrum or waterfall) | Widens or narrows the filter; **Shift**: both edges together. |
| `+` `−` buttons | Zoom (RX888, width halved or doubled) or rig scope SPAN. |
| **Right-hand scale** (RX888, dBFS) | Drag up / down; wheel: range; double-click: automatic. |
| Grey bar between spectrum and waterfall | Drag: their heights. |

- Left column: `BAND` (bands; the rig returns to the last frequency and mode used on each band, and the RX888 view covers the band), `ANT` (receiver antenna), `DISP` (waterfall colours, black level, contrast, duration, average, peak, spots, band edges, tuning step; rig scope controls: CENTER / FIX, SPAN, EDGE, SPEED, HOLD, REF, DUAL), `SRC` (source).
- Right panel (`☰` button on a phone), in the manner of OpenWebRX and KiwiSDR (0.44.86): **Receiver** (large frequency — click to type it, 14.074 or 14074 —, band list, S-meter, A · MAIN / B · SUB), **Modes** (LSB, USB, CW, AM, FM, DATA; the rig's other modes under « Autres modes… »), **Digital modes** (FT8, FT4, FT2, WSPR, JT65, MSK144, RTTY, JTTY, SSTV, FreeDV, FreeDATA, CW: opens the Remote Station decoder, attached to the dashboard that opened this page with 📡 SDR; with control, the rig goes to the right mode and, in FT / MSK144 / RTTY, to the band's calling frequency), **Zoom** (− + Band All ◎ recentre), **Waterfall** (automatic black, black, contrast, colours), then filters (Icom: FIL1 / FIL2 / FIL3, BW − / + on the IC-7760, PBT CLR; Yaesu: ready-made widths — SSB 1.8K to 4.0K, CW 50 to 2.4K, DATA and RTTY 250 to 4.0K —, `NAR` and `SHIFT 0`), listening and volume.
- Everything goes through the server as on the dashboard: you need **control** to tune, and the same safety rules apply.
- **Two screens** (0.44.60): SDR page on one screen, dashboard on the other. Take control **on the dashboard**: the SDR page shows `Main partagée` (shared control) and tunes the rig with that control, **without taking it**. The dashboard follows the frequency and mode and stays **ready to transmit** (PTT, FT8…). Transmitting, TUNE and power stay on the dashboard. Clicking `Main partagée` takes control on the SDR page (the dashboard can then no longer transmit).

> [!NOTE]
> **RX888 setup (administrators).** SDR++ keeps the RX888 on the station's Windows PC. The small **SDR agent** (Node.js 22) computes the spectrum on that PC and only sends the lines of the open views: a few kB/s instead of the RX888's 256 MB/s. In SDR++: RX888 source (SDDC), **64 MS/s**, centre frequency **32 MHz** (0 to 64 MHz). **IQ Exporter** module (Module Manager): **Baseband** mode, **TCP (Server)**, 127.0.0.1, port 1234, **Int16**, then Start. Install Node.js 22 or later, then save `https://your-server/agent/agent-sdr.js` and `agent-sdr.cmd` in a folder. SDR page → `SRC` → `⚙ SDR agent` → new code. In that folder, once: `node agent-sdr.js --serveur https://your-server --appairer CODE`. Run `agent-sdr.cmd` (it restarts the agent if it stops). `node agent-sdr.js --etat` checks the link with SDR++ and measures the sample rate. Options: `--centre 32` (MHz, if SDR++ is not centred on half the sample rate), `--bande 0-60`, `--ips 10` (frames per second), `--fft-max 20` (2^20 points: 61 Hz per point at 64 MS/s). Rig antenna used by the RX888: `"sdrAnt": 2` in config.json.

<a id="numeriques"></a>
## 12. Digital modes

The centre tabs: **Modes**, **FT8 · FT4 · FT2**, **RTTY**, **WSPR**, **JT65**, **MSK144**, **JTTY**, **CW**, **SSTV**, then **Logbooks**, the `Log QSO` button and **Synchro**. With control, clicking the tab of a digital mode (FT8 · FT4 · FT2, RTTY, WSPR, JT65, JTTY, SSTV) puts the TRX in **DATA-U** (USB-D on the IC-7300) on the VFO being received, even below 10 MHz; the **CW** tab puts it in CW (CW-L below 10 MHz, CW-U above; CW-R / CW on the IC-7300), unless it already is. On the right of the FT8 · FT4 · FT2, RTTY, WSPR, JT65, JTTY and CW tabs, the **band map** shows the DX cluster spots (see 12.3, « Band map »). You have **no software to install** (no WSJT-X, FLDIGI…): everything happens in the page.

- **Decoding runs on the server**, on the server's (synchronised) clock: the time on your PC and on the club PC does not matter.
- The TRX audio is only sent while someone is listening or watching a digital-mode tab: decodes start a few seconds after the tab is opened.
- **Frequency list** (at the top of each tab): choosing a line sends the TRX to that frequency, in **DATA-U** (in CW for the CW tab). You need control. The `↺` button next to it brings the TRX back to the chosen frequency if someone has turned the VFO in the meantime.
- **Waterfall**: each tab shows the scrolling spectrum from 0 to 3000 Hz. A signal is a coloured trace; its horizontal position is its audio frequency.
- **Status line** (on the right of the tab bar): reports problems (station offline, audio not enabled, TRX not in DATA-U…) or the decoder state.
- **Transmitting** in FT8 · FT4 · FT2, MSK144, RTTY, JTTY, CW and SSTV, under the **TX call** chosen in the Correspondant line (ON5VL or your callsign). You need control and transmit permission. WSPR and JT65 are **receive**-only for now *(soon)*.

**Waterfall settings** (above the scale, shared by all tabs and remembered in your browser)

| Setting | What it does |
|---|---|
| **Gain** | Contrast: further to the right, weak signals stand out more. |
| **Zéro** (zero) | Background level: further to the right, the background is brighter. |
| **Plat** (flat) | Makes the background noise even across the whole width (corrects the slope of the TRX filter). Leave it ticked. |
| **Couleurs** (colours) | JTDX (default: blue noise, yellow signals, strong ones in red), blue, rainbow, grey. |
| **Vitesse** (speed) | Fast, normal or slow scrolling (slow = more compact signals and more history), like JTDX's "Spd". |
| `↺` | Restores the default settings. |
| Handle below the waterfall | Drag it up or down: height of the waterfall and of the lists (double-click: original size). |

<a id="ft8"></a>
### 12.1 FT8 · FT4 · FT2

FT8 is a digital mode designed for very weak signals: each station sends a short message for 15 seconds (a **period**), then listens during the next period. A complete QSO takes about a minute and a half. **FT4** is twice as fast (7.5 s), **FT2** faster still (3.75 s).

**The bar at the top of the tab**

| Command | What it does |
|---|---|
| `FT8` / `FT4` / `FT2` | Chooses the mode; the TRX goes to that mode's calling frequency on its band. FT2 is the fast mode of Decodium (IU8LMC), incompatible with the "FT2" of WSJT-X Improved. |
| Frequency list | Calling frequencies per band (e.g. 14.074 · 20m), and QO-100 (section 12.9). With `↺`, RX / TX, TX ← RX and RX ← TX, it is in **each VFO's bar**, above its waterfall: in dual receive, VFO-B has its own list (it goes to the chosen frequency, in DATA-U, without touching VFO-A) and its own RX / TX frequencies. FT8 / FT4 / FT2, Période, Activité and DX stay at the top, shared by both VFOs. At the end of each VFO bar, right of TX … Hz: `SYNCHRO` (clocks, link delay, median DT); to go back to the mode, click SYNCHRO at the top of the window or `RETOUR` (during the synchro, RETOUR goes back to the mode page; elsewhere it closes the window and goes back to the dashboard). |
| `↺` | Brings the VFO back to the frequency chosen in its list (DATA-U). |
| RX … Hz / TX … Hz | Receive (green) and transmit (red) audio frequencies within the 3 kHz passband. |
| `TX ← RX` | Transmit on the same audio frequency as receive. |
| `RX ← TX` | Receive on the transmit audio frequency. |
| **Période** (period) AUTO / 0/15 / 15/30 | Which period to transmit in. « AUTO »: opposite to the chosen correspondent (almost always what you want); « 0/15 » = the 1st period (0 to 15 s, and 30 to 45 s, in FT8), « 15/30 » = the 2nd (15 to 30 s, and 45 to 60 s). In FT4: 0/7,5 and 7,5/15; in FT2: 0/3,75 and 3,75/7,5. |
| **Activité** NORMALE / HOUND · FOX / HOUND · SuperFox | FT8 only. To work a **DXpedition** running FOX or SuperFox (see "HOUND" below). Chosen by whoever has control, for the whole station; purple when a HOUND mode is on. |
| ☐ **Spot cluster** | Each QSO logged (« QSO terminé » window, automatic logging or the Log QSO form of the RTTY, JTTY and CW tabs) is also spotted on the DX cluster under **your operator call**, not the TX call (same box in the « QSO terminé » window and in the TRX SSB / TRX CW pages). Independently of this box, the FT8 / FT4 / FT2 stations **decoded** by the station are sent every 5 minutes to **PSK Reporter** (pskreporter.info), under the station call and locator, as WSJT-X does. |
| `DUAL RX` (FTDX101) | Purple when both VFOs are shown (two waterfalls, four columns, two band maps). Click: only one VFO shown (VFO-A), the rig keeps its dual receive; click again: both. With the rig in single receive, the click turns DUAL RX on in the rig (with control). |
| `■ Arrêter` | At the end of the Tx1 to Tx7 message line, right of the free text (black background, red frame). Stops automatic transmission at once ("Halt Tx"). The `Space` bar does the same. |
| Clock | Server UTC time. |

**The waterfall**: **left click** = receive frequency (green « RX 1500 » flag and green line), **right click** = transmit frequency (red flag and red line). Button **held down** (left for receive, right for transmit): the line follows the mouse continuously, as in RTTY and CW (FT8 · FT4 · FT2, WSPR, JT65, JTTY); members following the operator see it move. **Single-receiver rigs** (IC-7300, FTDX10, FTDX5000…, since 0.42.40): the waterfall settings (**Gain**, **Zéro**, **Plat**, **Couleurs**, **Vitesse**, ↺) are on the same line as the band, ↺, RX / TX and SYNCHRO, on the right — a single line above the waterfall. **Since 0.44.10** this line is more compact so it fits a 1920 × 1080 screen with « 2 à la fois » and « Spot cluster »: shorter Gain / Zéro sliders, **🎨** (colours: JTDX, blue, rainbow, grey) and **⏱** (speed: fast, normal, slow) lists; the full name shows on hover. It only wraps to two lines in a narrower window (below about 1,850 pixels). **Since 0.44.12** the **Gain** and **Zéro** sliders stretch into the free space of the line (up to about 160 pixels) and their **value** (−20 to +20, 0 = default) shows in yellow to the right of the slider, updated while you move it (also in the other waterfall settings bars). In dual receive, each waterfall keeps its own settings line.

**Arriving on the FT8 / FT4 / FT2 page** (tab clicked, or page opened from the dashboard; since 0.42.53): if you have control and the rig is not on a calling frequency of the mode — e.g. moved to 20 m SSB at 14.205 MHz —, it goes by itself to its band's one (14.074 MHz in FT8, in DATA-U / USB-D) and the page says so. Nothing moves during a transmission or a running sequence, nor if the rig is already in the FT segment (within 3 kHz). To change band afterwards: calling-frequency list (« 40 m · 7 074 kHz ») on the line above the waterfall. **RTTY page** (since 0.42.69): likewise, the rig goes to its band's RTTY frequency (e.g. 40 m: 7.074 FT8 → 7.040 MHz, DATA-U / USB-D) unless it is already in the RTTY segment (within 10 kHz, FT8 / FT4 / JT65 frequencies excluded); also from the front-panel MODES buttons.

**The lists** "Activité de bande" and "Fréquence RX": **left click** on a line = receive on that message's frequency, **right click** = transmit on that frequency, **double-click** (or click on the underlined call) = answer that station (correspondent). This reminder is no longer written in the Fréquence RX column header (since 0.42.38), to leave room for the DXCC table.

**The spectrum**, below the waterfall (like WSJT-X's "Spectrum"): green curve of the level of each audio frequency, averaged over the last lines (same Gain, Zero and Flat settings as the waterfall); a signal stands out as a peak. At the top left of the spectrum, `X1` / `X2` / `X4` set its **speed**: X1 = average over about 6 s (calm curve, steady signals stand out), X2 = about 2 s, X4 = almost instant (kept in this browser). They only set the curve; the waterfall's scrolling speed is chosen in its "Vitesse" list. The **handle between the waterfall and the spectrum** sets the waterfall height; the **handle at the very bottom** sets the spectrum height (double-click: original size). With dual receive, VFO-B has its own spectrum, of the same height.

**The two message lists**

- **Activité de bande** (band activity, on the left): all decoded messages. **CQ** calls are in green, messages addressed to your TX call (ON5VL, OR0L or yours) in red, your own transmissions in yellow. `Effacer` (clear) empties the list.
- **Fréquence RX** (RX frequency, on the right): only the messages close to your receive frequency, i.e. your QSO in progress. Each list has its own `Effacer` (clear) button: the band activity one clears the history of both lists, the RX frequency one clears only that list.
- A line separates each period; messages are in chronological order.
- **Width of the two lists**: drag the vertical line between them (double-click: half and half).

| Column | Meaning |
|---|---|
| UTC | Start of the period in which the message was received. |
| dB | Signal-to-noise ratio (as in WSJT-X): −24 = very weak, +10 = strong. This is the report you send. |
| DT | Time offset of the signal (seconds). Close to 0 when everything is in step. |
| Fréq | Audio frequency of the signal (Hz). |
| Message | The decoded text, e.g. "CQ F4ABC JN18". A mark **a1**…**a7** at the end means a decode obtained with a priori help (see below). |
| PFX | DXCC entity prefix of the transmitting station (e.g. ON, F, DL, EA8). |
| Pays | DXCC country of the transmitting station. With dual receive (two VFOs), the Pays and km columns are hidden for lack of room: the **prefix** and **azimuth** (bearing) remain. |
| km / Az | Distance and direction (azimuth in degrees) from the club. "≈": approximate (no locator in the message, centre of the country). |

- **Stations already worked**: messages from a station already in the log **under the current TX call**, on the same band and in the same mode, are shown green and struck through ("worked before"). With another TX call, only QSOs made under that callsign count. A station is struck through **as soon as the QSO ends** (RR73 / 73), even before it is saved in the logbook. When calling CQ, the automatic sequence **never answers by itself** a station already worked on this band in this mode (a message says so): double-click its message to answer anyway.

**Messages Tx1 to Tx7** (below the lists, as in WSJT-X)

| Message | Example | When |
|---|---|---|
| `Tx1` | F4ABC ON5VL JO20 | Answering a CQ (your callsign and locator). |
| `Tx2` | F4ABC ON5VL −12 | Giving the correspondent a report. |
| `Tx3` | F4ABC ON5VL R−12 | Acknowledging their report and giving yours. |
| `Tx4` | F4ABC ON5VL RR73 | Everything received, goodbye. |
| `Tx5` | F4ABC ON5VL 73 | Last message. |
| `Tx6` | CQ ON5VL JO20 | Calling CQ. |
| `Tx7` | free text | Free message of 13 characters at most. Right click or `✎` to edit it. |

- **Clicking a Tx message** sends it **every period** (one in two) until an answer comes, like WSJT-X's "Enable Tx". You need control, the transmit VFO in **DATA-U** and power within your limit.
- **Answering a station**: click its **callsign** (dotted underline) or **double-click** its message. It becomes the correspondent (callsign, locator, report) and, with control, the right message goes out in the next period, opposite to theirs. A click elsewhere on the line only sets the receive frequency.
- **The sequence advances by itself** from the answer: their locator → Tx2; their report → Tx3; R+report → Tx4 (RR73); RRR or RR73 → Tx5 (73). After RR73 or 73: end of QSO and the **Enregistrer le QSO** form opens already filled in (or the QSO is saved by itself, depending on **Paramètres Logbook**).
- **Keys F1 to F7** (FT8 / FT4 / FT2 and JT65 page, since 0.42.36): like a click on **Tx1 to Tx7** (F7 = free text); **Esc** = `■ ARRÊTER`. F1 no longer opens the browser help and F5 no longer reloads the page in this tab (Ctrl + F5 still reloads). With control only, like the buttons.
- **Après un QSO** (after a QSO, list in the FT8 bar, right of Paramètres Logbook), when you call **CQ** (Tx6), like WSJT-X with "Call 1st" and Tx left enabled:
   - **CQ : répondre au suivant, sinon relancer CQ** (default): the station answering your CQ (the strongest) is taken by itself, and the waterfall's **green RX line** moves to its tone (like WSJT-X; the Fréquence RX window then shows its messages); at the end of the QSO, if others were calling you meanwhile (within the last 2 periods), the strongest is taken in turn (« … vous appelait aussi »), otherwise CQ starts again by itself. A station already worked in this run is not taken again. The watchdog stops a CQ left unanswered (same message for a few minutes); `■ Arrêter` stops everything.
   - **Toujours CQ : après chaque QSO (même un appel)** (always CQ, since 0.42.41; **default setting since 0.42.52** — ■ ARRÊTER or Esc if you do not want to continue): like the previous one, but also when **you had answered a CQ** (Tx1): at the end of the QSO (73 received or sent), answer to the next station that was calling you, otherwise **your CQ is called again by itself** on your transmit frequency.
   - **CQ : répondre au 1er, puis arrêter**: the answering station is taken by itself, but transmission stops at the end of the QSO.
   - **Arrêter (répondre à la main)**: nothing is taken by itself; double-click the station to answer.
- **Sans réponse** (no answer, list right of Après un QSO: **3, 4** (default), **5, 6, 8 tries** or **jamais** = never): when the correspondent stops answering, after this number of sendings of the **same message** (Tx1 call, Tx2 report or Tx3 R + report) and one more listened period (his answer to the last sending is still awaited), he is dropped: when calling CQ with "répondre au suivant", immediate answer to **another station that was calling you** (the strongest, heard in the last 2 periods, not already worked), otherwise **CQ again**; in the other cases (you were calling him with Tx1, or "répondre au 1er, puis arrêter"), transmission stops. The count restarts as soon as he answers (the message changes). A dropped QSO is not offered to the logbook. "Jamais": like WSJT-X, it insists until the watchdog.
- **Waiting for the decode before transmitting** (since 0.42.43): during a QSO (or a CQ awaiting an answer), the sequence waits for the **decoder's normal pass** of the period that just ended before starting the next transmission — it arrives 0.5 to 1.5 s after the start of your period (audio coming from the club over the internet, then computing). So the right message (R+report, RR73, 73…) goes out directly, instead of a first message "as if nothing had been received" replaced 1 s later. Transmission may therefore start up to ~1.5 s after the start of the period in FT8 (decoders on the other side accept it: slightly larger DT). The **first message after your click** (Tx button, F1 to F7 key, double-click) does not wait: it goes out at the start of the next period (or right away if your period has just begun: about 0.5 s to build the signal at the club's Station page since 0.42.46, a little more if the link to the club is slow).
- **2 à la fois: two QSOs at the same time** (0.43.85, like MSHV "Multi Answering"): calling CQ with the box ticked, a **2nd correspondent** (the best of those calling you, call less than 30 s old, not already worked) is handled **at the same time** as the first. Each transmission carries **two signals**: on your TX frequency and **60 Hz higher in FT8** (**100 Hz in FT4**), each at **half amplitude**: same peak power, but **−6 dB for each station**. The signal is no longer constant-envelope: keep a moderate audio level and **ALC at 0**. Each QSO follows its own sequence (report, R-report, RR73); both TX lines appear in the list; when the first QSO ends, the 2nd becomes the first and another calling station takes its place. Two QSOs ended in the same transmission: two log forms, one after the other. The **club's Station page must be reloaded** (version 0.43.85); with an older Station page, the box keeps the old behaviour below.
- **Old "2 à la fois" behaviour** (Station page before 0.43.85): , box right of `SYNCHRO` in the VFO-A bar, with **Spot cluster**, since 0.43.7; MSHV's multi-answering, WSJT-X's FOX): when calling CQ, at the moment RR73 is sent, the next station of the queue that was calling you (with its locator, on the same period) gets **its report in the same transmission**: "DL1AAA RR73; G4BBB <ON5VL> -08". It answers R-report, you send RR73 (maybe with the next one)…: **one QSO every 30 s** instead of every 60 s. FT8 only; standard callsigns (no "/"); the report is rounded to an even number (message format); your call is sent hashed (<…>), known to the station from your CQ. Recent WSJT-X, JTDX and MSHV decode this message; if the station does not answer, its report goes again as a normal message ("G4BBB ON5VL -08"), counted in Sans réponse. If the correspondent sent RR73, our 73 is replaced the same way by "RR73;" + report to the next one (0.42.56). Compound callsign (F5OYA/P, HA/ES3H…, since 0.42.58): it is sent as its hash, "DL1AAA RR73; <HA/ES3H> <ON5VL> -06"; the station concerned reads it in clear (its software knows its own call), the others see "<...>". This message joins the end of one QSO and the start of the next: it cannot answer two new callers at once. A station put on top by hand (★) goes first, alone. The club Station page must have been reloaded after the update. Since 0.43.84, the next station may have called up to **2 minutes** earlier (before: 30 s, and a station that called only once was not taken).
- **RR73 not received** (0.43.84): if the correspondent sends their R-report again right after your RR73 (they did not get it), the **RR73 goes out again** (twice at most, like WSJT-X) instead of a CQ; the QSO is not logged twice.
- **File d'attente** (queue, below the Tx1 to Tx7 messages, since 0.42.41; the alternative to MSHV's multi-QSO): during a QSO, the stations **calling you** are shown in the order they will be taken (number, call, report, how long ago); **Shift + click** on a call in a list (or Shift + double-click on a message) **adds** a station that is not calling you (✋, called with Tx1 in turn, on the period opposite to its own). At the end of the QSO (or when the correspondent stops answering, see Sans réponse), the next one is taken without losing a period: first the one put **on top** (★, click it), then those added by hand, then the strongest of the callers. **✕** removes it, `Vider` empties the queue. Callers silent for 2 periods disappear; already-worked stations are struck and skipped. Stations added by hand are also called one after the other when you are not calling CQ. With control only.
- **Changing the transmit frequency while transmitting** (right-click on the waterfall or a list, TX ← RX): the signal moves **at once** to the new frequency, at the same point of the message, without waiting for the next period (like WSJT-X); the TX line of the list shows the new frequency. A club Station page not yet reloaded applies the change at the next period.
- **Émission FT : …** (FT transmission, top right, before the audio status): the sound output to the TRX on the club Station page, where the signal leaves from — « sortie son du club active (USB Audio CODEC) · niveau 30 % · ALC limité à 10 % » in green; in yellow or red, what prevents transmission (no sound output chosen, output paused). It is set on the club PC's Station page (administrators: « page Station » link), « Audio du TRX » frame. **Administrators**: on that same line, `−` / `+` set the **transmit level** (5 % steps) and the **ALC max** list sets the **ALC limit** (no limit, 5 to 100 %); the club Station page applies them at once (the limit is kept by the server). Other members only see the status. If the transmission is too weak, raise the level and choose a higher limit (e.g. 25 %), or « sans limite » and watch the TRX's ALC. Administrators: when the output is active, the line is reduced to « Émission FT » (details on hover), followed by the **Niveau** (level) − / + and **ALC max** settings (since 0.43.4).
- **When the answer goes out**: in FT8, a transmission must start at the beginning of a period (at most 2.3 s late, otherwise it is no longer decoded; FT4: 0.8 s). Decodes arrive around 12.7 s: a click before the end of the correspondent's period (or in the first 2 seconds of the next one) sends the answer at once. Transmission always stops at the end of the period. A message at the bottom of the screen says when your answer goes out.
- **Period bar** (below the lists): green while receiving, red while transmitting; it fills up during the period.
- **Automatic stops**: `■ Arrêter` or `Space`; the same message sent "Sans réponse" times with no answer (see below); the same message for 6 minutes without an answer; control lost.
- **Calling a station still in a QSO** (since 0.42.50): you can call it (double-click, Tx1 or F1) even while it is finishing a QSO with another station — you are on your own tone, you do not disturb that QSO. While it answers the other one, the calling goes on (notice "… termine un QSO avec … : on continue de l'appeler") and these calls do not count in "Sans réponse"; as soon as it answers you, the sequence follows. (Before, transmission stopped as soon as it answered someone else.)
- In **SPLIT**, the message goes out on the other VFO, like the PTT.

**Hunting (DXpedition…)**: in the FT bar, the **DX** field takes one or more calls or prefixes separated by spaces (e.g. `3Y0K VP8 FT8W`); after **Enter**, the band activity only shows their messages, for both VFOs (gold mark on the left, message in yellow; yellow frame around the field). Clear the field (QSO done): no call chosen any more, all traffic comes back at once. The RX frequency columns are never filtered (your QSO).

**GUET (automatic call, like WSJT-X Improved "Wait and Call")** (0.43.68): right of the DX field, type one or more **full callsigns** (e.g. `ON4XYZ 3Y0K`, no prefix), then the `OFF` → `ON` button (orange, with control, in FT8, FT4 or FT2). As soon as one of these stations is decoded **free**, i.e. with a **CQ**, **73**, **RR73** or **RRR** message (end of its QSO), it is **called automatically** in the next period, like a double-click on its message (Tx1, on your TX frequency). With no answer after **3 calls**, transmission stops and the watch waits for its next appearance. If it answers, the automatic sequence completes the QSO (report, RR73, log according to "Paramètres Logbook"), without calling CQ or answering others afterwards.

- No call while a QSO or transmission is already in progress (warning message: ■ Arrêter to let it call), nor if the station is **already worked** on this band in this mode.
- **■ Arrêter**, the **Esc** key or **releasing control** switch the watch off. The calls stay in the field (kept in your browser); the button always starts on OFF.
- All transmit rules still apply (bands, power, watchdog, TX time).

**The QSO window** (below the Tx1 to Tx7 messages). It is **hidden by default**, leaving all the room to the traffic windows. The yellow `DÉTAILS QSO` button (right of ARRÊTER, on the macro line) shows it; click again to hide it. It also appears by itself as soon as you click a call (decode lists or BAND MAP) or a station is taken by the sequence (answer to your CQ), and hides **2 seconds after the QSO is saved**: automatic log or `ENREGISTRER LE QSO`, according to **Paramètres Logbook**. In the **TRX DIGI page opened from the dashboard**, it is the **logbook form** (like "Log QSO"): callsign, UTC date and time (QSO start), frequency, mode, RST sent / received (the FT reports), TX call, QO-100, name, QTH, locator (⇩ QRZ), power, remark, the correspondent's IOTA / WWFF / POTA / BOTA / LLOTA / SOTA references — filled by itself with the chosen correspondent (double-click) and the sequence's reports. Buttons: `Enregistrer le QSO`, then `Modifier le QSO` (reopens the last QSO saved from here to correct it) and `Supprimer le QSO` (removes it from the logbook; online logs are not changed) — these two buttons are also in the TRX SSB page form. Elsewhere (front panel pages, modes brought back into the dashboard): short card of the current correspondent — **callsign** and **locator** (editable by hand, like WSJT-X's "DX Call / DX Grid"), country, distance and azimuth, **report sent** and **received**, start time (when the correspondent was chosen) and transmit step ("Tx3 à la prochaine période", "● Tx3 en émission"). `LOG QSO` opens the logbook form at any time (interrupted QSO, manual logging); `EFFACER` clears the correspondent. **TX call of the form** (0.43.99): the list offers the station calls **and yours** (e.g. ON6DP, OP0P) and follows the page's TX call in use; before, the form only had ON5VL and OR0L and stayed on ON5VL.

**The form's TX call** is always the one you transmit under (TX CALL box of the FT bar, e.g. OR0L): the form adds it to its list if missing and saves it with the QSO. (Before 0.42.24 the FT page form could show ON5VL while you were transmitting as OR0L.)

**QSO saved** (since 0.42.51): as soon as the QSO is in the logbook ("Enregistrer dans le carnet" button at the end of the QSO, ENREGISTRER LE QSO, or automatic logging), the FT page announces it in green at the bottom of the window: "✓ QSO sauvegardé dans le logbook : IU7QBB · 40m · FT8 · TX call OR0L" — since 0.42.59, also when the automatic sequence has already moved on to the next station (before, the notice was then missing), and only once the server has really written the QSO. Useful when the digital modes page is in front of the dashboard and hides the logbook.

**🌍 DXCC** (button in the "Fréquence RX" header): **DXCC countries worked and confirmed in FT8 / FT4 / FT2, per band**, under the TX call in use (Swisslog style, limited to the FT modes). One row per country (DXCC prefix, name; WAE entities such as Sicily or Shetland count for their DXCC country), one column per band from 160 to 6 m: green **C** = confirmed (LoTW or paper QSL; eQSL does not count for DXCC), yellow **W** = worked, not yet confirmed; the column of the rig's band is blue. **On top**, on a red or orange background: countries **heard in the last 4 periods** and never worked in FT (**NEW**) or not yet on this band (**NEW BANDE**) — hover the row to see the calls heard. List **FT8+FT4+FT2 / FT8 / FT4 / FT2**: the modes counted. Top right: number of countries worked and confirmed. The table updates by itself after each QSO and when the band or TX call changes. **Single-receiver rigs** (IC-7300, FTDX10, FTDX5000…): 3rd column right of Fréquence RX, shown by default (the button hides or shows it; remembered in this browser). **Dual receive** (FTDX101, FTX-1 in DUAL RX): the VFO-B columns take the room, so the table opens **over the VFO-B column** with the button and closes with ✕; it counts the band of the transmit VFO. Full statistics (all modes, all bands) remain in the large logbook window. **TX call** list of the table: by default the one you transmit under; pick another call of the logbook (ON5VL, OR0L, OP0P, yours…) to see its countries (remembered in this browser). **Width**: drag the handle on the table's left edge (double-click: original width; since 0.44.12 it is a clearly visible **white bar** in the middle of the left edge, and the extra width goes to the **Pays** column, which then shows full names); `⤢` button (0.44.13, right of the table header): the table **enlarged in the middle of the screen** (full country names, wider band columns, more rows); `⤡ Réduire`, **Esc** or a click beside it puts it back; **SAT** column (0.44.12) after 6 m: countries worked / confirmed **via satellite** (QO-100…, QSOs logged with the QO-100 box), in blue when the TRX is on a QO-100 IF; each **column** (Pfx, Pays, bands) is widened or narrowed by dragging the right edge of its title (double-click: original widths). By default (since 0.42.49) the band columns are narrow (just room for a W or a C) and all 11 bands fit in the table.

**🎨 Alertes** ("Activité de bande" header): lines are **coloured by what is already done** under the TX call (station logbook), like JTDX — no JTAlert needed. The **whole line** takes the colour, for all messages, like JTDX ("Colorer" setting: or only CQ lines in full and just the call for other messages); messages addressed to you stay red. In order (the first that applies wins): new DXCC country (magenta), new country on this band (purple), country worked but not yet confirmed (gold; LoTW or paper QSL, since 0.42.48, ticked by default), country not yet confirmed on this band (olive, not ticked by default), new CQ zone (orange), new CQ zone on this band (brown), new locator (blue), new locator on this band (grey-blue), new call (green), call not yet worked on this band (dark green); already worked on this band in this mode: bright green, struck through or not (two boxes in the settings). The button opens the settings: colours on or off, each alert ticked or not, and what counts as "already done": worked in **FT8 / FT4 / FT2** (default), in **any mode**, or in **this mode only**. The locator is only known when it is in the message (CQ, answer to a CQ); the CQ zone comes from the prefix (cty.dat, including per-prefix zones, e.g. W6 = zone 3). Hover a line: the alert in words. Settings remembered in this browser.

**Received signal** right of "Activité de bande" (and of VFO-B in dual receive): the rig's S-meter in S units, in **dBm** (S9 = −73 dBm convention, 6 dB per S unit) and in **dB relative to S9** (e.g. "S7 · −85 dBm · −12 dB"), updated continuously; "TX" while transmitting. Indicative value: it depends on the rig's S-meter calibration, preamp and attenuator.

**HOUND: working a DXpedition in FOX or SuperFox mode**

Big FT8 DXpeditions run **FOX** mode: the DXpedition (the FOX) works several stations at once, and the callers (the **HOUNDS**) follow strict rules that the Remote Station applies by itself, as WSJT-X does.

- **Activité** (top bar, FT8): **HOUND · FOX** for classic FOX (several FT8 signals below 1000 Hz), **HOUND · SuperFox** for SuperFox (one wide signal of about 1.5 kHz around 750 Hz, addressing up to 9 stations at once). The DXpedition's announcement says which one and its frequency (often not the usual FT8 frequency). The **Enregistrer le QSO** (save QSO) window has the same light-yellow background as the logbook QSO form, titled with the **TX call** followed by « ENREGISTRER LE QSO » (since 0.43.12).
- **Calling**: double-click the FOX's CQ → **Tx1** ("FOX ON5VL JO20") goes out in the **2nd period** (the FOX transmits in the 1st). Only **Tx1**, **Tx3** and **Tx5** (73, by hand: not needed, the FOX's RR73 already ends the QSO) can be used; no CQ. The period is locked to the 2nd ("15/30").
- **Classic FOX**: call **above 1000 Hz** (if your TX marker is lower, a random frequency between 1000 and 2900 Hz is used). When the FOX gives you a report, **Tx3** ("FOX ON5VL R-10") goes out by itself **on the frequency where the FOX called you**, then 300 Hz away if it must be repeated. Its messages can address two stations: "K1ABC RR73; ON5VL <KH7Z> -12".
- **SuperFox**: the RX marker moves by itself to the low edge of the SuperFox signal (750 Hz, then wherever the signal is decoded); the decoder searches 450 to 1050 Hz, then around its last position. The 1st period is decoded by WSJT-X's SuperFox decoder: each part of the message is shown on its own line marked **SF** (CQ, reports, RR73), and the DXpedition's password marked **OTP** ("$VERIFY$ …": it proves the signal really comes from the DXpedition; it can be checked on 9dx.cc). The whole QSO stays on your calling frequency (you may call anywhere, below 1000 Hz too).
- **End of QSO**: the FOX's **RR73** ends the QSO (no 73 is sent); the "QSO terminé" form opens (or the QSO is logged by itself, according to "Log"). With no RR73 within 11 periods after its report, transmitting stops: call it again with Tx1.
- Go back to **Normale** after the DXpedition, otherwise other stations cannot be worked normally (CQ, 73…).

> [!TIP]
> **The decoder**
> - It is the **WSJT-X 3** engine, with the multi-pass decoder of **JTDX**. In FT8, three passes per period: an early one around 12 s (so you can answer right away), a normal one at the end of the signal, then a deep one that adds the weakest stations a few seconds later. **During a QSO** (0.43.83), an extra **QSO pass** from 13.5 s of audio: only ± 200 Hz around your correspondent's frequency and yours, in a separate decoder, in a few tenths of a second: their answer (report, R-report, RR73) is known **before** your next transmission, even on a busy band. WSJT-X's "a8" decoding (expected messages from the correspondent), which added 1.5 s to the normal pass during a QSO, now runs only in the deep pass; that one is paused during the fast passes. Before: the normal pass came 2 to 3 s after the end of the period, too late to change the message (the report went out again instead of RR73). In dual receive (DUAL RX), the SUB receiver (VFO-B) also gets its deep pass, right after the MAIN one (only one at a time, so as not to overload the server). **Faster normal pass** (0.43.87): it now runs in a separate decoder, starting from scratch: about **1 s** instead of 2 to 3 s on a busy band, and the end of the period is known sooner (the sequence can change its message in time). At the same time, on another server core, the former normal pass (early-pass signals subtracted) still looks for the few weak signals hidden under the strong ones and adds them as soon as it ends ("normale 2" in the Synchro tab). A buffer cannot speed up the display: an FT8 message can only be decoded once fully received (12.6 s); a buffer would add delay instead. **Sensitivity** (0.43.89, measured on signals of known S/N, in 2500 Hz): it is WSJT-X's. Fast passes ("Normal" depth): an unknown CQ is decoded down to −20 / −21 dB; deep pass ("Deep"): −21 / −22 dB, and the correspondent's answer (AP, a8) down to −23 / −24 dB. **Stronger QSO pass**: if the correspondent's answer is not found at once, the QSO pass runs again around their frequency at "Deep" depth with a8 decoding: their weak answer (−22 / −23 dB) then arrives **less than a second after the end of the period**, before your next transmission, instead of 3 s (normal pass) or 18 s (deep pass) later. Put the RX marker on the correspondent (that is where it searches). **0.43.90**: the normal pass starts at **13.5 s** of audio (like WSJT-X's 2nd pass, same messages) and, on the club server (6 cores), the band is decoded in 3 pieces at the same time: decodes show **before the end of the period**, before your transmission. QSO started: if the correspondent's answer is still being searched for, your transmission waits for it up to 1.3 s (then leaves with the right message). The transmit order is given earlier if the Station page needs time to start the signal (TX VFO selection, SPLIT). "2 à la fois": a 2nd correspondent calling during your transmission is taken the next period (the transmission is no longer cut and restarted late to add it).
> - **A priori help (AP)**: during a QSO, the decoder knows who the correspondent is and which message is expected; it can then find it down to 2 to 3 dB lower. These decodes carry the mark a1 … a7.
> - Sensitivity: FT8 about −22 dB (−24 dB with a priori help), FT4 about −17.5 dB. A database of ~100,000 callsigns (JTDX's) rejects very weak false decodes.

<a id="jt65"></a>
### 12.2 JT65 and MSK144

Same window as FT8, but with one-minute periods; the TRX goes to the JT65 frequency of its band. Decodes arrive around the 52nd second. Receive only.

**MSK144: meteor scatter, its own page** (0.44.46). **MSK144** tab, next to JT65, in the dashboard and on the MODES row of the front panel: the page opens on this mode (with control, the TRX goes to DATA-U / USB-D). The signal only gets through during **pings**, the few tenths of a second when a meteor trail reflects the wave: decodes therefore arrive at any time in the period, and nothing is wrong if nothing happens for several minutes (“waiting for pings”).

- **Same layout as FT8**: waterfall, Band activity, RX frequency, **Tx1 to Tx7** messages, automatic sequence (double-click on a CQ, answer the 1st caller, give up after N tries, logbook form at the end of the QSO), F1 to F7 and Esc keys. The **T** column (instead of DT) gives the **time of the ping** within the period.
- **Calling frequencies** (list above the waterfall): 6 m **50.380** and 50.280 MHz, 4 m **70.230**, 2 m **144.360**, 70 cm **432.360** (Region 1, as in WSJT-X). Choosing one sends the TRX there (with control, while receiving). Bands the TRX in use does not cover are **greyed out** (“outside the TRX coverage”: 2 m and 70 cm on the FTDX101, FTDX10 or IC-7300). If the TRX does not follow, the page says so (“The TRX did not go to…”) and the list goes back to its real band (0.44.47).
- Switching to the MSK144 page **stops the automatic transmission** of another mode you started (an FT8 QSO in progress, for example), as WSJT-X does on a mode change (0.44.47).
- **T/R period**: `AUTO` = **15 s** on 6 m and 4 m, **30 s** on 2 m and 70 cm; or forced to 15 s / 30 s. It is **shared by the whole station** (decoder and transmission), set by whoever has control; the period in use is shown next to it. The other station must use the same.
- **Fixed audio frequencies**: transmission from 1000 to 2000 Hz (centred on **1500 Hz**, 2000 baud), reception 1500 Hz ± 50 Hz, as in WSJT-X; the waterfall shows the transmitted band (red) and the receive window (green). Clicks on the waterfall change nothing on this page.
- **Transmission**: the message starts at the beginning of your period and is **repeated continuously** until 0.4 s before its end (the other station receives it whenever a meteor passes). A message clicked during the period starts at once (up to 6 s late), cut at the end of the period. No double message (“RR73; …”), “2 at once”, HOUND or QO-100 on this page.
- Stations heard: sent to **PSK Reporter** (mode MSK144); QSOs logged as **MSK144** (ADIF MODE=MSK144); DXCC table on 6 m, 4 m, 2 m and 70 cm.

<a id="rtty"></a>
### 12.3 RTTY

**Contest serial numbers kept by the server** (since version 0.41.1, RTTY, CW and SSB pages): one series per contest and TX call for the whole station; two operators (two browsers) never get the same number. Each position keeps its number « in hand » until the QSO is logged; an abandoned QSO leaves no gap (the number goes to the next station). Changing the number by hand (± or N° field) is refused if it is already given or in hand elsewhere (orange message). **Back to 1** (new contest edition) applies to all positions: administrator or the operator in control. The numbers of one edition are those of the last 4 days: the same contest next year starts again at 1.

**High-sensitivity decoder** (since version 0.40.6), based on the ideas of 2Tone: each decoder follows the signal by itself up to **±40 Hz** (AFC: a click slightly off is enough), tries **several bit sampling instants** and two Mark / Space decision methods for each character (one of them resists selective fading), and keeps the cleanest frame. The squelch stays open a little lower for 2.5 s after a sure character, so the letters of a fading signal are not lost. Measured on the test bench (white noise, SNR in 2.5 kHz): at −5 dB, 1 % errors instead of 7 %; at −7 dB, 10 % instead of 29 %; 20 Hz off at −5 dB, 4 % instead of 45 %; and fewer random letters on noise.

**TRX RTTY page** (separate window, opened by the RTTY tab of the dashboard): header like the SSB and FT8 pages — TX CALL, TRX frequency and mode, 👥 connected members, control button and `👁 SUIVRE L’OPÉRATEUR` — then, at the top, **both dashboard VFO screens** copied (S-meter, filter, dial, AF spectrum, badges; click and wheel as on the dashboard) with `SPLIT`, `A ⇄ B`, `A → B`, `DUAL RX` and `🎧 STÉRÉO`; on that line, left, the VFO A **RTTY frequency** (the TRX goes there, in DATA-U), `↺`, **Bande** (3 or 4 kHz) and **Zoom**; right, the same for **VFO B** (Bande and Zoom shared by both waterfalls); the waterfalls and decoders below.

RTTY is radio "teletype": you type text that scrolls on the other station's screen. Widely used in contests. The tab has **two independent decoders**: **A** (VFO-A, left) and **B** (VFO-B, right), each with its own received text and settings. The FTX-1, FTDX10 and IC-7300 send a single audio stream to the PC (the FTDX101 in single receive; in dual receive it sends both receivers in stereo: one waterfall per decoder, A = MAIN, B = SUB), so there is **one waterfall**, full width, carrying the markers of both decoders. You can follow two stations on the same band at once (contest, a DX and its pile-up). A transceiver that sends its two receivers separately (FTDX101D / MP) will get one waterfall per decoder, side by side.

Above the waterfall, the help line (« clic gauche : décodeur A… ») is shown for **3 seconds** when you open the tab, then disappears to leave more room for the receive windows; it stays as a tooltip on the waterfall. The status line only appears when something is wrong (no audio, TRX not in DATA-U…).

| Control | What it does |
|---|---|
| Frequency list + `↺` | RTTY frequencies per band; the transceiver goes there in DATA-U. |
| **Bande** 3 kHz / 4 kHz (band) | Audio width shown. The transceiver only sends the audio after its filter: for 4 kHz also open its filter (BW 4.0K), otherwise the right edge stays black. It cannot go wider with these transceivers (their screen's scope does not go through USB). |
| **Zoom** ×1 to ×8, or **mouse wheel** on the waterfall | As in MixW: the waterfall shows a narrower, more detailed range (×4: 750 Hz in the 3 kHz band). **Wheel towards you**: narrower, around the mouse; **wheel away**: wider, up to the whole band (×1). The list does the same, centred on the decoder marked TX; the window follows that decoder when it gets near an edge. |
| `SPLIT` | Receive on VFO A, transmit on VFO B (same command as SPLIT on the Step row). Lit in red: « SPLIT · TX sur B ». |
| Waterfall scale | In **kHz**, real frequency (VFO dial + audio); the small white triangle marks the middle of the audio band. In **DATA-U** (the mode to use for RTTY) low frequencies are on the left; in LSB the scale is reversed and so is the RTTY transmission: switch to DATA-U. |
| Markers on the waterfall | Decoder **A**: yellow (Mark) and blue (Space). Decoder **B**: mauve (Mark) and green (Space). Dark colours and thick frames: visible even on a very bright screen. The letter **A** or **B** is written large, on a badge of its colour, above the markers. |
| Left button / right button | **Left click** on a signal: tune decoder **A** on it; **right click**: decoder **B**. **Holding the button down** and dragging, both bars of the decoder (Mark and Space) follow the mouse **continuously**: left for A, right for B; decoding follows while moving. Release: the decoder stays there. |
| `Shift` + drag / `Shift` + wheel on the waterfall | `Shift` + **dragging** the waterfall left or right (or dragging with the middle button, wheel pressed) tunes the VFO (you "grab" the band, signals follow the mouse); `Shift` + **wheel**: VFO ± 10 Hz per notch. Both decoders stay on their signals. You need control. |
| Frequency (e.g. 7 074,9 kHz) | Next to VFO-A / VFO-B: frequency of the signal followed by this decoder (dial of the VFO being received + Mark / Space centre, − in LSB), handy for the log or a spot. In single receive (always the case with both VFOs on HF on the FTX-1), both decoders read the same receiver: their frequencies are computed from the VFO being received, shown in brackets, e.g. « 7 079,1 kHz (VFO A) ». |
| **Shift** (170, 200, 425, 850 Hz) / **Speed** (45,45 … 100 Bd) | Amateur radio: 170 Hz and 45.45 baud. |
| `Inversé` (reversed) | Swaps Mark and Space when the received text makes no sense (signal "upside down"). |
| Centre … Hz | Audio frequency the decoder is tuned to. |
| `TX` / click in the window | Chooses the decoder whose settings are used for transmitting (audio frequency, shift, speed): **one click anywhere in the VFO-A or VFO-B window** is enough, or the `TX` button in its header. The button becomes `▶ TX ici` (TX here, red), the header turns pink and a red frame surrounds the decoder; the other window shows `RX ici` (RX here) in green, with a green frame (receive only). A click on `RX ici` swaps the roles. The zoom centres on it. **A click on `▶ TX ici` transmits the text** typed in the window's input line (like `F11 TX`); while transmitting it becomes `■ Arrêter` (stop). Macros `F1`…`F12` also go out on this window. |
| `Effacer` (clear) | Top right of the window: clears the text (received and sent) of this VFO. The window has a scroll bar and always follows the latest decoding (the oldest history is removed as it goes); if you scroll back to read (wheel or scroll bar), it resumes following 10 s later. |
| Vertical bar between the two texts | Drag it: width of the two decoders (double-click: half and half). |

1. **Layout**: at the top, both VFOs as on the dashboard (frequency, mode, S-meter, SPLIT, DUAL RX, STÉRÉO), then two columns: on the left **VFO-A** (its waterfall, then its traffic window), then the QSO line, the macros and the contest; on the right **VFO-B** (its waterfall and window), then **LOG RTTY**. **Only one VFO in use** (neither SPLIT nor DUAL RX): no VFO-B column, LOG RTTY takes the whole right column — except with the the decoder list `SINGLE / DUAL / QUAD` list (right of the DUAL RX button of the top VFOs; on a single-receiver rig such as the IC-7300: on the waterfall settings line, after « Vitesse »; purple in DUAL or QUAD): in **DUAL**: two pairs of bars on the same waterfall, as in FLDIGI: **A1** (left click, yellow and blue bars) and **A2** (right click, or right button held to drag its purple and green bars), two signals decoded at once; the **VFO-A · A2** window shows in the right column, above the log (its `✕ MASQUER` (hide) button, or SINGLE in the list, hides it: the log takes the whole column again). in **QUAD**: **4 decoders** on the same waterfall, named **in the order of their windows, left to right** (since 0.42.65) — **A1** (left click), **A2** (right click, orange / cyan bars, window right of A1), **A3** (`Ctrl` + left click, right column) and **A4** (`Ctrl` + right click, pink / light green bars, window right of A3) — since 0.42.70; or choose the decoder in **BARRES A1 A2 A3 A4**, then left click (handy on a tablet; for that placement only: then left click is A1 again). Each traffic window is then split in two, side by side: **A1 | A2** on the left, **A3 | A4** on the right (the input line stays below, full width); A3 and A4 use the same shift and speed as A1; no Silencieux (squelch) setting on the RTTY page (fixed 9 dB threshold, a good compromise between weak signals and random characters on noise); each of the 4 has its `RX ici / ▶ TX ici` (A3 and A4: in their title): a click chooses that decoder for transmit (its window gets a red frame; a click in A3's / A4's window does the same), then F11 TX, a macro, or a 2nd click on ▶ TX ici; the column's input line holds the text; (same VFO; you can transmit on A2's frequency as on A1, handy in contests); VFO-B's windows come back as soon as SPLIT or DUAL RX is on.
2. **TRX mode**: when opening the RTTY page (and when coming back to it), if you have control, the TRX switches by itself to « data » mode: **DATA-U** (Yaesu), **USB-D** (Icom), **USB+PKT / PKT-U** (Kenwood), otherwise USB — on the listened VFO, and also on VFO-B with SPLIT or DUAL RX; the mode is sent again if the TRX recalls the band's stored mode.
3. **Receive**: left click on a signal for decoder A, right click for decoder B (button held: the bars follow the mouse continuously, to place them exactly on the traces). The two markers should sit on the two traces of the signal.
4. **One window per VFO**: received and transmitted text follow each other in it, in different colours — red = transmitted text (grey while waiting, red letter by letter as it goes out), **green** = the other station's lines (its call, or yours / the station's: someone calling you), white = other traffic. `Effacer` (top right) clears the window. At the bottom, the **input line** for the text to send.
5. **Choose the transmit VFO**: a click in its window, typing in its input line, or `RX ici` → `▶ TX ici`; red frame = transmit VFO, green frame = receive only. Your reply goes out on the frequency of the station followed by this decoder (and on VFO B if SPLIT is on).
6. **The other station**: **a click on its callsign** in a traffic window puts it in **CALL** (QSO line, above the macros); macros use it (<CALL>) and its lines turn green.
7. **QSO line** (in a contest or not): **CALL**, sent **RST**, **Envoyé** (sent exchange, serial… — contest), received **RST**, **Reçu** (received exchange — contest) or **Nom** and **QTH** (outside contests); `LOG ↵` (or Enter in a box of the line): the QSO goes straight into the general logbook (start time = when the call was chosen, signal frequency, contest and exchanges; name, QTH and locator completed from QRZ.com when possible), the line clears and the serial number moves on; `EFFACER`: clear the line; ☐ Spot cluster: the QSO is also spotted on the DX cluster under your operator callsign. The full form (locator, remark…) stays on the Log macro (<LOG>).
8. **Transmit**: text typed in the input line, then the `F11 TX` macro (or `Ctrl`+`Enter`); `F12 RX`, `Esc` or the red `■ Arrêter` button right of the macros (since 0.42.68) stops transmitting at once — handy after a wrong macro. The text goes out with the settings of the transmit VFO's decoder, then the transceiver returns to receive. 600 characters at most; transmit audio frequency between 300 and 2800 Hz.
9. **Macros** `F1` to `F12` (keyboard keys or click), on two aligned rows (F1–F6, then F7–F12), white text: transmit at once; **Shift+click** adds the macro to the text without transmitting (section 13). **Without a contest**: the usual macros (F11 TX, F12 RX) and just the contest list; **contest chosen**: only the contest macros (by default F10 TX, F11 RX, F12 Log), with `RÈGLEMENT ↗` (rules) to their right (official contest rules, otherwise a web search).
10. **Contest**: the list (« — pas de contest — » first, then alphabetical); exchange, CQ / ITU zones, serial number (−1, +1, ↺ 001) only appear in a contest; **Prénom** (first name — yours, <MYNAME> tag) only for a contest whose exchange needs it (NAQP, NA Sprint, TARA…).
11. **LOG RTTY** (right column, under VFO-B and as wide; shrinking VFO-B's windows makes the log taller; narrow screen: below the macros): the RTTY QSOs of the general logbook, newest at the top, updated by itself on every logged QSO (here or in another page); the last 300 are shown, all stay in the Logbooks tab. Same style as the SSB page logs, white frame. Columns: date, UTC, call, band, MHz, reports, name / QTH / locator (outside contests) or TX # / RX # (contest), **DXCC** (prefix), TX call, OP, **Contest** (empty outside contests). Without a contest: RTTY QSOs outside contests; contest chosen: only that contest's QSOs. A click on the **LOG RTTY ⤢** title enlarges it in the middle of the page (click again or Esc: back).
12. **Contest points**: **Pts** column of LOG RTTY and total (without multipliers) in its title, for contests whose rules are supported — **CQ WW RTTY** (same country 1, same continent 2, other continent 3), **CQ WPX RTTY** (1 / 2 / 3, doubled on 40 and 80 m), **ARRL RTTY Roundup** (1 per QSO); dupe (same call, same band): 0. For other contests, no Pts column (rules: RÈGLEMENT button).
13. **Export** (`EXPORTER ▾`, right of the log title, as in the logbook): **Mes QSO RTTY (.adi)** = your QSOs under the current TX call (outside contests, or those of the chosen contest); **ADIF (.adi)…** = with filters: TX call, operator (your QSOs; an administrator can choose all operators or one operator), RTTY QSOs outside contests / all / of one contest, from / to dates; **Cabrillo (.log)…** = an RTTY contest log for the organisers (TX call, operator, dates, category, power, assistance — check the rules). A member only exports their own QSOs.
14. **Column width** (LOG RTTY, SSB page logs): drag the right edge of a column title to widen or narrow it (text too long cut with « … »); double-click that edge: original widths. Kept in this browser.
15. **Heights**: each VFO has its **handle under its waterfall** (waterfall height), its **handle under its spectrum** (green curve under the waterfall, same Gain / Zero / Flat settings) and its **handle under its traffic window** (70 px minimum); all are **independent** (VFO-A's do not move VFO-B); double-click: original size. The VFO area takes the height of the taller column.
16. **Waterfalls** (dual receive): `RX ici` / `▶ TX ici` is right of « Vitesse » (speed) on each VFO's waterfall settings line. No X1 / X2 / X4 or ⌖ Centrer buttons on the RTTY page.

1. **Take control**, **RTTY** tab, TRX in **DATA-U** (`↺` button of the frequency list).
2. **Find a station**: click a green callsign on the **band map**. The TRX tunes to it, the transmit decoder decodes it and its callsign goes into Correspondant. Or: left click on a trace in the waterfall (decoder A), right click (decoder B).
3. **Choose the transmit window**: one click in the VFO-A or VFO-B window (« ▶ TX ici »). A click on a received callsign puts it in CALL.
4. **Reply**: `F2` key (or the reply macro), then the report macro. For custom text: type it in the input line of the VFO's window, then `F11 TX` (or `Ctrl`+`Enter`). `Esc` stops the current transmission.
5. **Log the QSO**: `LOG ↵` on the QSO line (or Enter), or a macro containing `<LOG>` (full form). In contest, **Sent exchange** is filled in by itself: the exchange sent to this station by a macro, otherwise the one to give (fixed report, zone… or this QSO's serial number). When the QSO is logged, the **serial number moves to the next one** (once per station, not again if the TU macro already did it). **Spot cluster** box on the QSO line (and in the form): the logged QSO is also spotted on the DX cluster, under your operator call.
6. **Call yourself** (CQ): choose the transmit window, then `F1`. With two decoders you can call CQ on A while watching another station on B.
7. **Station outside the waterfall and not spotted**: click the band map at that frequency (the TRX goes there), or wheel / drag on the **frequency scale** above the waterfall (also Shift + drag, `Shift` + wheel in the waterfall).

On the right of the FT8 · FT4 · FT2, RTTY, WSPR, JT65, JTTY and CW tabs (not SSTV: a single frequency), a **vertical column** shows the band as a ruler (on a large screen it goes up to the top, next to the VFO A and B displays, both narrowed by the same width): low frequencies **at the top**, high at the bottom (by default 7030–7120 kHz on 40 m, 14080–14150 kHz on 20 m, 3570–3600 kHz on 80 m…). **Spots** from the club's DX cluster (OP0P, including stations found by the Reverse Beacon Network) appear at their frequency. You see the whole RTTY part of the band at a glance, while the waterfall only shows 3 or 4 kHz.

| Item | What it shows or does |
|---|---|
| Green / red dot, **20 m** | Link to the cluster (green = connected), band of the VFO being heard. |
| `Filtres ▾` (filters, yellow) / `Tous` (all) | Under the band number (large). **Filtres** opens the list of the tab's modes (RTTY: RTTY, PSK, OLIVIA; FT8 · FT4 · FT2: FT8, FT4, FT2; JT65: JT65, JT9, Q65…) and « Spots sans mode indiqué » (spots with no mode): tick those to show. Kept per tab; `Par défaut` (default) goes back to the tab's mode + spots with no mode. **Tous** (green when on): all spots in the range, whatever their mode. |
| Two kHz boxes | Range shown, kept for each band, separately for RTTY, CW and the other digital modes. Type your limits (e.g. 7030 and 7120). Defaults on 40 m: RTTY 7030–7120, CW 7000–7040, FT8 and others 7038–7080 kHz. |
| Callsign in green | Station calling (CQ, RBN skimmer spot). |
| Struck-out callsign | Already worked in RTTY on this band (under the chosen TX call). |
| Faded callsign | Old spot (kept 30 minutes). On hover: comment, who spotted it, how many minutes ago. |
| Blue area | The part of the band visible in the waterfall right now. |
| Yellow / mauve line | RTTY: decoder A / B; « TX » next to the transmit one, « RX » next to the other. FT8, JT65, JTTY: green line = receive frequency, red = transmit. CW: yellow line = VFO frequency. « ▲ VFO » or « ▼ VFO »: the VFO is outside the range. |
| **Click on a spot** | The transceiver tunes to the station: if it is already in the waterfall, only the transmit decoder moves onto it; otherwise the VFO moves to put it in the middle of the waterfall, with the decoder on it. The callsign goes into Correspondant. Then just press the reply macro (`F2`…). You must have control. |
| Click elsewhere on the map | Same on that frequency, without a callsign (to scan the band). |
| Click in the other tabs | **CW**: the VFO goes to the station (it comes out at the TRX pitch, where the CW decoder is set). **FT8 · FT4 · FT2, JT65, JTTY, WSPR**: the receive frequency moves onto the signal; if it is outside the audio band, the VFO moves to put it at 1500 Hz. |
| Handle on the left edge | Drag left or right: width of the band map (kept in this browser); double-click: original width. |
| **Wheel** / drag / double-click | Wheel: zoom around the mouse; drag up or down: move the range; double-click: the band's original range. **Width**: drag the handle on the map's edge (with dual receive, the inner edge of each map; each map has its own width, 120 to 520 px; double-click: original width). FT8 · FT4 · FT2 tab: the map also shows the **stations decoded here** (small green dot before the call; CQ in green, already worked struck out), at their real frequency (VFO frequency + audio frequency), dropped after 4 min without a new message; clicking one = double-clicking its message (correspondent). They are not sent to the DX cluster by themselves (they already go automatically to PSK Reporter under the station's call); **right-click** one: spot it on the DX cluster under your **TX call**, after confirmation ("FT8 −12 dB 1500 Hz"; one spot every 20 s, 30 per hour at most). The bottom of the map shows "N décodés · N en tout". The original range is the chosen mode's calling frequency ± 20 kHz (e.g. 20 m: FT8 14,054 to 14,094 kHz, FT4 14,060 to 14,100 kHz); switching between FT8, FT4 and FT2 re-centres the map on the new mode's frequency (each mode keeps its own range); with dual receive, each map follows its own VFO's band. **Whole frequencies** (0.44.0): the ruler widens to show the whole frequency (432540, 1296540…) instead of the last 5 digits. **Range that follows the VFO**: when the TRX changes frequency and leaves the displayed range (QSY, QO-100 converter IF…), or is already outside it on opening, the range re-centres on it, same width; moving it with the mouse does not bring it back. |

Cluster settings (administrator, `config.json`, then restart the service): `clusterHost` (op0p.be by default; empty = no cluster), `clusterPort` (8000), `clusterCall` (login callsign with an SSID; empty = digiCall followed by -7, i.e. ON5VL-7) and `clusterCmds` (commands sent after logging in: `set/skimmer` for RBN spots).

<a id="wspr"></a>
### 12.4 WSPR

**List height** (0.43.47, 0.43.48): with the « Qui m'a entendu ? » box closed, the **Stations WSPR entendues** list goes down to the bottom of the window; open, the list shrinks so both boxes are visible, and its height is set with the small grip just below it (drag up or down; double-click: original height), kept in this browser. `Fermer` in the « Qui m'a entendu ? » box closes it (like another click on the top button).

WSPR is used to study propagation: low-power beacons transmit their callsign, locator and power every 2 minutes. Choose the band in the list; about ten seconds after each even minute, the list grows: time, dB, DT, frequency, drift, callsign, locator, power and distance from the station. Receive only.

- WSPR beacons only use **200 Hz** of the audio band, from **1400 to 1600 Hz** (reminder at the top of the tab): the frequency in the list (e.g. 14.0956 MHz) is the VFO frequency in USB / DATA-U.
- The `↺` button brings VFO A back to the chosen WSPR frequency; `Effacer` (clear) empties the list; the number of stations heard shows in the title.
- The clock shows the server UTC time: each 2-minute period starts on even minutes.
- **TRX WSPR page (separate window)**: at the top, the dashboard's **two VFO displays**, as on the RTTY page, with the line `SPLIT`, `A ⇄ B`, `A → B`, `DUAL RX` and `🎧 STÉRÉO`. On that line, on the left the **WSPR frequency of VFO A** and its `↺`, on the right that of **VFO B** and its `↺`: VFO B goes there at once, in DATA-U (USB-D…). Each list follows its VFO's band when the band is changed on the TRX.
- **Two bands at once** (TRX with two receivers, FTDX101D / MP): put VFO A on one WSPR band (e.g. 20 m) and VFO B on another (e.g. 40 m), then `DUAL RX ON`. A second waterfall (VFO-B · SUB) and a second list **VFO-B · Stations WSPR entendues** (stations heard) appear on the right, with their own Effacer (clear) button, plus the VFO B band map. On a single-receiver TRX, only the VFO A band is decoded.
- `📡 Qui m'a entendu ?` (who heard me?, top right of the tab): after transmitting a WSPR beacon, the stations worldwide that decoded you and reported it to **WSPRnet**. Callsign (the beacon's, e.g. ON6DP), period (1 h, 6 h, 24 h, 7 days), band, then `Actualiser` (refresh; or automatically every 2 minutes). At the top: how many stations heard you, the farthest one and the number of spots per band; below, **one line per station** (last spot, bands, best report in dB, locator, distance, number of spots) or **all spots** (with the received frequency). Click a column title to sort (time, distance, dB…). « Ce que cet indicatif a entendu » shows the reverse, for a station that uploads its decodes to WSPRnet. Data from **wspr.live** (public copy of WSPRnet), requested by the server: 1 to 3 minutes delay after the end of the period; only stations that upload their decodes to WSPRnet appear. Map: wsprnet.org link at the bottom of the frame.

<a id="jtty"></a>
### 12.5 JTTY

**Both VFOs** (0.43.42): in the digital modes window, this tab shows the dashboard's two VFO screens at the top (VFO A / MAIN and VFO B / SUB), with SPLIT, A ⇄ B and A → B, like the RTTY and WSPR tabs.

- WSJT-X 3.3 mode for keyboard-to-keyboard and contests: no periods, each message appears **frame by frame** (1.9 s); `▌` = message still being received.
- As in FT8: left click = receive, right click = transmit, double-click = correspondent. Two lists: Activité JTTY (JTTY activity) and Fréquence RX (RX frequency).
- Macros `F1` to `F8`: a click transmits at once, **Shift+click** adds them to the message.
- `Émettre` (or `Enter`): the message goes out at once on the TX frequency, then back to receive. 80 characters per message (longer: two messages in a row); TRX in **DATA-U**.

<a id="cw"></a>
### 12.6 CW

**Both VFOs** (0.43.36): the CW page always shows both VFOs, like the FT modes page (the dashboard's VFO A and VFO B screens mirrored), whether SPLIT is on or not. To work split: `PRENDRE LA MAIN`, then `SPLIT` (receive on VFO A, transmit on VFO B) and set VFO B (wheel on its digits, `A → B` then offset…). `A ⇄ B` swaps the two VFOs; another click on SPLIT goes back to simplex on VFO A.

| Command | What it does |
|---|---|
| Frequency list + `↺` | CW frequencies per band; the TRX switches to CW. |
| **Filtre** (filter) 50 … 400 Hz | Decoder filter width: 100 Hz by default, 50 Hz with QRM, 200 to 400 Hz for searching. **With control and the TRX in CW**, the choice also sets the **TRX BW** to the nearest width (for everybody, like the Filtres panel; NARROW is turned off if it was on; IC-7300: FIL3 up to 250 Hz, FIL2 above): the audio you hear narrows too. The TRX centres its filter on its own CW tone (pitch): the station must be tuned to that tone (click on the band map, or VFO), otherwise it disappears from the waterfall with a narrow filter. Without control, only the decoder changes. |
| **Silencieux** (squelch) | Signal level (dB) below which nothing is displayed: higher = fewer random letters on noise, but very weak signals disappear. 5 by default; 3 or 4 for a very weak signal. The decoder keeps tracking the signal even with the squelch closed. |
| **Vitesse** (speed, Émission box, right of its title) | **Transmit** speed of the TRX keyer, 5 to 60 wpm (48 on the IC-7300); a higher value is brought back to the TRX maximum. No effect on reception: the received speed is measured by itself. |
| LED and level bar | Follow the keying: the LED flashes in time with the Morse when the decoder is properly locked. |
| Tonalité / Vitesse (tone / speed) | Audio frequency being tracked and measured speed (words per minute). |

- **Click a signal** in the waterfall: the decoder locks onto the nearest signal and learns its speed. Right click: exact tuning where you click. **Left button held** while dragging: the yellow decoder marker follows the mouse **continuously** (decoding follows during the move) and stays exactly where you release, like the RTTY bars.
- Double-click a received callsign = correspondent; `Log QSO` opens the logbook form.
- **The decoder** (since 0.23.1) works like the ear: it retunes by itself to the exact tone of the signal (up to ± 60 Hz from the marker with the 100 Hz filter), filters as narrowly as the speed allows (about 1 / dot), and runs three decoders in parallel (fast, medium, slow), keeping the one whose dots and dashes have the most consistent lengths. It copies much weaker signals than before; it needs a few letters to find the speed of a new station.
- **CW transmission**, by the **TRX keyer** (no audio is sent: the TRX makes the Morse itself, as with its memories):
   - **Vitesse** (speed, 5 to 60 wpm, 48 on the IC-7300): keyer speed, sent to the TRX with each transmission.
   - **Macros** `F1` to `F12` (key or click): **red edge = immediate transmission** (CQ, Appel, Report, R TU, 73, QRZ?, AGN?), as in RTTY; **Shift+click** adds it to the text without transmitting. `<CALL>` without a correspondent: nothing is sent.
   - **Text**: typed in the box (upper case), then `Émettre` (transmit) or `Ctrl`+`Enter`; the box empties when transmission starts. Characters sent: letters, digits, `/ ? . , = + -` and spaces; `<AR>` becomes + and `<BT>` becomes =; anything else is ignored. 300 characters at most, and no longer than the maximum transmit time.
   - While transmitting, a big flashing red `■ ARRÊTER (Échap)` (stop) button appears in the Émission title, above the macros (macro sent by mistake…); the `Émettre` button also becomes `■ Arrêter` and the bottom line shows « ● En émission CW (callsign, speed, duration) ». A click or `Esc` stops at once.
   - Conditions: control, transmit permission, an allowed band and power, the TRX in **CW** (CW-L / CW-U, CW / CW-R on the IC-7300) and **no SPLIT** (the keyer transmits on the receive VFO).
   - **FTX-1: DTR keying** (recommended): if the « Port de manipulation CW (DTR) » is chosen on the Station page (section 18), the page keys the TRX itself through that port; otherwise it uses the keyer memory, described below.
   - What the Station page does: keyer speed, **break-in** on (the TRX transmits by itself during the Morse and returns to receive), text written to a keyer memory and played, in 50-character pieces (30 on the IC-7300). **Note**: memory 5 of the FTX-1 (menu CW MEMORY 5, set to TEXT by the dashboard) and memory 1 of the FTDX10 / FTDX101 are replaced by the transmitted text. Each step (memory written, playback accepted, transmission) shows under the bands; one click is enough: transmission is recognised from the TRX TX state or from the output power (Po); if nothing is seen after 1.6 s, the page repeats the playback once (break-in turned on again) and then lets it play. The actual delay shows under the bands ("on air 1.2 s after the request"). A macro clicked during a message replaces it at once (no need to wait for the end). The transmitted text appears in the CW receive area as in RTTY: **red** for letters already sent, **grey** for those still to go (struck through if transmission is stopped early). **Preparation in advance**: the macro under the mouse, the text being typed and, when idle, the first macro (F1, CQ) are already written to the TRX memory (without transmitting); the click then only starts playback, so transmission starts as fast as the TRX allows. TRX menu PC KEYING on **OFF**: on DTR or RTS the FTX-1 refuses to play its memories (KY05 refused). On the FTX-1 the memory method is slow (the TRX does not play a memory just written, and does not always report transmission): **DTR keying** (Station page) is recommended, transmission then starts in under half a second. Fast switching: speed, break-in and text already in memory are not sent again for the next message, so a repeated macro goes out at once (everything is sent again after a stop, an error or 20 minutes). A setting already in place that the FTX-1 refuses ("?") is only written to the log. On stop, playback is interrupted (FTX-1: KY00, break-in left as it is; FTDX10 / FTDX101: break-in turned off).
   - Safety: the same as any transmission (bands, power, SWR), stop if control is lost, if the link or the station drops, and maximum duration.
- **CW key from home** (paddles or straight key, since 0.37.174): the `Clé → TRX` line under the Transmit frame. The keyer runs in **your browser** with a local sidetone, so you hear your keying without delay; dots and dashes are sent time-stamped to the server and the Station page replays them at the same rhythm on the DTR line of the TRX's 2nd USB port. The TRX transmits **about 0.2 to 0.3 s later** (Internet): no QSK, the TRX's break-in returns to receive after each pause.
   - **TRX CW page** (blue `🎛 TRX CW` button at the end of the key line): a full page in the spirit of the W1VE Keyer Suite, attached to the dashboard (same connection, same control): large speed display and sliders (speed, weight, pitch, volume), key type and connection, large on-screen paddles, large `CLÉ → TRX` button, F1 to F12 macros (right click or ✎: edit), other station, text to send (Enter), `■ ARRÊTER`, CW reception, large **RX / TX** light, and at the bottom the link state (round trip in ms). The speed there applies to the key and to macros. While this page is open, the key of the dashboard CW tab is on standby (one key at a time). Refusals ("put the TRX in CW first"…) are shown there too.
   - **CW contest** (**CONTEST** line of the TRX CW page): list of CW contests (CQ WW, CQ WPX, ARRL DX, IARU HF, WAE, UBA DX, ON Contest, EU HF, OK/OM, RDXC, SP DX, HA DX, YO DX, LZ DX, King of Spain, Helvetia, PACC, WAG, All Asian, JIDX, CWops CWT, other) with the **exchange** of a Belgian station, editable (`<CNTR>` = serial number, `<CQZ>` CQ zone 14, `<ITUZ>` ITU zone 27; a first name required by the contest is typed directly in the exchange; "00" to fill in: age, licence year; UBA DX and ON Contest: section, LGE for the club); on the right, in green, what will be sent. **N°**: serial number, **automatic +1** with the **TU** macro (`<INCR>`), only once per station (sending TU again does not skip a number); `−1` / `+1` to correct. Choosing a contest shows 12 **contest macros** (yellow): CQ TEST, Exchange, TU, My call, His call, Answer, AGN?, NR?, ?, QRZ?, R, Log (QSO form with the sent exchange and the contest); `F1`…`F12` then go to the contest macros, the usual macros stay available by click. Same serial number as the RTTY contest.
   - **Contest log** (N1MM style, under the CONTEST line): entry line **Call · RST · Sent · RST · Received**, `LOG ↵` and `EFFACER` (wipe, `Alt`+`W`). `Space` jumps from the call to the received exchange. **Enter** does it all (N1MM ESM): in `RUN` (you call CQ): empty line → CQ (F1), call typed → call + exchange (F2), received exchange typed → QSO logged + TU (F3); in `S&P` (you answer): call typed → your call (F4), received exchange typed → TU + exchange (F6) and QSO logged. **Sent** is filled in by itself, as in the TRX SSB page: the contest's fixed report or exchange (e.g. the zone in CQ WW) or **this QSO's serial number**, which moves to the next one as soon as the QSO is logged (editable by hand; EFFACER resets it). As soon as the call is typed: **DUPE** blinking on a red background when it is already in the contest log on this band (hover: QSO time, other bands); nothing shown = valid QSO. **Indicatifs probables** (likely calls, under the contest macros), as in the TRX SSB page: typing 2 characters or more lists the calls of the contest log, then of the Super Check Partial list, that contain them (green: not yet worked, struck through: dupe on the band; click = into the call box); empty box: the stations spotted in CW on the TRX band (DX cluster, Reverse Beacon Network), click = call and TRX on its frequency with control. **Spot cluster**: each logged QSO is also spotted on the DX cluster under your operator call (see the TRX SSB page). QSOs go **into the general logbook** (contest id, sent and received exchanges, under the TX call); on the right: list of the contest QSOs, counts per band, dupes, rate (10 min and 1 h). **Depuis** (since): start date taken into account (last 3 days by default); `ADIF`: .adi file of the contest QSOs; `CABRILLO`: the contest file (its QSOs only) to send to the organiser. The serial number moves on at each logged QSO.
   - During a CW transmission (macro, remote key or key plugged into the TRX), the frequency stays **red** until the end of the message, even when the TRX break-in returns to receive between letters (1.5 s more after the last element).
   - `Clé → TRX OFF` (when the page loads): **practice**, local sidetone only, nothing is transmitted. `ON` with control: your key keys the TRX. The yellow light follows your key; the **TX** badge lights when the club TRX transmits your keying.
   - `Réglages` (settings): **key** (iambic B paddles, iambic A, or straight key), **speed** (5 to 50 wpm, the page keyer's own speed, independent of the macro speed), **weight** (50 % = normal), **swap dot / dash**, **sidetone** pitch, volume and audio output (e.g. headphones, separate from the TRX audio).
   - **Connecting** your key to your PC:
      - **USB adapter (left / right Ctrl)**: paddle → USB adapters that appear as a keyboard (VBand / Vail type): left Ctrl = dot, right Ctrl = dash.
      - **Keyboard keys**: two keys of your choice (click the box, then press the key).
      - **MIDI adapter**: click the Dot box then touch the dot paddle, same for the dash (MIDI notes or controllers).
      - **USB-serial cable (DSR / CTS)**: the classic contest-software wiring: dot contact on **DSR**, dash on **CTS**, common on **DTR** (set high by the page). `Choisir le port…`; Chrome or Edge. Detailed wiring below.
      - **On-screen paddles**: the `•` and `—` buttons (mouse or touch screen), always available.
   - **Connecting dual paddles (or a straight key) to your PC**. A key is only a switch: neither the sound card nor a USB socket can read it as is, a small USB interface is needed. **Nothing goes to the sound card**, and there is nothing to install (no server at the club, no software at home): the path is key → USB interface → your PC (TRX CW page) → Internet → server → club Station page → FTX-1.
      - **USB → RS-232 adapter with a male DB9 plug** (CH340, PL2303 or FTDI chip; the common clear-blue model is fine). In Device Manager (Ports COM & LPT) it must show **without an exclamation mark** (Prolific "PL2303HXA phased out" / code 10: counterfeit chip refused by the recent driver → another cable or an old driver). On a **female DB9 screw-terminal plug** ("DB9 breakout"), screw the key's **3 wires**:
         - Key **common** (often called "GND") → **pin 4** (DTR: voltage switched on by the page)
         - **Dot** → **pin 6** (DSR: input read as "dot")
         - **Dash** → **pin 8** (CTS: input read as "dash")
      - **Identifying the wires**: 3.5 mm stereo jack: **tip = dot**, **ring = dash**, **sleeve = common**; bare wires: multimeter on "continuity", one probe on the common, press a paddle and find the wire that beeps. If in doubt, connect at random and tick **Swap dot / dash** if needed (no risk).
      - **Test without the key** (CLÉ → TRX **OFF**): CW station → **USB-serial cable (DSR / CTS)** → `Choisir le port…` → the CH340 → "port open"; a paper clip between pins **4 and 6** gives dots, between **4 and 8** dashes (local sidetone + Key light).
      - **Not suitable** for dual paddles: 4-wire USB "TTL" cables (red +5 V, black GND, green TX, white RX), USB → 3.5 mm "console" jack cables (tip RX, ring TX), and the 6-wire FTDI TTL cable (one CTS input only: straight key only, key between CTS and GND). "USB CW cables with jack" sold to let software key a TRX do the opposite (output to the TRX).
      - **Other options**: a ready-made paddle → USB adapter of the **VBand** or **Vail** type (seen as a keyboard: "USB adapter (left / right Ctrl)"); or an **Arduino Pro Micro** (ATmega32U4) with a jack: ground → GND, dot → A2, dash → A3 (same setting).
   - **CW spot clicked** in a band map (front-panel BAND MAP, where the mode is written next to the spot, or the digital-modes band map): the TRX tunes to it **in CW**, the **CW** tab is shown and the call goes into the **QSO** box (other station), also in the **CW station** page (in a contest: in the log's **Indicatif** box, dupe checked, ready for Enter), which comes to the front if it is open. `<CALL>` macros use it at once.
   - **Macros and key**: during a macro (F1…), **touching the key stops the macro** and your key takes over the TRX. So you can call CQ with F1 and answer with the key.
   - What you key is shown in the **CW receive** window, in transmit colour like macros (text rebuilt from your dots and dashes, without going through audio decoding).
   - `Esc` stops the transmission; keying resumes at the next press after a short pause.
   - Keyboard keys are only taken while the CW tab is shown. Keep the window **visible** while operating (Chrome slows hidden tabs). Turn the TRX audio down while keying so your own delayed signal does not disturb you.
   - Conditions and safety: the same as macros (control, allowed band and power, TRX in CW without SPLIT, maximum duration without a pause); the Station page releases the key if your data stops arriving (0.3 s), cuts a key held down more than 5 s, and ends the burst after a pause. The **CW keying port (DTR)** must be open on the Station page (section 18); otherwise the refusal is shown.

<a id="sstv"></a>
### 12.7 SSTV

**Analog or Digital** (0.43.62): two buttons at the top of each window.

- **Transmit**: `Analogique` (blue) or `Numérique` (purple) picks the family; the list next to it shows only its modes. The last mode chosen in each family is kept in your browser.
- **Reception**: both decoders **always listen at the same time** (an arriving analog image or DRM file is shown in any case). The buttons choose what is displayed: `Analogique` = SSTV sync button and analog images in the gallery; `Numérique` = DRM sync line and DRM files in the gallery. Both lit by default; at least one stays lit. Choice kept in your browser.

**Analog SSTV**: the image is scanned line by line, each pixel becomes a frequency between 1500 Hz (black) and 2300 Hz (white), with a 1200 Hz pulse at the start of each line. It stays readable with noise or fading (the picture just gets "snowier") but is never perfect. The **VIS code** at the start (about 1 s) announces the mode: the receiver starts by itself.

| Mode | Duration | Resolution | Colour | When to use it |
|---|---|---|---|---|
| **Martin M1** | 1 min 56 s | 320 × 256 | RGB (green, blue, red) | The most common mode **in Europe**: the default for an SSTV QSO on 14,230 / 3,735 kHz. |
| **Martin M2** | 1 min | 320 × 256 | RGB | Twice as fast as M1, slightly less horizontal detail: quick reply, busy band. |
| **Scottie S1** | 1 min 51 s | 320 × 256 | RGB | The Martin M1 equivalent most used **in the USA**: to answer an American station. |
| **Scottie S2** | 1 min 13 s | 320 × 256 | RGB | Fast version of S1. |
| **Scottie DX** | 4 min 31 s | 320 × 256 | RGB | Very slow, so more signal per pixel: better picture on a **weak (DX) signal**, but exposed to QRM for four and a half minutes. |
| **Robot 36** | 38 s | 320 × 240 | luminance + colour every other line | The fastest: less accurate colours, ideal for a quick exchange, an **FM repeater / ISS** (the ISS mostly sends PD 120). |
| **Robot 72** | 1 min 14 s | 320 × 240 | luminance + full colour | Like Robot 36, with clean colours. |
| **PD 50** / **PD 90** | 51 s / 1 min 32 s | 320 × 256 | luminance + colour (two lines per scan) | PD modes give excellent quality for their duration; PD 90 is a very good compromise. |
| **PD 120** | 2 min 8 s | 640 × 496 | same | High resolution, widely used (also by the **ISS**). |
| **PD 160** | 2 min 43 s | 512 × 400 | same | Medium resolution, slower scan: more robust than PD 120. |
| **PD 180** / **PD 240** | 3 min 9 s / 4 min 10 s | 640 × 496 | same | Same resolution as PD 120, slower: more robust on a medium signal. |
| **PD 290** | 4 min 50 s | 800 × 616 | same | Highest resolution: for a very good signal and a fine picture. |

**Digital SSTV (DRM)**: the image is sent as a **file** (JPEG), in HamDRM (EasyPal, QSSTV): a 2.5 kHz band filled with carriers (OFDM). As long as the signal is good enough, the image arrives **exactly as it was sent**, without snow; below the threshold nothing arrives (or segments are missing). No VIS code: the receiver locks onto the signal by itself (Temps, Fréquence, Trame, FAC lamps) and reads the sender's settings (FAC). The duration depends mostly on the **file size**: about 15 s of start and end, plus the file time. Examples for a 320 × 240 image at quality 70 (about 6 kB):

| Mode | Duration (6 kB) | Meaning |
|---|---|---|
| **B · 16-QAM** (recommended) | ≈ 32 s | The usual EasyPal setting on 20 m and 80 m: good speed / robustness balance. |
| **B · 4-QAM** | ≈ 54 s | Same mode B, half the information per carrier: works with a weaker signal. |
| **E · 4-QAM** | ≈ 1 min 17 s | The most robust: for **DX**, echoes and deep fading. The slowest. |
| **E · 16-QAM** | ≈ 40 s | Mode E (difficult propagation) with a medium rate. |
| **B · 64-QAM** | ≈ 26 s | Fast, but needs a **good signal** (S9, little fading). |
| **A · 16-QAM** / **A · 64-QAM** | ≈ 27 s / 25 s | The fastest: **strong, stable** signal (ground wave, local contact, near NVIS). They fail on a long-distance path. |

- **The letter A, B or E** is the DRM "robustness mode": A = little protection against echoes (direct signal), **B** = ordinary ionospheric propagation, **E** = strongest protection against echoes and Doppler (fewer carriers, longer symbols).
- **4, 16 or 64-QAM**: number of states per carrier. 4-QAM carries 2 bits, 16-QAM 4 bits, 64-QAM 6 bits: more bits = faster, but a higher signal-to-noise ratio is needed (roughly 6 dB, 12 dB and 20 dB or more). The **constellation** in the DRM line shows the points: 4, 16 or 64 tight clusters = good signal; a fuzzy cloud = too much noise for that QAM.
- **Long interleaving** (always here): data are spread over 2 s, which resists fading better than short interleaving.
- **Reed-Solomon** (RS1 to RS4): adds redundancy; the image is rebuilt even when part of the segments is missing (RS1: 11 %, RS2: 24 %, RS3: 36 %, RS4: 49 %), at the cost of a longer transmission (+14 % to +99 %). Useful on a path that drops out now and then.
- **Size and quality**: 320 × 240 at quality 60 to 70 is enough for a QSO; 640 × 480 or 800 × 600 multiply the duration by 3 to 6.

**Viewing an image large** (0.43.54): click the received image or the image to send: it is shown in the centre of the screen, 800 pixels wide (smaller if the window is smaller); click or Esc to close. The dark bands left and right of the image to send are normal: the image has the format of the chosen mode (Martin M1: 320 × 256) and keeps its proportions in a wider box.

**Digital SSTV (DRM)** (0.43.61, compatible with EasyPal and QSSTV): **reception** is automatic, alongside analog SSTV — the **DRM** line at the top of the reception shows the DRM sync (`Temps`, `Fréquence`, `Trame`, `FAC` lamps green when locked), mode (A, B, E), QAM, interleaving, SNR, TRX frequency offset, sender callsign and constellation; `↻` restarts the sync (after a frequency change). File progress (segment n / total) shows in the reception bar; the received image (JPEG, PNG or GIF) goes to the gallery, Reed-Solomon files (.rs1 to .rs4) too as soon as the correction can rebuild them. A JPEG 2000 file is not displayed: PNG / JPG downloads it as is. **Transmit**: `Numérique` button, then a **DRM** mode in the list: B · 16-QAM (recommended), B · 4-QAM (robust), E · 4-QAM (hard DX), E · 16-QAM, B · 64-QAM, A · 16-QAM or A · 64-QAM (strong signal); then the image size (320 × 240 to 800 × 600), JPEG quality and Reed-Solomon (none, RS1 to RS4). File size and estimated duration show at the top right; 150 kB at most. DRM calling frequencies: 14,233 kHz USB (day), 3,733 kHz LSB (night). As in analog SSTV: VFO in DATA-U, reduced power (continuous transmission), control needed. « Écouter » and « WAV »: analog SSTV only.

**SSTV sync** (0.43.60): `SYNCHRO SSTV ▾` button on the band line. In SSTV, sync is on the signal (VIS code at the start, 1200 Hz pulses at the start of every line), not on the clock as in FT8. The menu offers: **Start without VIS** (choose the mode then ▶ Start: reception begins at once, when the VIS code was missed or covered by QRM); **Automatic slant correction** (ticked: the image is straightened from the sync pulses when the sender's sound-card clock differs); for the **last received image**, **Slant** (ppm) and **Shift** (ms, image cut left or right), applied at once and saved; `↺ Automatique` returns to the measured slant. The decoder is shared by all members: you need control (or be an administrator).

**Vertical texts** (0.43.59): below the three text lines, two fields **⇡ left text** and **⇣ right text** write vertically along the left (read bottom to top) and right (read top to bottom) edges of the image, same size, colour and tags; also kept in the ready images.

**Saving a received image** (0.43.53): `PNG` (lossless) or `JPG` (smaller) buttons at the top of the SSTV reception window.

**10 images ready to send** (0.43.50; 10 since 0.43.56): below the background thumbnails, the **Prêtes à émettre** row has 10 slots. Click a free slot (+): the current image (background and three text lines, size, colour) is stored in it. Click a ready image: it comes back into the editor, ready to go with `Émettre`; its edits (text, background) stay stored in it. Click again: release it. The small `📁` button at the top right of each slot picks an image on your PC directly for that slot (0.43.55; its texts are kept). Right-click: empty the slot. Tags (<CALL>, <RST>…) are replaced when sending. Kept in this browser.

**Both VFOs** (0.43.42): in the digital modes window, this tab shows the dashboard's two VFO screens at the top (VFO A / MAIN and VFO B / SUB), with SPLIT, A ⇄ B and A → B, like the RTTY and WSPR tabs.

- **Receiving**: pictures arrive by themselves (VIS code) and are drawn line by line. Martin, Scottie, Robot and PD modes. The **gallery** keeps the last 12 (click = show); `PNG` saves the picture shown to your PC.
- **Preparing a picture**: `Images du PC…` (pictures from your PC) (or drag and drop a picture), CQ card, test pattern or received picture; it is cropped to the format of the chosen mode. The vertical line between **Réception SSTV** and **Émission** can be dragged to set their width (double click: half and half). **Recommended size: 800 × 600 pixels** (landscape 4:3, JPG or PNG, under 5 MB): no cropping in Robot 36 / 72, 1 to 3 % cut left and right in the other modes; keep the essentials in the centre and leave room at the top and bottom for the texts. Your pictures come from **your** PC (anywhere, over the internet) and stay in **your browser** (10 at most, the oldest is removed); when transmitting, only the transmitted picture goes through the server, just to build the signal, without being saved there. Three text lines (top, centre, bottom) with the tags `<CALL>`, `<MYCALL>`, `<RST>`…; text size and colour. `<MYCALL>` takes the TX call as soon as you connect and whenever it changes (0.44.56: before, the picture kept the default callsign until the text was edited). Right click a thumbnail: remove it.
- `▶ Écouter` (play) plays the signal on your PC (without transmitting); `WAV` saves it as a file.
- **Transmitting**: with control, TX VFO in **DATA-U**, `Émettre` (transmit) sends the picture shown (in the format of the chosen mode) to the server, which builds the signal and hands it to the Station page; the TRX transmits about one second later. During transmission, the part of the picture not yet sent is **darkened**, the red line follows the current line, and the note under the picture gives the line and the time left. `■ Arrêter` or `Esc` stops. Same safety checks as RTTY (bands, power, SWR, link). Duration: from 37 s (Robot 36) to almost 5 min (PD 290); the limit of the other modes does not apply, but the server refuses a mode longer than its `maxSstvSeconds` setting (300 s by default). The TRX transmits **continuously** for the whole picture: reduce power (25 to 50 % advised).

<a id="synchro"></a>
### 12.8 Synchro

A monitoring tab: it shows whether the clocks and the link are in step. There is nothing for you to set.

| Box | Meaning |
|---|---|
| Heure du serveur (UTC) (server time) | The reference for all decoding. |
| Serveur : NTP (server NTP) | The server's synchronisation to world time (chrony or systemd-timesyncd on the VPS): offset in milliseconds and time server. This clock is the one that matters for decoding and the transmit instant; "NON SYNCHRONISÉ" (not synchronised) or more than 50 ms: to be fixed on the VPS (see the administrator guide). |
| PC du club (club PC) | Offset of the club PC's Windows clock from the server, measured by the Station page. It is **corrected automatically** for FT8 / FT4 / FT2 transmission. `⟳ Mettre à l'heure` (set the time, station managers): the sound-card assistant (**version 6** advised, 0.43.80) measures the offset against a public NTP server and **steps straight to the right time**, like NetTime (versions 4 and 5 let the Windows Time service catch up slowly: hours for 1 or 2 seconds); it also does it at start-up and **every 15 minutes**, from 20 ms of offset. NetTime is then no longer needed on the club PC: uninstall it. When the Windows clock jumps (assistant, NetTime, Windows), the Station page corrects the transmit instant **at once** (before: up to 2 minutes of transmissions shifted by the jump). |
| Votre PC (your PC) | Current offset between your PC clock and the server, in milliseconds. Does not matter for the dashboard. Not to be confused with the "Offset" column of NetTime or Meinberg (the error **before** their last correction). |
| Liaison station → serveur (station → server link) | Arrival delay of the audio from the club, measured and corrected automatically. |
| DT médian (median DT) | Average DT of the latest FT8 / FT4 decodes: close to 0.0 s = everything is in step. |
| Décodages (decodes) | Arrival time of each decoder pass after the start of the period. If the normal pass arrives more than 2 s after the end of the period, the server is overloaded and some answers go out one period later. Since 0.42.55, the **deep** pass (weakest stations, added a few seconds into the next period, like JTDX) only starts once the normal pass is finished: it no longer slows it down. Before transmitting, the server waits for the normal pass only if the correspondent's answer was not already decoded by the early pass, and 1 s at most (not at all if decodes arrive later anyway); an answer decoded during the transmission still replaces it within the first 2 seconds, like WSJT-X. |
| Fluidité (smoothness) | (since 0.42.54) Over the last 2 minutes: the longest **server stall** (a computation that kept it busy) and the longest **gap in the station audio** (club audio arriving in bursts), with how long ago, and the logbook size. "fluide": nothing above 1.5 s. "à-coups" (jerky): decodes arrive late (the three passes together, well after the end of the period) — server stall: tell an administrator; audio gap: internet link or busy club PC. `⟳ Mettre à l'heure` also resets the decoder (audio clock and link delay start again from zero). |
| Décodages en retard (late decodes) | (since 0.43.69) The server itself records, even with the window closed, every FT8 / FT4 period whose normal pass arrives **more than 2 s after the end of the period** (the answer can no longer leave in time: e.g. R-report sent again instead of 73). For the last 10: UTC time, delay, decoder time, server stall and station audio gap (previous 20 s), server load, other decoders running (SSTV + DRM, FreeDV, other modes) and the **most likely cause**: club audio in bursts (club internet link), server stall, slow decoder (busy server) or pass started late. After a missed QSO, a screenshot of this box is enough to find the cause. Kept in the server's `logs/ft-late.jsonl`. |

<a id="qo100"></a>
### 12.9 QO-100

QO-100 is a geostationary satellite reached on 2.4 GHz with an up-converter. The FT8 · FT4, RTTY and CW lists offer « **QO-100 · FI 2 m / 70 cm** » (IF 2 m / 70 cm): the frequency to set on the TRX **before the converter**, to uplink on 2400.040 MHz (FT8 / FT4), 2400.025 MHz (CW) or 2400.090 MHz (RTTY). Example: FT8 on **432.540 MHz** with the club's 70 cm converter. Only the IFs the connected TRX can reach are offered (FTX-1).

**Logbook: QSOs logged via the satellite** (0.43.98): the **QO-100** box of the digital modes page (right of FT8 · FT4 · FT2) ticks itself when the TRX reaches a converter IF (2 m 144.500–145.000, 70 cm 432.500–433.000, 23 cm 1296.500–1297.000 MHz) and unticks when it leaves it. Ticked, every QSO logged from this page (FT8 / FT4 / FT2, RTTY, CW…) is logged with the **2400.xxx MHz uplink** (13 cm band), the **10489.xxx MHz downlink** (3 cm) and **SAT / QO-100** (propagation mode and satellite name, required by LoTW); the "QSO terminé" form shows it (e.g. 432.5415 → uplink 2400.0415 MHz). Terrestrial traffic on these frequencies: untick it. **Stations already worked** (0.44.8): with the box ticked, the band used is **13 cm**, the one in the logbook. A station already worked via QO-100 is thus **green and struck through** in the FT lists and on the band map, and the « new band » alerts know it. Before, the page looked up the IF band (70 cm, 2 m) and did not find it. The logbook (QO-100 box of the form) does the same for a QSO entered by hand.

**🛰 SKIMMER: OK1CDJ's QO-100 skimmer** (0.44.45): right of the **QO-100** box of the FT8 · FT4 · FT2 page (same display condition: a rig that covers a converter IF), the `🛰 SKIMMER` button shows OK1CDJ's site [qo100.ok1cdj.com](https://qo100.ok1cdj.com/): **FT8, FT4 and CW** stations heard on the transponder by the BATC WebSDR, map and live feed. **Click**: the site is shown as it is in a frame, **over the right part of the message lists** (Band activity stays visible); click again or `✕`: closed. **Width**: white handle on the left edge; **height**: white handle on the top edge, the frame can rise over the bottom of the waterfall (440 px by default; double-click a handle: original size; sizes and open / closed state remembered in this browser). `↗ Fenêtre` (window) or **Shift + click** on 🛰 SKIMMER: the skimmer in a **separate window** that keeps its position and size (**Ouvrir le site ↗** button for a browser tab). The frame is only loaded while the FT page is displayed. Nothing is copied or relayed by the server: it only checks (at most every 6 h) whether the site accepts being shown inside another page; if it refuses, 🛰 SKIMMER opens the separate window directly. If the frame stays blank ("Page vide ? ↗ Fenêtre"), use the separate window.

<a id="freedv"></a>
### 12.10 FreeDV (HF digital voice)

**FreeDV** is the amateur HF digital voice: speech is coded into data in a band of about 1.5 kHz, sent in **USB** on all bands. The station does it with **every TRX**: the server decodes the TRX audio and codes your voice (lib/bin/fdvd, with the FreeDV libraries). The page opens with the `FreeDV` button of the MODES line, right of SSTV (dashboard or front panel); it is the SSB page, without contests or voice memories, plus a **FREEDV** panel, below the VFOs (same order as the other pages: PTT, VFOs, then the mode panel). The TRX goes to USB by itself.

**More compact page** (0.44.16): **Émission** (RADE, 700D, 700E, 1600) and **Écoute** (decoded voice / TRX signal) are on the FREEDV title line, on the right; the constellation is a little smaller and the notes are below **Fréquences**. **Both VFOs** (A and B displays, like the CW and FT modes pages) are always shown, even without SPLIT or DUAL RX.

| Mode | Meaning |
|---|---|
| **RADE** (recommended) | The current FreeDV mode, the most used (14,236 kHz…): neural network (Radio Autoencoder) and FARGAN vocoder; natural voice, robust on weak signals, no constellation. |
| **700D** | The most used of the older modes: works below the noise (about −2 dB SNR), slightly "coded" voice. |
| **700E** | Like 700D, better suited to fast fading (DX, difficult propagation). |
| **1600** | The historical mode: best voice of the older modes, but needs a stronger signal. |

- **Reception**: the **four modes listen at the same time**; the one that locks is heard, nothing to choose. Lamps: yellow = locked, blue = heard. Next to them: **SNR**, **frequency offset** (corrected automatically) and the correspondent's **callsign** (sent in the FreeDV text channel; in RADE, at the end of each over). The **constellation** (700D, 700E, 1600) shows signal quality: 4 tight clusters = good signal.
- **Listening**: `Voix décodée` (the voice, silence while no FreeDV signal is locked) or `Signal du TRX` (the TRX audio as is). **ÉCOUTER LE TRX** must be on (SSB CONFIGURATION line). This choice only changes your own listening.
- **Transmit**: choose the mode (RADE by default), switch the **MICRO** on, then **PTT** (or the space bar) and speak. Your voice is coded by the server; your **TX call** goes in the text channel. On release, the end of the signal is still sent (≈ 0.2 to 0.5 s) before returning to receive.
- **Stations heard**: time, callsign, mode, SNR, frequency; a click puts the callsign in the QSO form.
- **Frequencies**: 3,625, 7,177, 14,236, 18,118, 21,313, 24,933 and 28,330 kHz (USB), one click with control.
- **Log**: the logbook form records mode **FREEDV** (ADIF: MODE DIGITALVOICE, SUBMODE FREEDV); LOG FREEDV lists FreeDV QSOs, EXPORTER makes an ADIF file.
- **TRX settings**: USB, filter of at least 2.7 kHz, **compressor (PROC) off**, level without ALC, reduced power (FreeDV transmits continuously during PTT, like FT8).

<a id="freedata"></a>
### 12.11 FreeDATA (OFDM modem messages)

**Exchange messages with FreeDATA stations** (0.44.48). **FreeDATA** tab (dashboard and the MODES row of the front panel): the digital modes page opens on this mode, the TRX goes to DATA-U / USB-D. The modem is FreeDATA’s (free software by DJ2LS and team): codec2 **OFDM data modes** (DATAC13 for signalling, DATAC14 for acknowledgements, DATAC4, OFDM 500, DATAC1 and OFDM 2438 for data), with the same protocol (version 0.18, ARQ protocol 1). Nothing to install at the club: decoding runs on the server, transmission goes through the Station page like RTTY.

- **My callsign**: the TX call and the FreeDATA **SSID** (0 to 15), e.g. ON5VL-0; the locator is the station’s.
- `CQ`: general call; FreeDATA stations that hear it answer **QRV**. `BEACON`: your callsign and locator; **Auto beacon** every 5 to 60 minutes, **Away** box for the “away from key” flag.
- **Heard stations**: time, callsign, locator, distance, SNR and frame (CQ, QRV, BEACON, PING…). A click on a station puts it in the **To** field and opens its conversation.
- **Messages**: callsign in **To**, text, `SEND` (or Ctrl + Enter). The message goes in **ARQ**: session opening, information, data in bursts with acknowledgement and retries; the speed (DATAC4 → OFDM 2438) follows the SNR measured by the receiving station, capped by **Max bandwidth**. The ARQ strip shows progress (bytes, mode, bit/s). States: QUEUED, TRANSMITTING, SENT ✓, FAILED (`↻ Resend`; it also goes again by itself when the station is heard again). Received messages are shown with their attachments (📎, download). **Conversation** list: one correspondent, or all.
- `PING`: the station answers **PING_ACK** with the SNR at which it hears you.
- **Auto replies**: ARQ acknowledgements (received messages), PING_ACK and QRV (**Answer CQ**) go out by themselves, **only if whoever has control has the FreeDATA page open**; otherwise the station listens (heard stations, activity) without transmitting. They do not hold control: with no action from the operator, control is released after the usual time. `■ Stop`: ends the current ARQ session.
- The reply must reach the other station within 3.5 to 4.5 s: a slow internet link to the club (audio very late) can make sessions fail; the **FREEDATA SIGNAL** light is on while a codec2 signal is being received.
- Messages are kept on the server (500 at most) and seen by all members who open the page.

<a id="messages"></a>
## 13. Correspondent, macros and tags

**The Correspondant line** (under the digital-mode tabs)

| Field | What it contains |
|---|---|
| **QSO** (correspondent) | The callsign of the station worked. It fills in by itself when you click a callsign in a tab; you can also type it. |
| **Nom** (name), **QTH**, **Locator** | First name, town and locator of the correspondent. They are looked up on **QRZ.com** as soon as a new correspondent is chosen (if a QRZ account has been set up by the administrators); only empty boxes are filled. |
| **RST TX** / **RST RX** | RST TX = report **sent** by the club station; RST RX = report **received** from the correspondent. In FT8 / FT4 / FT2, WSPR and JT65 they are dB (RST RX fills itself in during the sequence); in RTTY, CW, SSTV and JTTY, RST 599. |
| **TX call** | Callsign for digital transmissions and the logbook: one of the station's (**ON5VL** or **OR0L**, setting `clubCalls`) or yours. Chosen by the operator in control and remembered for next time. Messages Tx1 to Tx6, `<MYCALL>` macros and the logbook form follow it. A QSO logged under your callsign stays in the club logbook, but is not uploaded to the club's online accounts (get it with Exporter → Mes QSO). |
| `Log QSO` (tab row, right of Logbooks) | Opens the « Enregistrer le QSO » (log the QSO) form, already filled in with this information, the frequency and the mode. |

**Macros** (RTTY, JTTY, CW) are ready-made texts, on a row above the text box: **F1 to F12** in RTTY and CW, **F1 to F8** in JTTY.

- A macro starting with `<TX>` (red edge on the left; this is the case for all default macros) **is transmitted at once** when clicked or with its `F1`… key, then the TRX returns to receive.
- **Shift+click**: adds the macro to the text to send without transmitting, to build a message and then « Émettre ».
- A macro without `<TX>` is simply added to the text (in CW too: the original macros have `<TX>` and go out at once).
- **Right click** a macro (or `✎`): edit it — name, text, preview, back to the default text. Your macros are stored on the server, for you only.
- If a macro contains `<CALL>` while no correspondent is chosen, nothing is sent.

| Tag | Replaced by | Tag | Replaced by |
|---|---|---|---|
| `<MYCALL>` | transmitted callsign (TX call) | `<CALL>` | correspondent |
| `<NAME>` | their first name | `<QTH>` | their QTH |
| `<RST>` | report sent | `<LOC>` | their locator |
| `<MYLOC>` | station locator | `<MYQTH>` | station QTH |
| `<OPCALL>` | your callsign (operator) | `<CNTR>` | serial number (001…) |
| `<INCR>` | moves to the next serial number | `<ZT>` / `<ZD>` | UTC time / date |
| `<TX>` | at the start: transmit at once on click | `<RX>` | back to receive at the end (always done) |
| `<LOG>` | opens the « Enregistrer le QSO » form |  |  |
| `<LOGQSO>` | logs the QSO at once, without the form (RTTY / PSK; elsewhere like `<LOG>`) |  |  |

<a id="logs"></a>
## 14. Logbooks (station logbook)

**Logbooks** tab (cyan button, left of Log QSO and Synchro): the station logbook, shared by all members. It can upload QSOs to **LoTW**, **eQSL**, **Club Log** and **QRZ.com**, export them as **ADIF** or **Cabrillo**, and forward them over **UDP** to logging programs on the PC (Swisslog, HRD Logbook, Log4OM, Logger32, DXLab, DXBase, N1MM Logger+…).

**🌐 Network — shared log** (Synchronisation ▾ → 🌐 Réseau, administrators; since version 0.42.0), in the way of N1MM: several stations, each with its TRX and its own Remote Station server, share **one log** and **one series of contest serial numbers** (RTTY, CW and SSB pages). Every server keeps a complete copy of the log. Mode **Hors réseau** (standalone, default), **Poste** (linked to the master) or **Maître** (master); list of masters by priority (e.g. remote.op0p.be then secours.op0p.be) and the **network key**, the same everywhere. Stations connect to the master over HTTPS (port 443): nothing to open at home, even behind a CGNAT. If the master stops answering, the backup master takes over after 30 s, and hands back to the master when it returns (after sending it the QSOs made meanwhile). With no master reachable, a station carries on alone: its serial numbers are then **provisional** (orange message). The screen shows the state (master active or waiting, links, QSOs received and sent, backlog). On the server, the logbook is a **SQLite database**: each QSO is saved in a few milliseconds, even with hundreds of thousands of QSOs (hover the QSO count above the list to see it).

**Logbook columns** (0.44.44): the frequency column is called **Freq** (in MHz); **Ref.** and **Contest** are right of **QRZ**. An order chosen by dragging the titles stays yours; double-click a title: back to this order.

**Large logbook on another screen**: the dashboard opens on the logbook; **clicking LOGBOOKS again** (logbook already shown) opens it in **its own window**, to put on a second screen (it reopens at the same place and size). It shows **all columns** (TX call, OP, references, contest, LoTW, eQSL, Club Log, QRZ…) and up to **1000 QSOs** (300 in the dashboard); a click on a row opens the full QSO form (DÉTAILS QSO). This window has its own search, filters, TX CALL box and Synchronisation / Exporter menus, independent of the dashboard's; a QSO logged elsewhere shows up at once. It uses the dashboard's connection: if the dashboard is closed, reopen it and click LOGBOOKS twice.

**📥 Importer .ADI** (import an ADIF file, logbook `Import/Export ▾` menu, since 0.42.44): your full log exported as ADIF by Swisslog, Log4OM, WSJT-X… (150 MB max per file, i.e. several hundred thousand QSOs; 162,000 QSOs ≈ 35 to 60 MB, imported in about ten seconds). Once the file is chosen, the window counts the QSOs **per year** and per callsign (STATION_CALLSIGN): tick the years to import — all at once, or year by year (duplicates are skipped, so re-importing is safe). **TX call**: the one used for QSOs without one in the file; "l'imposer à tous les QSO" applies it to all. The statistics (📊) always count **all years** together. Imported QSOs are marked "already sent" to LoTW, eQSL, Club Log and QRZ: **nothing is sent again** to the online logs; the file's confirmations (LOTW_QSL_RCVD, QSL_RCVD) are kept and count in the statistics. Duplicate = same call, band and mode within 30 min (already in the logbook or in the file). Administrators: all callsigns (ON6DP, OP0P, ON5VL…); members: only their own callsign.

**🏆 DIPLÔMES ▾** (since 0.44.14; left of **Synchronisation ▾**, in the logbook bar of the dashboard **LOGBOOKS** tab **and** in the large logbook window **/log.html**, where it replaces the former 📊 STATISTIQUES button): the list of awards, grouped as in Swisslog — **Countries and continents**: DXCC, **DXCC Challenge** (band-entities 160 to 6 m, without 60 m: the summary gives the number of band-entities worked and confirmed), WAE, WAC; **Zones and prefixes**: WAZ (CQ zones), ITU zones, WPX; **Regions**: WAS (US states, from the QSO State field), **CANADAWARD** (13 VE provinces and territories, from the State / province field), **USA-CA** (US counties, from the County field); **"On the air" references**: IOTA, **WWFF**, **POTA**, **SOTA**, **BOTA**, **LLOTA**, **DME**, **DCI**, **DAI**, **ARLHS** (from the QSO form references; two parks in one QSO, "US-0001, US-0002", both count; reference name when the list is downloaded by the server); **Locators** (4-character squares). Clicking an award opens its **table** (the chosen award is ticked in the list; `↩ CARNET` or Esc goes back to the logbook), for the chosen **TX call**: a **member** only sees the station callsigns and their own ("Tous" = those), an administrator the whole logbook. In the dashboard the frame reaches the bottom of the screen; the bands × modes summary is below the table (scroll the frame). The table itself:

**Award table** (formerly 📊 STATISTIQUES), in the way of Swisslog: for the chosen **TX call** (or all), one row per **DXCC entity** (prefix – country), **all 340 entities**, even those never worked (**Pays** list: all, worked, not yet confirmed, never worked) and, under each **band** (always 160, 80, 60, 40, 30, 20, 17, 15, 12, 10, 6 m and **SAT** for QO-100, plus 2 m, 70 cm… if there are QSOs), one column per **mode**: SSB, CW, RTTY, FT8, FT4, FT2 (and « Autres », other modes, if any). Cell C = **confirmed** (LoTW or paper QSL), W = worked, - = not yet. Below, the **summary**: for each band, the number of entities worked / confirmed in each mode and in total, then the Total row (all bands). The **Mode** list limits the table to CW, phone, digital or one mode (one column per band); sort by prefix, country, continent or number of bands; country search. A **click on a cell** goes back to the logbook, filtered on that TX call, entity, band (and mode). WAE entities (Sicily, Shetland…) count for their DXCC entity (Italy, Scotland…). `↩ CARNET` (or Esc, or clicking 📊 STATISTIQUES DXCC again): back to the logbook.

The **large logbook** (separate window) opens with the same filters as the logbook it is opened from: **Filtre log** callsign and column filters.

**Top banner** of the large logbook window (like the TRX pages): the **TX call** then **LOGBOOK** (logbook: callsign of the **Filtre log**; **GLOBAL LOGBOOK** when the filter is on « Tous »), or **LOGBOOK STATISTIQUES** with the TX call chosen in the statistics ("TOUS" for all TX calls) and the award shown; the browser tab title follows. The statistics open on the TX call in use and update after each QSO.

**Diplôme** (award, first list of the statistics, since 0.42.31): the same table for other awards — **DXCC** (entities, default), **WAZ** (40 CQ zones), **ITU** (90 ITU zones), **WAE** (European countries including WAE entities: Sicily, Shetland, Corsica…), **WAC** (6 continents), **WAS** (50 US states, from the QSO's State field, filled automatically from QRZ.com for US stations), **WPX** (prefixes, CQ WPX rules: ON4ABC → ON4, EA8/ON4ABC → EA8, K1ABC/4 → K4), **IOTA** (the QSOs' IOTA references) and **Locators** (4-character squares). Zones come from the QSO (CQZ / ITUZ fields) or else from the call's prefix (cty.dat). Closed lists (DXCC, WAZ, ITU, WAE, WAC, WAS) also show never-worked rows in red; WPX, IOTA and locators: only what was worked. Under each band, always the same columns, in this order: **SSB** (all phone: SSB, AM, FM…), **CW**, **FT8**, **FT4**, **FT2**, **RTTY** and **DATA** (yellow) = **all digital modes** together (FT8, FT4, FT2, RTTY, JTTY, PSK, SSTV…); the summary below has the same columns, plus Total. A click on a cell opens the logbook filtered on that zone, prefix, island… Choice remembered in this browser.

<a id="l-fiche"></a>
### 14.1 Logging a QSO

The QSO form is **hidden by default**: the logbook takes all the room, the search (call, name, operator) stays visible. The yellow `DÉTAILS QSO` button, at the start of the search bar, shows it (new QSO); click again to hide it. A click on a QSO in the list opens it with that QSO; it hides **2 seconds after saving** (or at once with Annuler).

The form at the top of the tab:

| Field / button | What it does |
|---|---|
| **Indicatif** (callsign) | The correspondent's callsign. The UTC date and time fill in as soon as you type the first letter (start of the QSO). The name, QTH and locator are looked up on QRZ.com. |
| **Date UTC**, **Heure UTC** (UTC time) | Start of the QSO, in UTC (not Belgian time). |
| `⟳ Maintenant` (now) | Resets the date and time to the present moment. |
| **Fréquence MHz** (frequency), **Mode** | Follow the active VFO of the TRX by themselves. A value typed by hand is kept until the next QSO. |
| `⇩ TRX` | Takes the frequency and mode from the TRX (in DATA: the mode of the tab on screen, FT8, RTTY…), the power, and the Correspondant line (callsign, name, QTH, locator). |
| **RST env.** (sent) / **RST reçu** (received) | Report sent and received (59, 599 or dB depending on the mode). |
| **Nom**, **QTH**, **Locator**, **Puiss. W** (power), **Remarque** (comment) | QSO information; the comment is free text. |
| **TX call** | Callsign under which the QSO was made. It follows the one on the Correspondant line; with control, changing it here also changes the transmit callsign. |
| ☐ **QO-100** | QSO via the QO-100 satellite: with the converter IF (e.g. 432.525 MHz), the box ticks itself and the 2400.xxx MHz uplink frequency is logged. |
| **IOTA**, **WWFF**, **POTA**, **BOTA**, **LLOTA**, **SOTA** (in yellow, at the end of the 2nd row, right of Remarque) | The other station's references when it is activating (island, nature reserve, park, bunker, lake, summit…). Type the start of the reference (`ONFF-`, `BE-00`, `EU-`, `ON/ON-`…) or part of the **name** (« fagnes »): a list opens under the box, pick with the mouse or the arrows then `Enter`. Empty box and callsign already typed: the list first offers the references of its country. Several references (e.g. two POTA parks at once): separate them with a comma. The reference locator fills the QSO locator if empty. These boxes are cleared after each QSO. |
| **DME**, **DCI**, **DAI**, **ARLHS** (same line, since 0.42.91) | **IOTA to ARLHS always on one line** (0.44.10): the ten boxes stay together; when the form is narrow they get slightly narrower instead of pushing ARLHS (or others) to the next line. References for the **DME** (Spanish Municipalities Award, URE), **DCI** (Italian Castles Award, e.g. `DCI-TE-021`), **DAI** (Italian Abbeys Award) and **ARLHS** (lighthouses, e.g. `BEL 001`, stored as `BEL-001`) awards. **Free entry**: these programs publish no downloadable list (and the ARLHS list needs the society's permission), so no list opens. ADIF export: SIG / SIG_INFO (one program per QSO: BOTA, then LLOTA, DME, DCI, DAI, ARLHS) and APP_REMOTESTATION_DME, _DCI, _DAI, _ARLHS to keep them all; read back when importing an ADIF file. |
| `＋ Ma référence (activation)` (my reference, 1st row, right of QO-100) | Shows a row **Ma réf. (activation)** for the **station's** references, when the club itself activates a park, an island… They **stay filled** from one QSO to the next (in this browser) until you clear them. The button hides or shows the row again (remembered). |
| `Enregistrer le QSO` (or `Enter`) | Adds the QSO to the logbook. A duplicate (same callsign, band and mode within half an hour) is reported before saving; if the entry already in the logbook lacks the name, QTH, locator or received RST, you are offered to **complete** it instead of creating a 2nd QSO. |
| `Supprimer` (delete) / `Annuler` (cancel) | Appear when you edit an existing QSO: delete the QSO (after confirmation; online logbooks are not changed) or abandon the edit. |

**Without leaving the RTTY, JTTY or CW tab** (in RTTY, the QSO line and `LOG ↵` log without a form; the Log macro opens the form): the `Log QSO` button (next to « Émettre » in JTTY and CW, and on the tab row, right of Logbooks) opens a form already filled in: callsign, first name, QTH, locator and RST, frequency (in RTTY: the signal frequency) and mode, power, start time (when the correspondent was chosen) and end time. Correct if needed, then `Enregistrer dans le carnet` (save to the logbook). In FT8, this form opens by itself at the end of the QSO; a macro containing `<LOG>` also opens it.

| Log QSO form field | Content |
|---|---|
| **Indicatif** (callsign), **Nom** (name), **QTH**, **Locator** | Taken from the Correspondant row (and from QRZ.com). |
| **Date UTC**, **Début UTC** (start), **Fin UTC** (end) | Start: when the correspondent was chosen; end: when the form opens. Editable. |
| **Fréquence MHz**, **Mode** | Actual signal frequency (RTTY: carrier + decoder marked TX) and mode of the tab. |
| **RST envoyé** (sent), **RST reçu** (received), **Puiss. W** (power), **Remarque** (remark) | Reports from the Correspondant row, TRX power, free text. |
| `Enregistrer dans le carnet` (save) / `Annuler` (cancel) | Adds the QSO (duplicate check as in the Logbooks tab) or closes without logging anything. |

In **FT8 · FT4 · FT2**, at the end of the sequence, a small « **QSO terminé** » (QSO finished) window summarises the QSO (callsign, locator, mode, frequency, reports, times): `Enregistrer dans le carnet` saves it, `Ne pas enregistrer` (don't save) closes it. The **Paramètres Logbook** (logbook at end of QSO) list in the FT8 bar (right of "Activité") chooses what happens: **MANUEL** (ask me before saving: this window), or **AUTOMATIQUE** (as soon as RR73 is received or 73 sent — or RR73 sent / 73 received when you were calling CQ —, like WSJT-X "Log automatically": no window). Even in automatic mode, the form below the macros still lets you save, correct (Modifier le QSO) or delete a QSO by hand; the QSO then goes into the logbook on its own (other station's name and QTH included when known) and a message confirms it. Without the automatic sequence, or for a forgotten QSO: **Logbooks** tab, type the call, `⇩ TRX` (TRX frequency and mode), the reports, then save.

<a id="l-liste"></a>
### 14.2 The QSO list

- The list shows the last 300 QSOs. The **Rechercher** (search) box finds a callsign, a name or an operator; the number of QSOs found is shown next to it.
- **Deleting several QSOs at once**: **Ctrl+click** each row (or **Shift+click** for a whole range from the previous row); chosen rows turn blue and the logbook bar shows « N QSO sélectionnés » with `Tout sélectionner` (select all shown QSOs), `🗑 Supprimer la sélection` (delete, after confirmation) and `✕` (or Esc) to deselect. Only QSOs you are allowed to delete go (yours while you have control; all for an administrator); the others are reported. With search, filters and the TX call box, a batch is quickly selected (e.g. all QSOs of a test).
- **Completing name / QTH / locator with QRZ.com** (0.44.55): for QSOs already in the logbook without name, QTH or locator (old QSOs, ADIF import, FT8 from before automatic completion). **Synchronisation ▾ › 🔎 Compléter nom / QTH / locator (QRZ.com)…**: all QSOs of the list — chosen TX call, search and column filters, **the whole logbook**, not only the rows shown; or, for a few QSOs, **Ctrl+click** the rows then `🔎 Compléter (QRZ.com)` in the selection bar. **Empty fields only**: nothing already filled in is replaced. One QRZ.com lookup per callsign (not per QSO), at most 3000 callsigns per run (run it again for the rest); progress is shown, and the same menu item becomes `⏹ Arrêter` (stop) while it works (what is completed stays). Portable callsign (**/P**, **DL/**…): name only. QTH and locator are those of today's QRZ.com page (the ham may have moved since). Needs a QRZ.com account in **⚙ Configuration › QRZ › Recherche des correspondants**; your own QSOs with control, all of them for an administrator.
- **Click a row**: the QSO opens in the form. Its author **with control** (or an administrator) can edit or delete it; everyone else (members without control, listeners, other operators) sees it **read-only** (« Fermer » closes it). A QSO belongs to the operator who **logged** it, whatever the transmit callsign (TX call): see « Who can edit or delete a QSO » below.
- Columns: date, time, callsign, band, frequency, mode, reports, name, QTH, **locator**, DXCC country, prefix, TX call, operator, references (IOTA, POTA…), **Contest** (contest during which the QSO was made, Cabrillo identifier such as CQ-WW-SSB, filled by the TRX SSB / TRX CW pages and the RTTY contest; hover: sent and received exchange), upload states (LoTW, eQSL, Club Log, QRZ).
- Right-hand columns off screen: **horizontal scroll bar at the bottom of the list** (the list fits the screen height: right-hand scroll bar to go down the logbook), or `Shift` + mouse wheel over the list.
- **VFO A / B** of the STEP row (VFO tuned by the wheel, arrows and bands): A on dark green, B on dark pink, only one at a time.
- **Small filter in each VFO display** (left of the frequency, when the display is wide enough): the VFO's [BW] and [SFT], passband in orange around 1500 Hz (700 Hz in CW) shifted by the SHIFT, edges in orange; it follows the BW and IF SHIFT settings of the left column (Icom: width and TWIN PBT).
- **MODES row** of the dashboard: the chosen mode (its page opens separately) stays marked on an azure background, even after a reload.
- **Column order**: click a column title and, holding the left button, drag it elsewhere (a blue line shows where it will go). Order remembered in your browser; double-click a title: original order.
- **Column width**: drag the right edge of a column title (double-click: original width). Setting remembered in your browser.
- **Filters**: the **▾** next to each title offers the values of that column (dates, bands, modes, countries, TX call, upload state…) with their QSO count. A choice filters the logbook (the ▾ becomes ●); several columns combine; `✕ Filtres` (filters) removes them all.

| Column | Meaning |
|---|---|
| Date, UTC | UTC date and time of the start of the QSO. |
| Indicatif | The correspondent. |
| Bande, MHz, Mode | Band, exact frequency and mode. |
| Env., Reçu | Reports sent and received. |
| TX #, RX # | Contest: exchange sent and received (serial number, zone, letters… per the rules), right of each report, in yellow. |
| Nom, QTH | First and last name, and town of the correspondent. A new QSO logged without name, QTH or locator (SSB or CW contest, automatic FT8…) is completed by itself from its QRZ.com record (empty boxes only, if the QRZ.com account is set). |
| DXCC, Préfixe | Country of the correspondent (from their callsign) and its main prefix (ON for Belgium, LA for Norway, K for the USA…). |
| TX call | The callsign under which the QSO was made (the club's or the operator's). |
| OP | The operator: personal callsign of the member who made the QSO, even under the club callsign (on hover: the account that logged it, if different). |
| LoTW, eQSL, CL, QRZ | Upload state for each service (0.43.79): **·** not sent (automatic upload of this service was not on for this TX call when the QSO was logged: use Synchronisation ▾ to send it); **⏳** waiting (upload queue, LoTW Agent not connected, Club Log blocking the server's address); **✓** received by the service; ⚠ in orange: upload rejected or not sent (credentials refused, uploads stopped after an access refusal, service unreachable…); ★ in yellow: confirmed on LoTW (eQSL column: eQSL received, 0.43.83); ✗ in red (0.43.84): the correspondent **does not use this service**, no confirmation to expect: LoTW = not in the ARRL list of LoTW users or no upload for more than a year; eQSL = not an eQSL AG ("Authenticity Guaranteed") member (they may have an account without AG); CL (0.43.86) = no log upload to Club Log for a year. CL column: ★ = Club Log match (the other station has the same QSO in its log). **DÉTAILS QSO form** (0.43.86): the same state as a small LOTW \| EQSL \| CL \| QRZ table, at the top right of the form, on its yellow background (0.43.88), details on hover. Public lists downloaded by the server every day. Hover shows the time and the reason. eQSL, Club Log and QRZ take the QSO into **your** logbook whether or not the other station has an account there: a callsign missing from QRZ or eQSL does not give a ✗. **Automatic retry** every 10 minutes (eQSL, Club Log, QRZ, QSOs of the last 3 days): upload lost during a server restart, service unreachable or down (5 tries at most), QSOs not yet offered when automatic upload has just been turned on. LoTW: sent as soon as the LoTW Agent comes back. |

A QSO belongs to the operator who **logged** it, whatever the transmit callsign (TX call). Two members operating as ON5VL therefore cannot erase each other's work. The server makes this check itself: a member cannot bypass it from their browser, and every edit or deletion is written in the server log with its author's callsign.

| Who | QSOs they logged themselves (under their callsign, ON5VL or OR0L) | QSOs logged by another operator |
|---|---|---|
| **Member** (e.g. ON1ZZZ) | edit / delete, **only while they have control** | view only |
| **Listener** (ONL…) | view only | view only |
| **Administrator** (⚙ → Members, administrator column) | everything | everything (corrections, cleaning) |

Example for ON1ZZZ: a QSO he made as ON1ZZZ or as ON5VL / OR0L, he can correct or delete while he has control; a QSO made by ON4LUC as ON5VL, or by any other member, he can only view. In a **network** (14.6), the rule is applied by the server where the correction is made; the correction or deletion then goes to all stations.

<a id="l-export"></a>
### 14.3 Exporting

| Import/Export ▾ menu (export) | What it does |
|---|---|
| 📥 Importer .ADI… (IMPORT part) | Your ADIF log (Swisslog…) into the logbook, whole or by years, duplicates skipped, nothing sent again to online logs (see « 📥 Importer .ADI » above). |
| **Mes QSO (.adi)** (my QSOs) | Immediately downloads the QSOs made under **your** callsign (TX call), to import into your own logging program. |
| **Vue affichée (.adi)** (displayed view) | Downloads exactly the QSOs of the list: the callsign chosen in the yellow `FILTRE LOG` box of the bar (an active filter fills the box in yellow, the callsign in yellow on a dark background) (right of the search field; « TX call » before 0.43.19 — not the transmit callsign), the search text and the column filters (▾ under the titles). The whole log is filtered, not only the 300 rows shown. Example: FILTRE LOG = OR0L, Contest column = UBA-DX, then Vue affichée. A member only gets their own QSOs among them. |
| **Vue affichée (Cabrillo)…** | The same selection as Cabrillo 3: first choose one TX call (one callsign per file), then type the contest identifier. |
| **ADIF (.adi)…** | Selection window: TX call and date range, then download of an ADIF 3 file. A member exports their own QSOs (under their callsign, or those they made themselves under ON5VL / OR0L: « mes QSO sous cet indicatif », my QSOs under this callsign); administrators export every TX call. |
| **Cabrillo (.log)…** | Same choice, plus the contest name: Cabrillo 3 file to send to a contest's organisers. |

<a id="l-sync"></a>
### 14.4 Synchronisation (LoTW, eQSL, Club Log, QRZ)

**Synchronisation ▾** menu: it uploads the logbook QSOs to the confirmation websites. One window per service, as in Swisslog. **Administrators** handle every callsign (club and members). Each **member** who transmits under their own callsign uses it for **their own** QSOs: the callsign is theirs and cannot be changed; they enter **their own** credentials (kept on the server, never shown, usable by nobody else), can tick « send each new QSO automatically » (not shown for ON5VL / OR0L: the club's automatic upload is set in ⚙ Configuration), and their QSOs never go to the club accounts (nor the club's to theirs). A refused password only stops that callsign. **Each QSO goes to the account of its TX call**. ⚙ Configuration holds the settings **shared** by ON5VL and OR0L (never used for a personal call); if a club call has its own account (eQSL, QRZ.com, Club Log…), choose it in the service window: its credentials and its automatic upload (yellow frame, "Enregistrer pour cet indicatif", since 0.42.62) replace the shared settings for it alone.

> [!WARNING]
> 🔒 **Only you know your credentials.** Tokens and API keys (Club Log, QRZ.com), passwords (eQSL, LoTW website): once saved, Remote Station keeps them on the server and **never shows them again**, to you or anyone (the window only says « enregistré », stored). **If they are lost, Remote Station cannot recover them**: keep them somewhere safe (password manager). If lost, make new ones at the service: Club Log → new token (Settings → API → Tokens, then delete the old one); QRZ.com → the API key can be read again in Logbook → Settings; eQSL → new password on eQSL.cc; LoTW → reset the website password on lotw.arrl.org. The **LoTW certificate** and its password are never in Remote Station: they stay in TQSL on your PC; keep TQSL's backup (.tbk file) — a certificate lost without backup means requesting a new one from the ARRL. Never show these values (not even in a screenshot).

**Each QSO goes to the account of its TX call**: set up each service **once per callsign**, in the service window → **Indicatif (TX call)** → yellow frame → `Enregistrer pour cet indicatif`. ⚙ Configuration only holds the settings shared by ON5VL and OR0L: never a personal callsign's credentials.

**Same order for the four services**:

1. Create or find the credentials on the service's website.
2. Put them in the callsign's yellow frame, then `Enregistrer pour cet indicatif`.
3. Read at the bottom of the window the number of QSOs to upload and their dates; to send only recent ones, fill **Plage de dates** (date range).
4. Click the blue `Synchronisation …` button and follow the **Traitement** tab until « Terminé » (done).
5. Check on the service's website that a recent QSO is there.
6. Only then: tick **send each new QSO automatically** and save.

| Service | Credentials (yellow frame) | First successful upload |
|---|---|---|
| **LoTW** | LoTW Agent paired (PC with TQSL and the certificate; installer: **only** « Agent LoTW », never « Serveur »); **Lieu de station TQSL** (exact name; its locator is the one sent); **website** login and password of lotw.arrl.org (confirmations); certificate password: empty | Export, Sign, Upload in green; « TQSL 0 : signé et envoyé » or « TQSL 8 : déjà sur LoTW (doublons) »; check on lotw.arrl.org (Most Recent QSOs) |
| **Club Log** | **cl_… token** (clublog.org → Settings → API → Tokens → Create token, **without** Test mode, copied at once); E-mail and Password cleared (✕) | « ✓ n QSO : QSO enregistré dans Club Log »; the QSO count rises in Settings → Callsigns |
| **QRZ** | The callsign's QRZ logbook API key (QRZ.com → Logbook → Settings); delay 1 s | « ✓ » or « doublon » for each QSO; QSOs visible in the QRZ logbook |
| **eQSL** | eQSL.cc callsign and password; QTH nickname **empty** if one QTH only (otherwise the account's exact nickname); delay 1 s | « ✓ ajouté » or « déjà reçu (doublon) »; QSOs in the eQSL.cc Outbox |

**LoTW confirmations**: the first read takes the callsign's whole history (65,000 QSLs: about twenty minutes or more); let it finish. It adds no QSO: it puts the ★ on those already in the logbook. Then automatic, quick reads every hour.

**If something goes wrong** (nothing is lost: a QSO not sent stays « to send »):

| Message | What to do |
|---|---|
| « envois arrêtés après un refus d'accès » (uploads stopped after a refusal) | Fix the yellow frame's credentials, then `Enregistrer pour cet indicatif`. |
| More QSOs to upload than expected | Read the detail under the number (dates, never sent, failed), then set a **date range**. |
| LoTW: « Aucun Agent LoTW connecté » | Switch on the PC where TQSL is installed, otherwise pair it again. |
| LoTW: « TQSL 8 : QSO écartés… lieu de station » | In TQSL, check the Station Location's locator and its exact name in the yellow frame. |
| LoTW: « LoTW indisponible (HTTP 503) » | Nothing: LoTW website overloaded; the hourly read retries. Do not click CONFIRMATIONS repeatedly. |
| Club Log: « jeton Club Log refusé (401 / 403) » | Create a new token (without Test mode), paste it, save. |
| Club Log: « trop de requêtes (429) » | Wait until the time shown, then try again. |
| eQSL: « No match on APP_EQSL_QTH_NICKNAME » | Empty the QTH nickname, or enter the eQSL account's exact nickname. |
| QRZ: API key refused | Copy the key again from QRZ.com → Logbook → Settings, then save. |

**Synchronisation Listes…** (administrators, same menu): status and update of the IOTA, WWFF, POTA, BOTA, LLOTA and SOTA reference lists downloaded by the server (« Mettre à jour maintenant » button, update now).

**LoTW confirmations read automatically** (since 0.42.54): 3 minutes after the server starts, then **every hour**, LoTW confirmations are read for every callsign whose lotw.arrl.org **website** login and password are set (club callsigns and personal accounts). Confirmed QSOs turn to **C** in the statistics (📊), in the DXCC table of the FT page and in the "not yet confirmed" alert, with nothing to click. The last line below the logbook list shows the latest read. The "Importer les confirmations" button is still there for an immediate read.

**In short: what each service needs** (club callsigns: ⚙ Configuration, by an administrator; personal callsign: yellow frame of the service window, by the member):

| Service | To prepare once | Upload | Speed |
|---|---|---|---|
| **LoTW** | TQSL, the certificate and a Station Location on **your PC**; the **LoTW Agent** installed and paired on that PC (once); for confirmations: login and password of the lotw.arrl.org **website** | `Synchronisation LoTW`: signed by TQSL on your PC and uploaded; without agent: .adi export, TQSL by hand, `Marquer comme envoyés` | one file (fast) |
| **Synchronisation eQSL** | callsign (eQSL login), password; QTH Nickname only if the account has several QTHs (the exact name) | `Synchronisation eQSL` | one QSO per upload: 1 s delay advised |
| **Synchronisation ClubLog** | **a Club Log token** (starts with **cl_**; Club Log → Settings → **API** → Tokens → Create token), the callsign registered in that account. Old method: account e-mail, app password and the software API key (requested from support@clublog.org) | `Synchronisation ClubLog` | batches of 100 QSOs (fast) |
| **Synchronisation QRZ** | the callsign's QRZ logbook API key (QRZ → Logbook → Settings; XML subscription or higher) | `Synchronisation QRZ` | one QSO per upload: 1 s delay advised |

Advised order the first time: 1) the credentials (and the LoTW Agent); 2) `Enregistrer pour cet indicatif`; 3) one manual upload to check (Traitement tab); 4) only then, the **send each new QSO automatically** box. An access refusal stops the uploads of that callsign: fix the credentials before trying again (Club Log even blocks the server's address for one hour after several refusals). QSOs never sent stay « to send »: nothing is lost. Each window has a **HELP** tab with the details of its service.

1. Choose the service: **Synchronisation LoTW…**, **Synchronisation eQSL…**, **Synchronisation ClubLog…** or **Synchronisation QRZ…**.
2. **Détails** (details) tab: choose the **callsign (TX call)** whose QSOs are uploaded (the current TX call is suggested).
3. Just below, the yellow **« Identifiants <service> de <indicatif> »** (<service> credentials of <callsign>) box shows the credentials that will be used: login, password, key… A note says whether they belong to this callsign, come from the club configuration, or what is missing. Complete them if needed, then `Enregistrer pour cet indicatif` (save for this callsign). Passwords stay on the server and are never displayed: a field left empty keeps the stored value, `✕` deletes it, `👁` shows what you type.
4. Optional: **date range**, **Renvoyer aussi les QSO déjà envoyés** (also resend QSOs already sent), **Temporisation** (eQSL and QRZ.com only: pause between two QSOs, 1 s advised; see « Temporisation » below). Club Log: « Effacer le log ClubLog existant » (clear the existing Club Log log) replaces the whole online log (only use it if this logbook is complete). The number of QSOs to upload is shown at the bottom, with their dates (from … to …) and the detail: never sent, already sent (when « Renvoyer aussi » is ticked) and failed with the reason (since 0.42.92). To avoid sending everything, choose a **date range**.
5. The upload button at the bottom right (`Synchronisation LoTW`, `Synchronisation eQSL`, `Synchronisation ClubLog` or `Synchronisation QRZ`) (upload): the upload starts; the **Traitement** (processing) tab shows the progress and the report, QSO by QSO. `Arrêt` (stop) interrupts it; `Fermer` (close) closes the window: the upload continues on the server and its progress stays visible below the logbook list.

**Temporisation** (delay) is a pause, in seconds, between two QSOs when a service only accepts **one QSO per upload**: it keeps the site from taking Remote Station for a robot and blocking it. It is only used for eQSL and QRZ.com:

| Service | How QSOs leave | Delay |
|---|---|---|
| **LoTW** | one file, signed by TQSL (LoTW Agent or the server's TQSL) | none (no box) |
| **Club Log** | batches of 100 QSOs (token) or one file (old method); one QSO at a time only for automatic upload, when it is logged | none (no box) |
| **eQSL** | one QSO per upload | **1 s advised** (5 s by default); 0 possible but not advised |
| **QRZ.com** | one QSO per upload | **1 s advised** (5 s by default); 0 possible but not advised |

Where to set it: the **Temporisation** box of the service window applies to **this upload only**; ⚙ Configuration → eQSL or QRZ tab **keeps** it for later uploads. Upload time ≈ number of QSOs × (delay + 1 to 2 s of site answer): 100 QSOs to eQSL take about 5 minutes with 1 s, 10 minutes with 5 s. For hundreds of QSOs (contest), the ADIF export uploaded on the service's site is faster. The automatic upload of a new QSO leaves at once, without delay; several QSOs logged in a row leave one after the other.

- **Club callsigns and personal callsigns**: the credentials in the general configuration (14.5) are only used for the club callsigns (ON5VL, OR0L). A personal callsign (ON6DP…) needs **its own credentials**, otherwise its QSOs are marked « non configuré » (not configured). An upload mixing several TX calls is done group by group, each with its own credentials.
- **LoTW operations**: export, sign with TQSL, upload, read confirmations, status. `Confirmations` only reads the confirmations received (★ in the list). The server on the VPS has no TQSL: signing is done on the PC where TQSL and the certificate are installed, by the **LoTW Agent** (« Agent LoTW » frame of the window) or, without agent, with `Exporter pour TQSL (.adi)` (export for TQSL), TQSL by hand, then `Marquer comme envoyés` (mark as sent).
- **In a network** (14.6): run the synchronisations from **remote.op0p.be**, which has the shared QSOs of all stations; the LoTW Agent also connects to it. The automatic upload of a new QSO only leaves from the server where it was logged.

- 🔒 **Only you know your LoTW credentials.** The website password is kept by the server and never shown again: **if lost, Remote Station cannot recover it** (reset it on lotw.arrl.org). The **certificate** and its password never leave your PC: keep TQSL's backup (.tbk); a certificate lost without backup means requesting a new one from the ARRL.
- **What you need**: a LoTW account for the callsign, its **certificate** (.p12 file) installed in **TQSL** on your PC, and a **Station Location** (callsign, locator, zones) created in TQSL. The certificate and its password **never go to the server**: signing is always done at your place.
- **4-light guide** (0.43.81): at the top of the **Synchronisation LoTW** window, pick the callsign: the blue box **"LoTW pour …: ce qu'il faut"** shows what is ready (green ✓), what is missing (red ✗, with what to do) or cannot be checked yet (grey ?, while no Agent is connected):
   1. **TQSL and the certificate** of the callsign on your PC (TQSL: lotw.arrl.org; .p12 certificate: TQSL → File → Load Callsign Certificate from File);
   2. **a station location** for this callsign in TQSL (Station Locations → Add: callsign, DXCC, locator); the Agent sees it within 30 seconds;
   3. **the LoTW Agent connected** (Windows installer, only "Agent LoTW", and the code from "Appairer un PC…");
   4. **the LoTW website login and password** (Credentials box): ★ confirmations read every hour.
- **QSOs uploaded another way** (0.43.81): uploaded to LoTW by TQSL by hand, by **QRZ.com** (certificate stored at QRZ, "Export and send to LoTW") or by your PC's logger (Swisslog…), they are seen by the server at its hourly read (with the LoTW website login): LoTW column **✓** "dans LoTW: envoyé par un autre moyen" (last 60 days), then **★** when confirmed. The logbook thus shows the real state, whatever the path. For the **club** callsigns (ON5VL, OR0L), members have nothing to do: an administrator's Agent signs them.
- **LoTW Agent (recommended)**: a small program on the PC where TQSL and your certificate are already installed (not necessarily the station PC). It opens an encrypted link to the server by itself: nothing to open in the router, it also works behind a CGNAT (Starlink, 4G…). `Synchronisation LoTW` then sends the QSOs to that PC, TQSL signs and uploads them to LoTW, and the logbook marks them « sent » by itself: no more manual export.
   1. Synchronisation ▾ → **Synchronisation LoTW…** → **Agent LoTW** frame → `Appairer un PC…` (pair a PC): a **code** is shown (valid 15 minutes, once).
   2. **Windows**: run the RemoteStation-Setup installer (link below the code), tick only **« Agent LoTW (TQSL de ce PC) »** (**not** « Serveur (service Windows) »: the server is the VPS; if it was ticked by mistake, the installer asks to create a first account and shows a station token: answer No, ignore that token, then remove this local server from an administrator command prompt: `"C:\Program Files\RemoteStation\service\RemoteStation.exe" stop` then `… uninstall`; in PowerShell, put `&` in front: `& "C:\Program Files\RemoteStation\service\RemoteStation.exe" stop`), give the server address (https://remote.op0p.be) and the code. The agent becomes a Windows service (starts with the PC, restarts by itself). The installer's number (e.g. 0.42.42) may be older than the server's: this is normal, the installer is only rebuilt when what it installs on the PC changes; once linked, the agent updates itself from the server. The frame may briefly show « mise à jour de l’agent en cours » (agent updating): the agent downloads its new version and restarts by itself. Windows may show « Windows protected your PC »: **More info → Run anyway**. Later: Start menu → Remote Station → **Appairer l'Agent LoTW** (pair) / **État de l'Agent LoTW** (status). **Linux** (Debian, Ubuntu, Raspberry Pi): paste the command shown below the code (`curl … | sudo bash …`) in a terminal; the agent becomes a systemd service under your account. **Other systems** (macOS…): Node.js 22 or later, the agent-lotw.js file (link below the code), then the two commands shown.
   3. The frame then shows **● PC name — connecté** (connected) and the TQSL Station Locations found on that PC. The right location is used automatically if there is only one for the callsign; if there are several, enter its exact name in « Lieu de station TQSL » of the yellow frame.
- **Your PC's logging program (Swisslog, Log4OM, HRD…) through the LoTW Agent** (since 0.42.95): under the PC in the LoTW Agent frame, **Logbook de ce PC**: tick « recevoir chaque nouveau QSO » (receive each new QSO), the **UDP port** set in your program (Swisslog: WSJT-X / JTDX interface, e.g. 2337) and the format (WSJT-X "Logged ADIF" for Swisslog), then `Enregistrer`. Each QSO **you** make (operator = you) under your callsign is then sent by the agent to 127.0.0.1 of that PC, even behind a CGNAT (Starlink, 4G); « aussi mes QSO sous les indicatifs du club » adds those made under ON5VL / OR0L. PC off: QSOs wait (200 max) and are sent when it reconnects. The agent only sends to that PC itself, never elsewhere.
- **Step by step (club callsign, e.g. OR0L)**:
   1. Synchronisation ▾ → **Synchronisation LoTW…** → choose **OR0L**; yellow frame: **Lieu de station TQSL** (exact Station Location name in TQSL, e.g. OR0L_HomeQTH), **LoTW website login** and **LoTW website password** (those of lotw.arrl.org, for confirmations); leave the **certificate password** empty (with the agent it stays on your PC); `Enregistrer pour cet indicatif`.
   2. Pair the PC holding TQSL and the OR0L certificate (LoTW Agent above); the LoTW Agent frame shows **● PC name — connecté** and the Station Location.
   3. `Synchronisation LoTW`: Traitement tab, steps Export → Sign (TQSL) → Upload to LoTW → confirmations.
   4. All green: tick **send each new QSO automatically** and save again. Same for ON5VL (the same agent signs every callsign whose certificate is in that TQSL).
- **Without the LoTW Agent** (manual procedure, server on the VPS):
   1. Synchronisation ▾ → **Synchronisation LoTW…**, choose the **TX call** (e.g. OR0L), possibly dates.
   2. `Exporter pour TQSL (.adi)`: the file only contains the QSOs **not yet sent** to LoTW for this callsign (tick « Renvoyer aussi les QSO déjà envoyés » to resend all).
   3. On your PC, **TQSL** → « Sign a log and upload it automatically to LoTW » → the .adi file → this callsign's Station Location: TQSL signs with the certificate and uploads to LoTW.
   4. Back in the window: `Marquer comme envoyés` (mark as sent: these QSOs will not leave again at the next export; LoTW column of the logbook updated).
- **Club Windows server with TQSL installed** (and the certificate on that PC): set the TQSL program, its folder and the Station Location in ⚙ Configuration → LoTW; `Synchronisation LoTW` then signs and uploads directly.
- **Confirmations**: `Confirmations` reads the QSOs confirmed on LoTW (★ in the logbook, green « C » in the DXCC statistics). Only the **LoTW website login and password** are needed (not the certificate): ⚙ Configuration → LoTW for club callsigns, yellow frame of this window for a personal callsign.
- **Network**: the LoTW Agent connects to **remote.op0p.be** (the master has all shared QSOs of all stations). If the master is stopped, the QSOs wait for its return. QSOs made under a member's personal callsign (not shared) are sent from their own station, with their own agent.
- LoTW ignores a QSO it already has: sending a file again does not create duplicates.
- **Temporisation** (delay): none for LoTW (no box): all QSOs leave in **one file** signed by TQSL, in batches of 100 with the LoTW Agent. An upload of 500 QSOs takes about a minute.

- 🔒 **Password: only you know it.** Remote Station never shows it again and **cannot recover it**; if lost, change it on eQSL.cc and save the new one here.
- **What you need**: an eQSL.cc account for the callsign. Credentials: the **callsign** (eQSL login) and the account **password**; **QTH Nickname** only if the account has several QTHs: the **exact** nickname of a QTH of the eQSL account (eQSL.cc → My Profile → QTH Nicknames), not the TQSL Station Location; otherwise leave it empty. An unknown nickname gives « No match on APP_EQSL_QTH_NICKNAME » and stops the upload. Club callsigns: ⚙ Configuration → eQSL; personal callsign: yellow frame of this window (`Enregistrer pour cet indicatif`).
- **Uploading**: choose the TX call, possibly dates, then `Synchronisation eQSL`: the server sends the QSOs not yet sent, one by one (Traitement tab: report QSO by QSO). **Temporisation**: pause between two QSOs so as not to be blocked by the site (5 s by default); **1 second** is enough and 3 to 4 times faster (box of this window for one upload, ⚙ Configuration → eQSL to keep it). eQSL only accepts one QSO per upload and itself answers in 1 to 2 seconds.
- **Large batch** (contest, hundreds of QSOs): faster with a file: Import/Export ▾ → ADIF, then upload the file on eQSL.cc (Upload ADIF file). A later `Synchronisation eQSL` of these QSOs is harmless: eQSL answers « duplicate » and they are marked as sent.
- **Received eQSLs** (0.43.83): `eQSL reçues` button in this window, and by itself **every hour** for each callsign with eQSL credentials: the server reads the eQSL.cc Inbox and puts a **★** in the eQSL column of the logbook for each confirmed QSO (same callsign, band, mode, within 30 min). The first read takes the whole inbox; later ones only the new eQSLs. They can still be viewed on eQSL.cc too.
- **Automatic upload** of each new QSO: ⚙ Configuration → eQSL (club) or the box in this window (personal callsign). Turn it off during a contest if you don't want live uploads.

- 🔒 **Token: only you know it.** Club Log shows it only once, and Remote Station never shows it again: **if lost, it cannot be recovered**. Simply create a new one (Settings → API → Tokens), delete the old one and save the new one here.
- **Club Log token** (since 0.42.81, advised): on clublog.org, Settings → **API** → Tokens → **Create token** (without « Test mode »). Paste the string of letters and digits, starting with **cl_**, into the **Jeton Club Log** box (the callsign’s yellow frame, or ⚙ Configuration → CLUBLOG), clear the E-mail and Mot de passe boxes (✕, not needed with a token), then `Enregistrer pour cet indicatif`. The e-mail, password and helpdesk API key are then no longer used. The token opens **the whole account** that created it: it works for every callsign of that account (Settings → Callsigns) and is never lent to members' callsigns. Show it to nobody (not even in a screenshot); if it was seen, delete it on Club Log and create a new one. `Tester` (⚙ Configuration) checks each token without sending anything. Uploads: **100 QSOs per request**, each QSO with its own result (stored, duplicate, or refused with Club Log's reason); « Effacer le log existant » sends a full ADIF file that Club Log imports within a few minutes. A refused token (401 / 403) or too many requests (429) stops that callsign's uploads until it is saved again.
- **Old method**: a Club Log account where the callsign is registered. Credentials: the account **e-mail**, an **app password** (Club Log → Settings → App Passwords, advised instead of the account password) and the **API key** of the Remote Station application (requested once from the Club Log helpdesk). Club callsigns: ⚙ Configuration → CLUBLOG; personal callsign: yellow frame of this window.
- **Uploading**: TX call, possibly dates, then `Synchronisation ClubLog`; progress in the Traitement tab.
- **Matches** (0.43.86): `Correspondances` button in this window, and by itself **every hour** for each callsign with Club Log credentials (cl_… token, or the old method): the server reads the QSOs Club Log found in the other station's log (same QSO, within 15 min) and puts a yellow **★** in the **CL** column of the logbook. A Club Log match does not count for DXCC (only LoTW and paper QSL give the « C » of the statistics). **Red ✗** in the CL column: the other station **does not upload its log to Club Log** (no upload for a year, according to Club Log's public user list, read every 3 days): no match to expect.
- **Temporisation** (delay): none for Club Log (no box): an upload leaves in **one file**, processed by Club Log within seconds; only automatic upload sends one QSO at a time, when it is logged.
- **« Effacer le log ClubLog existant »** replaces **all** the online log of this callsign with this logbook: only if this logbook is complete.
- **Error 403** (access refused): one of four items is refused: the account **e-mail** (not the callsign), the **app password** (Club Log → Settings → App Passwords, not the website password), the **callsign** (it must be registered in this Club Log account: Settings → Callsigns) or the **API key**. Uploads for this callsign stop until its credentials are saved again. After several refusals, the Club Log firewall blocks the server's IP address for **about one hour** (« 403 Forbidden nginx » answer); Remote Station then stops trying Club Log for one hour (each try would extend the block): fix the credentials meanwhile. **API key**: it identifies the software, not your account; it is requested once by e-mail to **support@clublog.org** (Remote Station developer) and serves all the club callsigns.

- 🔒 **API key: only you know it.** Remote Station never shows it again and **cannot recover it**; it can be read again on QRZ.com → Logbook → Settings.
- **What you need**: a **QRZ logbook API key** per callsign (QRZ.com → Logbook → Settings → API Key; XML subscription or higher). Club callsigns: ⚙ Configuration → QRZ (one line per callsign); personal callsign: yellow frame of this window.
- **Uploading**: TX call, possibly dates, then `Synchronisation QRZ`; QSOs arrive in the callsign's QRZ logbook, one per upload (the QRZ API does not accept several at once). **Temporisation**: 5 s by default; **1 second** is enough (box of this window, or ⚙ Configuration → QRZ to keep it).
- **Large batch**: Import/Export ▾ → ADIF, then QRZ.com → Logbook → Settings → Import ADIF. A later `Synchronisation QRZ` of these QSOs is harmless: QRZ answers « duplicate » and they are marked as sent.
- **Confirmations**: in the QRZ logbook on the site.
- The QRZ.com account for « looking up correspondents » (name, QTH, locator) is another setting, in ⚙ Configuration → QRZ.

> [!NOTE]
> **What is the LoTW Agent for?** A small program installed **on your PC**, the one with your logbook (Swisslog, Log4OM, HRD, DXLab…) and, if you use it, TQSL with your LoTW certificate. For every QSO you make with the Remote Station it does two things **by itself**:
> - **LoTW**: it signs the QSO with **your** TQSL and uploads it (the certificate never leaves your PC);
> - **your logbook**: it logs the QSO there, as WSJT-X or JTDX would.

**You need**: a **Windows 10 or 11** PC (or Linux) switched on when you operate, with your logbook; for LoTW, **TQSL** already installed with your certificate and a Station Location. **TQSL is not required** if you only want your QSOs in your logbook. About 10 minutes, once.

**Step 1 — Get a pairing code** (in the Remote Station, logged in with your call):

1. In the logbook: `Synchronisation ▾` → **Synchronisation LoTW…**
2. Scroll down to the **« Agent LoTW — TQSL de votre PC »** frame, then click `Appairer un PC…`
3. A **code** appears (e.g. « AB12-CD34 »), valid **15 minutes**, once. Keep the window open. This code is personal: give it to nobody.

**Step 2 — Install the agent on your PC**:

1. Below the code, click the **RemoteStation-Setup** link to download the installer, then run it (double-click, « Yes » to Windows).
2. Components: **untick** « Serveur Remote Station » and « PC du club », **tick only « Agent LoTW (TQSL de ce PC) »**. The server is remote.op0p.be: never install a server at home by mistake.
3. **LoTW Agent** page: server address **https://remote.op0p.be** (already filled in), then paste the **code** from step 1.
4. If Node.js is missing, the installer adds it (Windows downloads it from its publisher). At the end: « **LoTW Agent paired and running** ».
5. In the Remote Station, the LoTW Agent frame now shows **● your PC name — connected**.

Code expired? Ask for a new one (step 1), then on your PC: Start menu → **Remote Station** → **Appairer l'Agent LoTW**. The agent then **updates itself** with every new Remote Station version: nothing to reinstall.

**Step 3 — LoTW** (if you have TQSL): in the same Synchronisation LoTW window, the checklist must show four ✓ (TQSL found, station location, agent connected, confirmations). Tick **« Envoyer automatiquement chaque nouveau QSO de <your call> vers LoTW »**, then `Enregistrer pour cet indicatif`.

**Step 4 — Your logbook**: below your PC's line, **Logbook de ce PC** part:

1. tick **« recevoir chaque nouveau QSO »**;
2. **UDP port**: your logbook's (table below);
3. **format**: as in the table;
4. « aussi mes QSO sous les indicatifs du club »: tick it to also get, in your logbook, the QSOs you make as ON5VL or OR0L;
5. `Enregistrer` → notice « Logbook du PC enregistré ».

**Step 5 — Set your logbook** to listen on **127.0.0.1** (the PC itself: the agent hands QSOs over locally):

| Logbook | Port | Format (step 4) | Setting in the logbook |
|---|---|---|---|
| Swisslog | 2337 (or any free port) | WSJT-X « Logged ADIF » or « QSO Logged » | Options → Digital modes Interface → WSJT-X UDP settings → an **« ONLY Log QSO requests »** instance: **Active** ticked, **IP address 127.0.0.1**, **Port** the same as in step 4 (not the Main instance's), TCP unticked → OK |
| Log4OM | 2333 | raw ADIF | Settings → Program configuration → Software integration → Connections: UDP inbound **ADIF_MESSAGE**, port 2333 |
| HRD Logbook | 2333 | raw ADIF | Logbook → Tools → Configure → QSO Forwarding: UDP receive, port 2333 |
| DXLab (DXKeeper) | 2237 | WSJT-X « Logged ADIF » | SpotCollector → Config → WSJT-X, port 2237 |
| N1MM Logger+ | 12060 | N1MM (XML) | Config → Configure Ports… → Broadcast Data, contactinfo |

Port already used by WSJT-X or JTDX on that PC (often 2237): pick another (2337…), the same on both sides.

**Step 6 — Check**:

1. Logbook **open** on your PC.
2. In the Remote Station logbook: **Ctrl+click** one of your QSOs, then `📤 Renvoyer en UDP` (administrators) — or just make a QSO.
3. The notice says « **Agent <your PC name> : 1** » and the QSO appears in your logbook within a second.

**Then everything is automatic**: every QSO **you** make (operator = you) under your call goes to LoTW and to your logbook. PC switched off: QSOs wait (200 at most for the logbook, 30 days for LoTW) and go as soon as it is back. **The logbook must be open** when the QSO arrives: put it in Windows start-up (Windows key + R → `shell:startup` → copy a shortcut of the logbook there).

| Problem | Fix |
|---|---|
| The LoTW Agent frame shows your PC offline | Switch the PC on; otherwise Start menu → Remote Station → Appairer l'Agent LoTW with a new code. |
| The notice says « Agent … : 1 » but nothing reaches the logbook | Logbook open? Listening address **127.0.0.1** (not 192.168…)? Same port on both sides? Try the other WSJT-X format. Agent log: `C:\Program Files\RemoteStation\agent-lotw\RemoteStationAgentLoTW.out.log` (« QSO … transmis au logbook du PC »). |
| The notice does not mention your agent | « recevoir chaque nouveau QSO » not ticked, or QSO made by another operator, or under a club call without « aussi mes QSO sous les indicatifs du club ». |
| The antivirus blocks the installer or the agent | Add an exception yourself for the `C:\Program Files\RemoteStation\` folder in the antivirus, then run again. |
| « Retirer ce PC » button | Only for a lost or replaced PC: it cuts the agent at once (no more LoTW nor logbook from that PC). |

<a id="l-config"></a>
### 14.5 Configuration

**Synchronisation ▾ → ⚙ Configuration…** (administrators): the general settings, in tabs **CLUBLOG**, **eQSL**, **LoTW**, **QRZ**, **UDP** and **SWISSLOG WEB**.

- **« Télécharger automatiquement les QSO lors de leur enregistrement »** box (upload QSOs automatically when they are logged): every new QSO under a club callsign is uploaded to that service by itself.
- These tabs set the **club callsigns** (ON5VL, OR0L); a personal callsign is set in the service window (yellow frame). Exception: the **Club Log API key** is the software's and serves **all** callsigns, members included. Club logins and passwords (`👁` to see them while typing), delay (eQSL and QRZ tabs only, see 14.4), and `Tester` (test) to check the connection to the service (LoTW on the VPS: says whether a LoTW Agent is connected for the club callsign and with which Station Location). The window only shows « enregistré » (stored) for passwords; leaving the field empty keeps the value, `✕` deletes it.
- **QRZ** tab, **Recherche des correspondants** (correspondent lookup): login and password of a QRZ.com account. As soon as a correspondent is chosen (click on a callsign, Correspondant line, logbook form), their first and last name (logbook form), town and, with an XML subscription, locator are filled in automatically (empty boxes only; the logbook form's `⇩ QRZ` button, next to the locator, fetches them again and replaces what is written), with a « QRZ.com : … » note below the bands.
- **QRZ** tab, **Indicatif / Clé API** table (upload to the QRZ logbook): one line per callsign (TX call) with its API key; `+ Ajouter un indicatif` (add a callsign) adds a line, `✕` removes the key.
- **UDP** tab: forwarding of each QSO to logging programs. One line per destination: **Actif** (enabled) box, **Nom** (name), **Adresse** (address), **Port**, **Format** (WSJT-X « Logged ADIF », WSJT-X « QSO Logged », N1MM Logger+, raw ADIF), **Indicatifs** (0.44.1: TX calls whose QSOs go to this logbook — **empty** = club calls only, as before; a **list**, e.g. `ON6DP OP0P` for your personal logbook; ***** = all). **📤 Renvoyer en UDP** (resend over UDP, 0.44.2, administrators): in the logbook, select QSOs (Ctrl+click / Shift+click, or « Tout sélectionner ») then this button of the selection bar: they go again to the UDP tab logbooks, with the same « Indicatifs » filter; the notice says how many went to each logbook (0.44.4: only those the system really sent; a send refused by this PC, firewall or antivirus blocking node.exe, shows « REFUSÉ PAR CE PC » with the cause). Useful when the logbook was closed at the time of the QSO, and to test the link without making a QSO. Since 0.44.5 it also goes through the logbook PC's **LoTW Agent** (« Logbook de ce PC »). **Note**: on the VPS (remote.op0p.be), a UDP line to a private address at your home (192.168…) cannot arrive, the internet does not lead into your network. The LoTW Agent of that PC hands QSOs to the logbook on 127.0.0.1: in Swisslog the instance must then listen on **127.0.0.1**; one button per logging program adds a pre-filled line (address 127.0.0.1, usual port and format; hover the button for the setting to make in the program); `✕` removes it. ButtonPortFormatSetting in the logging program Swisslog2237WSJT-X « Logged ADIF »Options → Digital modes Interface → WSJT-X UDP settings: an « ONLY Log QSO requests » instance, **Active**, same port; **IP Address** = the Swisslog PC's address when the Remote Station server runs on another PC (with 127.0.0.1 Swisslog only listens to its own PC); that PC's firewall: allow incoming UDP on this port. Swisslog must be open at the time of the QSO (nothing is queued): put it in Windows start-up HRD Logbook (Ham Radio Deluxe)2333raw ADIFLogbook → Tools → Configure → QSO Forwarding, UDP receive "WSJT-X" port 2333 Log4OM2333raw ADIFSettings → Program configuration → Software integration → Connections: UDP inbound **ADIF_MESSAGE** port 2333 (or JT_MESSAGE port 2237 with a WSJT-X format) Logger322237WSJT-X "Logged ADIF"WSJT-X UDP link DXLab2237WSJT-X "Logged ADIF"SpotCollector → Config → WSJT-X, port 2237; SpotCollector logs the QSO into DXKeeper (nothing arrives: try "QSO Logged") DXBase2237WSJT-X "Logged ADIF"WSJT-X (UDP) link: port and format to check in DXBase N1MM Logger+12060N1MM (XML contactinfo)Config → Configure Ports… → Broadcast Data, contactinfo ADIF brut—raw ADIFany other program receiving ADIF over UDP Two programs on the same PC: different ports.
- **SWISSLOG WEB** tab (0.44.53): the QSOs of **SWISSLOG Web** (the web logger, on this server or elsewhere) arrive by themselves in this logbook, **each under the call that made it** (STATION_CALLSIGN: ON6DP, OP0P, ON6DP/P…; otherwise the SWISSLOG Web log’s call). In SWISSLOG Web, **File › Synchronise with Ultimate Remote…** → **Create the key** (shown only once); here: **Relever les QSO de SWISSLOG Web** box (collect the QSOs), **Adresse** (`http://127.0.0.1:9100` when SWISSLOG Web runs on the same server, otherwise its internet address), **Clé** (key), **Premier passage** (first pass: **the whole log**, history included, in batches of 1000 QSOs, or only the QSOs logged from now on), **Toutes les** (every … seconds, 60 by default), then `OK`. `Tester` checks the address and key; `Relever maintenant` (collect now) does not wait for the minute; the status line tells up to which SWISSLOG Web QSO number the logbook is up to date and the result of the last collection. **Duplicates** (same call, band and mode within 30 minutes) are ignored, and collected QSOs are not sent again to LoTW, eQSL, Club Log, QRZ or by UDP. Changes and deletions made in SWISSLOG Web are not taken over. **Recommencer depuis le début** box (start again): everything is read again at the next OK (useful after changing logbook in SWISSLOG Web). The other way round, a line of the **UDP** tab to SWISSLOG Web (127.0.0.1, port of its « ONLY Log QSO requests » slot, e.g. 2238, WSJT-X « Logged ADIF » format, your calls): a QSO that makes the round trip is not doubled. The key stays on the server, never sent back to the browser.

| Service | What you need |
|---|---|
| Club Log | Account e-mail, an application password (Club Log → Settings → App Passwords), the application API key (requested once from the Club Log helpdesk). An access refusal stops uploads until the next successful test. |
| eQSL | eQSL callsign and password; "QTH Nickname" if the account has several QTHs. |
| QRZ.com | One QRZ logbook API key per callsign (QRZ → Logbook → Settings), XML subscription or higher. |
| LoTW | **TQSL** and the callsign's **certificate** installed on the PC running the server, the TQSL "Station Location" name, and the LoTW website login for confirmations. The certificate and its password never leave that PC. |
| UDP | Address, port and format expected by the program: see the UDP tab table above (Swisslog, HRD Logbook, Log4OM, Logger32, DXLab, DXBase, N1MM Logger+, raw ADIF). Packets are sent by the server: 127.0.0.1 if the server runs on the club PC. |

<a id="l-net"></a>
### 14.6 Network: shared log and multi-station contests

In the way of N1MM, several stations — each with **its TRX and its own Remote Station server** (Windows installer, « Serveur Remote Station » box, on a PC next to the TRX) — share **one log** and **one series of contest serial numbers**. Each operator keeps control of **their** TRX: all stations transmit at the same time. **remote.op0p.be** is the **master** (it keeps the shared log and gives the numbers); **secours.op0p.be** (a second VPS, no TRX) keeps a complete copy and takes over if the master fails. No VPN: stations connect to the master over HTTPS (port 443), nothing to open at home, even behind a CGNAT (Starlink…).

**In short: who sets what**

| Server | Mode | Name | Address of this server | Masters (same list everywhere) | Key |
|---|---|---|---|---|---|
| remote.op0p.be (club TRX, priority 1) | **Maître** (master) | REMOTE | remote.op0p.be |
| secours.op0p.be (VPS without TRX, priority 2) | **Maître** (master) | SECOURS | secours.op0p.be |
| A member's station (Remote Station server next to their TRX) | **Poste** (station) | ON4LUC-1… | — |
| Station not taking part | **Hors réseau** (off network) | — | — |

- **What the network is not**: it does not let you take control of another station's TRX. Members connected to remote.op0p.be still operate the club's single TRX, one person at a time; to transmit **at the same time**, each station has its own TRX and its own server, and the network shares their logs and serial numbers.
- **See the connected stations**: 🌐 Réseau screen of remote.op0p.be, table of links (one line per station: name, since when, QSOs received and sent, backlog). A station missing from the table is not linked: check its mode, the masters list and the key.
- **Outside contests**: nothing special; each station shares its QSOs under the club callsigns (« Partager avec le réseau » setting) and keeps those of its members' personal callsigns.
- **Corrections and deletions**: they go to all stations; the rights (« Who can edit or delete a QSO », 14.2) are applied by the server where they are made.
- **Online logs**: LoTW, Club Log, eQSL, QRZ synchronisations from remote.op0p.be (it has the QSOs of all stations); the LoTW Agent connects to remote.op0p.be. If remote.op0p.be is stopped, uploads wait for its return.

| Setting (Logbooks → Synchronisation ▾ → 🌐 Réseau, administrators) | What it does |
|---|---|
| **Mode** | **Hors réseau** (default): the station works alone. **Poste**: to choose on **each remote station** (the Remote Station server installed next to its TRX, e.g. at ON4LUC's): it sends its QSOs to the shared log and gets its serial numbers from the master. **Maître**: only on remote.op0p.be and secours.op0p.be. In short: remote.op0p.be and secours.op0p.be = Maître; all other stations of the network = Poste. |
| **Name** | Name of this server in the network: REMOTE, SECOURS, ON4LUC-1… |
| **Address of this server** | Masters only: remote.op0p.be, secours.op0p.be. |
| **Masters** | By priority, one per line, **the same list everywhere**: remote.op0p.be then secours.op0p.be. |
| **Network key** | At least 16 characters, the same everywhere; never shown nor sent (checked by computation on both sides). Give it to the stations by a safe means. |
| **Share with the network** | Stations only. **Only QSOs under the club callsigns** (default; the list comes from the master: ON5VL, OR0L…): QSOs made under the member's personal callsign stay in their station's logbook only. **Only contest QSOs**: all those with a contest. **All QSOs** of this station. |
| **Also send the QSOs since** | A station joining the network: its QSOs already made are not sent, except those since this date (e.g. if activation was forgotten at the start of a contest). |

**State** (bottom of the screen): master **ACTIF** (active) or **en attente** (waiting), open links (server, since, last message, QSOs received / sent, backlog: 0 = up to date) and latest events. The « received / sent » figures also count corrections and deletions, and each server sends back what it receives (the other ignores it): it is not a duplicate. Avoid clicking Save on the master during a contest: it goes back to waiting for 40 s.

**Automatic takeover**: if remote.op0p.be has not answered for 30 s, secours.op0p.be becomes **ACTIF** and the stations reconnect to it by themselves; when remote.op0p.be returns, the backup sends it the QSOs made meanwhile, then hands back, and the stations come back. With no master reachable, a station carries on alone: its serial numbers are then **provisional** (orange « N° PROVISOIRE » message) — to check after the contest.

**Multi-station contest**:

1. **Before**: same version everywhere; each station in **Poste** mode, « relié à REMOTE (actif) »; the **same TX CALL** everywhere (e.g. OR0L); the **same contest** chosen in the RTTY, CW or SSB page; the series reset to 1 **once**, from one station only (applies to all); automatic upload to LoTW / Club Log / QRZ / eQSL turned off if you don't want live uploads (⚙ Configuration → CLUBLOG, eQSL, LoTW, QRZ tabs → untick « Télécharger automatiquement… », on each server).
2. **During**: everyone operates on their TRX; numbers come from the master (never the same twice); each QSO goes at once to the master then to all stations: each station's contest log shows the QSOs of all (shared points, multipliers, dupes).
3. **After**: master's Network screen, all stations at 0 backlog; Cabrillo from the large logbook of remote.op0p.be (TX CALL = OR0L, Contest column filter, Import/Export ▾ → Vue affichée (Cabrillo)); LoTW / Club Log uploads in batch (Synchronisation ▾), then automatic upload ticked again.

Automatic upload to online logs only leaves from the server where the QSO was logged: QSOs copied from another station are not sent again.

**Versions**: update remote.op0p.be (🔔 Mise à jour); **secours.op0p.be follows by itself** the master's version within a minute (only while waiting, never while replacing it). Stations never update by themselves (no forced restart during a contest): the master's Network screen shows in orange those with an older version, and their administrators get a message; they update with 🔔 Mise à jour, outside contests.

<a id="clavier"></a>
## 15. Keyboard shortcuts

| Key | Action |
|---|---|
| `Space` (hold) | PTT; in FT8 / FT4 / FT2, stops automatic transmission. Also works from a separate window. |
| `W` (hold) | TXW: listen on the transmit frequency (SPLIT). |
| `↑` `↓` | Frequency ± one step (the one on the Step row). |
| `F12` | **Save the QSO to the logbook** (since 0.43.14): when the « Enregistrer le QSO » or « QSO terminé » window is open, or when the logbook QSO form (QSO details, TRX SSB page) holds a callsign — like the save button. Otherwise F12 keeps its role (F12 macro in RTTY / CW). |
| `F1` … `F12` | Macros in the RTTY and CW tabs (`F1`…`F8` in JTTY). |
| `Ctrl` + `Enter` / `Enter` | Transmit the typed text in RTTY and CW / in JTTY. |
| `Esc` | Stop the current RTTY, JTTY or CW transmission. |
| `Enter` (logbook form) | Save the QSO. |
| `Shift` + mouse wheel | On the RIT / XIT value: offset in 100 Hz steps. On the RTTY waterfall: VFO ± 10 Hz per notch. |
| `Esc` (menus) | Closes the open menu: Operators, club TRX, DX Cluster, dashboard size. |
| `Enter` (chat) | Sends the message to the connected members. |
| `Ctrl` + `F5` | Reload the page after an update. |

These keys are ignored while you are typing in a text field.

<a id="problemes"></a>
## 16. Common problems

| Symptom | Likely cause and solution |
|---|---|
| Odd display, a button does not respond after an update | Old version in memory: `Ctrl` + `F5`. |
| « … : pas disponible sur le Yaesu FTDX10 » (… : not available on the Yaesu FTDX10, or another TRX) | This TRX model does not have this function, or does not allow it over CAT (e.g. dual receive on the FTDX10 or the IC-7300, which have a single receiver). Nothing is sent to the TRX. Missing functions are often hidden too. |
| « … : pas disponible à distance » (… : not available remotely) | The TRX has this function, but it is set at the club, on the TRX (SET menus, SD card, automatic SWR measurement…). |
| « Ce navigateur n'est ni Chrome ni Edge » (this browser is neither Chrome nor Edge) | Open the page in Google Chrome or Microsoft Edge. |
| Serveur lamp red | Your internet connection is down; the page reconnects by itself when it comes back. |
| « Station hors ligne » (station offline) | The Station page on the club PC is closed or the PC has lost internet: tell a club manager. |
| No sound, empty waterfall, « La page Station n'envoie pas la BF » (the Station page is not sending audio) | At the club, the Station page must have audio enabled and the right sound input (section 18). At home, check your PC volume and the Volume slider. |
| Commands greyed out, « Prenez la main… » | You do not have control: `Prendre la main` or `Demander la main` (request control). |
| Nothing decoded in FT8 / RTTY… | Check the TRX mode (DATA-U; CW for CW), the frequency (↺ button), SQUELCH at 0, and DUAL RX off. The Synchro tab shows whether audio is arriving. |
| My FT8 answer goes out one period too late | The click came too late (more than 2 s into the next period). Click as soon as the decode appears. If it happens often, look at the "Décodages" box in the Synchro tab. |
| PTT refused | The message gives the reason: outside the authorised bands, SWR (do a TUNE), transmitting not enabled, listener callsign, maximum duration, TXW held… |
| The TX badge is red although I am not transmitting | Normal: dark red = transmit VFO. An actual transmission shows red frequency digits and a bright red TX badge. |
| Clicking ATT / IPO of the other VFO: the TRX changes side for a moment | Normal on the FTX-1: these settings can only be made on the active side; the TRX goes there for 2 to 3 s, without transmitting, then comes back. |
| « TUNE sans accord » (TUNE without a match), transmitting blocked on the band | The antenna cannot be matched on that frequency: do another TUNE, try the other antenna or another band, and tell a station manager. |
| A separate window does not open | Allow pop-up windows for remote.op0p.be (icon at the right of the address bar). |
| Name and QTH not filled in | The QRZ.com account is not set up, or the station is not on QRZ.com: type them in by hand. |
| Synchronisation: « non configuré » (not configured) | No credentials for that TX call: complete the « Identifiants … » box in the synchronisation window (14.4). |
| « Passage MAIN ↔ SUB refusé en réception simple » (MAIN ↔ SUB switching refused in single receive) | Normal on the FTX-1: in single receive, switching to SUB from the dashboard keyed it (seen at the club). On HF it only receives one side at a time: to listen to the VFO B frequency, use `A ⇄ B`. VFO B can still be tuned (mouse wheel, arrows, bands). |
| No more audio, silent waterfall (only a hum at the far left), « Plus de son du TRX » alert | The TRX USB sound card has frozen. A station manager clicks `Relancer la carte son` (dashboard alert or TRX menu); if that is not enough, switch the TRX off and on at the club (section 18). |
| BW greyed, « NARROW ✕ » instead of the width | NARROW is on for that side: click `NARROW ✕` or the NAR badge of the VFO display. |
| A badge (NB, ATT…) goes back to its previous state by itself | The TRX refused the setting (no effect in this mode, or inactive side): read the message under the bands. |
| DX Cluster green, but a click on a spot does nothing | The cluster is open, but you do not have control: take control so that its spots tune the TRX. |
| « Passage MAIN ↔ SUB par le dashboard désactivé » (MAIN ↔ SUB switching from the dashboard disabled) | An administrator has set `ftx1SubCat` to `false` in `config.json`: MAIN / SUB from the front panel only. |

<a id="admin"></a>
## 17. For administrators

A click on the `● Station` lamp opens the **TRX du club** (club TRX) menu:

| Command | What it does |
|---|---|
| Name of a TRX (FTX-1, FTDX10, FTDX101D / MP, IC-7300) | Switches to that TRX, after confirmation. The station restarts for a few seconds and control is kept. The TRX must be connected to the club PC and its port chosen once on the Station page. Not possible during a transmission. |
| `↻ Recharger la page Station` (reload the Station page) | Reloads the Station page on the club PC remotely (new version, page stuck…). The station is back within about ten seconds. |
| `🔊 Relancer la carte son du TRX` (restart the TRX sound card) | Only for ON6DP and ON4LUC (`stationEditors`). Restarts the TRX USB sound card on the club PC when the audio no longer comes through (section 18). Asks for confirmation; refused while transmitting. The result shows under the bands (« Carte son du TRX : … redémarré ; audio relancé »). |
| `⌨ Lecture CAT…` (CAT read) | Diagnostics: reads a raw value from the TRX (read only, list of allowed commands). Several reads on one line (« VS;FT;ST; »); `Effacer` (clear) empties the window. |

Administrators also have access to the logbook Synchronisation menu (14.4 and 14.5), to the export of every TX call, and can take back control (section 6). They can save the **club setting** of the TRX equaliser (`TRX EQ` button) and open the **statistics** page (📊 STATS button). Management of members, passwords and the server is described in the **Administrator guide** (`ADMIN-GUIDE.md`, project repository; also in Dutch, `BEHEERDERSGIDS.md`, and German, `ADMINISTRATOR-HANDBUCH.md`; French original `GUIDE-ADMINISTRATEUR.md`).

<a id="club"></a>
## 18. The station PC (Station page)

> [!WARNING]
> **The Station page must stay open at all times** on the club PC: it links the transceiver to the server (CAT through the serial / USB port, audio both ways, PTT released if the link is lost). Closed, the remote station is **offline for everyone** (no transceiver control, no audio, no transmission). The logbook, synchronisations (LoTW, Club Log, QRZ, eQSL), confirmations and the cluster keep running on the server.
> - The installer (club PC kit) starts it **with Windows**: after a power cut or a restart it comes back by itself; the token is asked only once.
> - Club PC **without sleep** (Windows, screen, USB): a page put to sleep is reported as « mise en pause » (paused) in the log and SYNCHRO.
> - After an update that asks for it: **Ctrl+F5** in the page, without closing it.
> - For administrators only; members do not need it (the dashboard is enough, from home).

For club managers. The PC connected to the TRX opens **https://remote.op0p.be/station** in Chrome (Web Serial). On Windows 10 / 11, the **RemoteStation-Setup** installer does everything needed: « Remote Station - Page Station » shortcut (Chrome with the right settings), start with Windows, no sleep; it can also install the server itself on that PC (see LISEZMOI-WINDOWS).

The Station page is **reserved for administrators**: the first time it is opened on a PC, log in with the callsign and password of an administrator. That PC then stays authorised for one year (renewed each time the page is opened), until « Se déconnecter » (log out). A non-administrator member is refused. The club PC's browser, which keeps the station token, also logs back in by itself.

🔒 The **Jeton de la station** (station token), **Vitesse (bps)** (speed) and **Bits de stop** (stop bits) fields are **locked**, to avoid mistakes. Only **ON6DP** and **ON4LUC**, logged in to the Station page with their callsign and password, can change them: « Se déconnecter » (log out) at the top of the page, then log in again with that callsign. The list is set in `config.json` (`stationEditors`). Choosing the model, port and audio remains free.

**FTDX101D / MP**: USB audio in stereo (MAIN receiver on the left, SUB on the right). In dual receive (DUAL RX), the Station page sends both channels: in RTTY, decoder B reads the SUB receiver, with its own waterfall to the right of A's; listening gets the mix of both, as in headphones. In single receive, one waterfall, as on the other transceivers.

1. The **station token** is fetched from the server automatically as soon as an administrator is logged in to the page (nothing to copy). Choose the TRX **model** and its **CAT port** (the first time). FTDX10 and FTDX101: **CAT RTS** OFF in the TRX menu (otherwise the link drops every 2 s). FTX-1: the **Enhanced COM Port** (CAT-1), and on the TRX the **RPTT SELECT** and **PC KEYING** settings at OFF (factory default): transmission is controlled through CAT.
2. **Activer l'audio** (enable audio) and choose the TRX sound input ("USB Audio CODEC" or "USB Audio Device" depending on the TRX); the level bar must move. Pick the card itself, not « Par défaut - … » / « Communications - … »: those Windows entries switch to another card when another TRX is plugged in (the page replaces them with the real card anyway).
3. **Sortie son vers le TRX** (sound output to the TRX, for FT8 / FT4 / FT2, RTTY, JTTY transmission): the TRX's USB sound card ("Speakers (USB Audio CODEC)"…), chosen automatically when possible. Never the PC speakers. The TRX must take DATA modulation from USB (TRX menu). Set the **transmit level** so that ALC stays low. ALC limiter: the Station page **lowers that level by itself** as soon as ALC goes above **10 %** of the TRX's ALC zone during a digital transmission, and keeps the reached level for the following transmissions; it never goes back up by itself (`"digiAlcMax"` setting in `config.json`; `0` = no limiter). On the IC-7300 and IC-7760, the percentage is that of their meter's ALC zone (0 to 120 over CI-V), as on the TRX screen. Transmissions start on the server clock, even if the Windows clock is off.
4. Keep the Station page **alone in its window**; open the dashboard with its « Ouvrir le dashboard dans une autre fenêtre » (open the dashboard in another window) button.
5. Chrome → Settings → Performance: always keep remote.op0p.be active; Windows: sleep set to Never.

**Two TRX (or more) plugged into the same PC**, each on its own USB port: select each model once on the Station page, choose its CAT port and its sound card (input and output). The page remembers them **per model**. An administrator then switches from one to the other from the **STATION** menu of the dashboard (section 17): the Station page restarts with the other TRX and reopens its port and sound card within a few seconds. Never during a transmission.

### Station page controls

| Control / display | What it does |
|---|---|
| Administrateur: … `Se déconnecter` (log out) | Callsign logged in to the page. Logging out (after confirmation) closes the Station page: the station goes offline until an administrator logs in again. |
| `Ouvrir le dashboard dans une autre fenêtre` (open the dashboard in another window) | To operate from the club PC without touching the Station tab (typing another address in that tab cuts the station off). |
| **Serveur** (server) lamp | Link with remote.op0p.be; when it drops, new attempt after 1, 2, 4 then every 5 s. « Remplacée par une autre page Station » (replaced by another Station page): another page took over, this one steps back (« Enregistrer et reconnecter » to resume here). |
| **TRX** lamp and read-out line | CAT port open, TRX answering; frequency, mode and state read back. |
| `Choisir le port du TRX` (choose the TRX port) | Chrome's list of serial ports; choose the TRX one (FTX-1: Enhanced COM Port). The port is remembered **for each model**, from the USB identity of the cable (vendor, product, rank): when switching TRX remotely, the page finds the right port even if Windows renumbered the COM ports. **Sharing the TRX with the other programs of the club PC** (logbook, WSJT-X…): use **VSPE (Eterlogic) preferably**, below: the Station page then talks directly to the TRX and keeps all its functions (S-meter and meters, filters, DSP, menus, spectrum, fast keying). **DX Commander works too, but with fewer functions.** Installing the club PC in one go (0.43.96): in the zip "Télécharger l'assistant carte son" of the Station page, double-click **installer-poste-club.cmd** (VSPE, DX Commander, OmniRig if another program needs it, sound card helper, DX Commander relay, start with Windows, Start menu "Remote Station"); a program already installed: **P = skip** (keep the installed version) or **E = overwrite** (reinstall over it) — see the zip's read-me. **"DX Commander (DXLab)" model** (0.43.92): the Station page goes through DX Commander, which controls the TRX (any model it knows) and shares it with the other programs of the club PC, without VSPE. Needed: Commander running on the club PC, Commander's "TCP Network Service" with **"Accept commands"** ticked (base port 52000, commands on 52002), and the **DX Commander relay** (0.43.95: a program separate from the sound card helper, in the same zip "Télécharger l'assistant carte son" of the Station page: double-click **installer-poste-club.cmd** or **installer-dxcommander.cmd**; if an antivirus such as AVG blocks it, add an exception for C:\ProgramData\RemoteStation\rs-dxcommander.ps1). In the Station page settings: **TRX model = DX Commander**, TCP port (52002) and **power set on the TRX** (Commander does not pass it on: it is used to refuse transmission to operators whose licence is limited below), then "Se connecter à DX Commander". What goes through Commander: frequency, mode, PTT (FT8 / FT4, phone), so all digital modes through the sound card. What does not: S-meter and other meters, filters, DSP, menus, power setting, tuner, TRX spectrum, VFO B, SPLIT (off: on an FTX-1, Commander's split would key the SUB side). Safety: TRX keyed by another program → back to receive; no news from the Station page for 3 s while the TRX transmits → the relay itself sends receive to Commander. **Commander is not started by the Station page** (Chrome cannot start a program; the relay runs with the system account, a Commander started by it would be invisible): make it **start with Windows** — Windows key + R, `shell:startup`, Enter, and copy into this "Startup" folder a shortcut to DX Commander (or to DXLab Launcher, set to start Commander). The Station page retries by itself every 10 s: as soon as Commander is open, it connects. **Relay version 2** (0.43.96): with version 1, the TRX keyed up to 5 s after the start of the FT8 period and band changes were slow (every read waited for Commander, the keying order waited behind); the relay now reads Commander on its own and keying, frequency and mode go out at once. The Station page reports an old relay in its log: run **installer-poste-club.cmd** again. **DX Commander keying delay** (0.43.97, Station page settings, "Délai de DX Commander pour passer en émission", 800 ms by default): Commander takes a while to key the TRX; in FT8 / FT4 the keying order goes out that much earlier so the TRX transmits before the signal starts (+0.5 s after the start of the period). TRX keyed after the start of the period: increase; well before: decrease. **Commander sequences on the dashboard** (0.43.96): Station page, settings, "Séquences de Commander en boutons au tableau de bord", one per line `no. = name` (e.g. `3 = ATU`; number of Commander's "User-defined Controls", 1 to 32), then save. The dashboard then shows a **DX Commander** frame with these buttons, **only when the DX Commander model is selected** on the Station page; they are for the operator in control, never during transmission. Offer no sequence that transmits or changes the power: the server cannot check what it sends to the TRX. To keep all functions (meters, filters, spectrum) with a TRX known to the Remote Station, prefer sharing the port with VSPE below. **CAT port shared with other software** (0.43.91: logbook, DX Commander, WSJT-X… on the club PC) — **recommended**: with **VSPE** (Eterlogic), one **Splitter** per TRX, e.g. COM6 (IC-7300) → COM16, 17, 18, 19; the Station page takes one virtual port ("Eterlogic Virtual Serial Port (COM16)"), each other program its own (COM17…), **one program per port**. Pitfalls: the source port **speed** in the Splitter ("Settings") must match the TRX (IC-7300: 115200), otherwise the TRX does not answer (VSPE: "Envoyé" grows, "Reçu" stays at 0); on the IC-7300, leave "USB SEND" and "USB Keying" OFF (a program raising DTR / RTS would transmit); VSPE as administrator, configuration saved as autostart (File → Autostart). Chrome does not give the name of virtual ports: when reopening, the page tries the allowed virtual ports and keeps the one where this TRX answers (Icom: its CI-V address; Yaesu: same answer to "ID;" as when the port was chosen). The Station page safeguards only cover its own commands: another program on the shared port can send any command to the TRX. A TRX keyed by another program is put back to receive by the Station page (safety). IC-7300 spectrum data is sent to the other ports too: tick **"Not allowed to block read flow"** on the virtual ports of the other programs (not on the Station page one), otherwise a program that does not read its port can block everyone. **CW**: on the IC-7300, the Station page sends the text to the TRX keyer by CAT commands, which go through VSPE like the others (macros, text, dashboard keyer). DTR keying ("Port de manipulation CW (DTR)") through a virtual port is not recommended (delay and jitter); a club PC program keying by DTR would need "USB Keying (CW)" on DTR, and then any program raising DTR would transmit: leave it OFF. **OmniRig**: the Station page does not use it; if another club program needs it, give it its own VSPE virtual port (OmniRig and the Station page cannot open the same port). |
| `Libérer le port` (release the port) | Closes the CAT port (the TRX is no longer controlled) and forgets the automatic choice on the next load. |
| `Port de manipulation CW (DTR)…` (CW keying port, FTX-1) | Choose once the TRX **2nd USB port** (« Standard COM Port », not the CAT one). The page then keys the CW itself through the DTR line of that port, with exact dot and dash timing, instead of using the TRX keyer memory. During each CW transmission the TRX menu PC KEYING is set to DTR (and RPTT SELECT to OFF), then back to OFF at the end. The port is remembered and reopened automatically; `Ne plus manipuler par DTR` (stop DTR keying) goes back to the keyer memory. |
| `Tester sans radio (simulation)` (test without radio) | Virtual TRX to try the page and the dashboard without transmitting. |
| **Entrée son** (sound input) | The TRX sound card (section above). The « Par défaut » and « Communications » aliases are replaced by the real card. Sound input and output are remembered **for each TRX model**, like the port. |
| **Sortie son vers le TRX** (sound output to the TRX) + **Niveau d'émission** (transmit level) | Sound card receiving the digital transmit signal, and its level (1 to 100 %): set it so that ALC stays low. « — aucune — » (none): no digital transmission. |
| **Niveau phonie à distance** (remote phone level) | Level of the operators' voice (remote phone) sent through the same sound output: set it in SSB so that ALC barely moves. The TRX "modulation source" menu is switched to USB automatically during their transmissions, then put back (club microphone). |
| Level bar, audio state | The bar moves with the TRX audio; « Audio envoyé aux membres à l'écoute » (audio sent to listening members) or « Audio prêt (personne n'écoute…) » (audio ready, nobody listening). In orange: « Entrée son muette… » (silent input: frozen sound card). |
| `Activer l'audio` / `Arrêter l'audio` (start / stop audio) | Starts or stops the audio capture; remembered and restarted automatically when the page reloads. |
| `Relancer la carte son du TRX` (restart the TRX sound card) | Restarts the TRX USB sound card through the helper (below), then restarts the audio. Greyed if the helper is not installed. |
| « Assistant carte son : … » (sound card helper) | Running, or not installed (with the **Télécharger l'assistant carte son** download link). Checked every minute. |
| Card **Commutateur d'antennes** (antenna switch, 0.44.80) | External switch with up to 6 antennas (section below): type, number of antennas, names, « réception seule » (receive only), then `Enregistrer le commutateur` (save the switch); a status line and one test button per antenna. Can be set by any administrator of the Station page, even when connected with the token (« Administrateur : STATION »); no lock (0.44.81). |
| **Modèle du TRX** (TRX model) | FTX-1, FTDX10, FTDX101D / MP or IC-7300; administrators also change it remotely (section 17). |
| **Jeton de la station**, **Vitesse (bps)**, **Bits de stop** (token, speed, stop bits) | 🔒 Only ON6DP and ON4LUC can change them. Speed and stop bits must match the TRX CAT menu (38400 bps and 1 stop bit by default). |
| `Enregistrer et reconnecter` (save and reconnect) | Keeps the settings in this browser and restarts the link. |
| **Journal** (log) | Everything that happens: link, port, TRX, audio, transmissions, sound card restarts, remote requests (reload, TRX switch…). |

### Antenna switch (0.44.80)

Up to **6 antennas** on an external switch. The dashboard then shows, in the **Antenne** frame, one button per antenna for the operator in control. The server refuses a change during a transmission, blocks transmitting during the change and after a failed change, and refuses transmitting on an antenna marked « réception seule » (receive only). Each change is written in the activity log.

| Switch | Connection | Settings on the Station page |
|---|---|---|
| **USB relay board (LCUS, CH340)** | "LCUS" board with 2 to 8 relays on a USB port of the club PC. Driven by the Station page itself (Web Serial, 9600 bps), like the TRX port: no helper needed. | **Câblage des relais** (relay wiring): « 1 relais par antenne » (relay n puts antenna n in use; the new one first, then the others off) or « Code binaire sur les relais 1 à 3 » (BCD inputs of a switch: antenna 5 = relays 1 and 3). Then `Choisir le port de la carte relais…` (often "USB-SERIAL CH340", never the TRX port). When the board is plugged back or the PC restarts, the page puts the antenna in use back by itself. |
| **Network relay board** (Tasmota, ESP, Ethernet board…) | On the club network. Called by the **antenna helper** of the club PC. | **Address that chooses the antenna**, http:// with the IP address in digits and `{n}` (1 to 6) or `{i}` (0 to 5); Tasmota example: `http://192.168.1.50/cm?cmnd=Backlog%20Power0%200%3BPower{n}%201` (all relays off, then relay n). Optional: an address called just before (all off). |
| **4O3A Antenna Genius** (or a clone using its protocol) | On the club network, TCP port 9007. Through the **antenna helper**. | **IP address**, TCP port, **radio port** of the TRX (A or B). `Lire les noms de l'Antenna Genius` reads its antenna names. A choice sets the port to manual (`auto=0 source=MANUAL`) on the chosen antenna (RX and TX). Change refused if the Antenna Genius sees the TRX transmitting. A change made on site (or by its automatic mode) is read again about every 30 s and followed on the dashboard. |

**Antenna helper** (network relay board and Antenna Genius only): an https page can neither open a TCP connection nor call an http address on the local network; this small Windows program does it instead. It is in the zip "Télécharger l'assistant carte son": `installer-poste-club.cmd` (step 6) or `installer-antennes.cmd` → "Assistant antennes installé et en marche (version 1)". It only listens on this PC (`http://127.0.0.1:18097`), only obeys the Station page of remote.op0p.be and only reaches IPv4 addresses of the local network (10.x, 172.16 to 31.x, 192.168.x) written in digits. Log: `C:\ProgramData\RemoteStation\rs-antennes.log`; removal: `retirer-antennes.cmd`. If the antivirus blocks it: exception for `C:\ProgramData\RemoteStation\rs-antennes.ps1`.

The **rotator** (pointing a directional antenna) is not controlled yet.

### Frozen TRX sound card (no more audio)

The TRX's built-in USB sound card sometimes freezes silent: empty level bar on the Station page, silent waterfall (only a hum at the far left), nothing to listen to. After 45 s of silence with the TRX connected, the Station page shows it in orange, and so does the dashboard (under « Activer BF TRX », with a message to the station managers and to whoever has control).

- **Relancer la carte son du TRX** (restart the TRX sound card): button on the Station page, or, for ON6DP and ON4LUC, the « Relancer la carte son » button of the dashboard alert and the TRX menu (click the station lamp). The USB sound card is restarted on the club PC, like « Disable / Enable » in Device Manager; audio stops for about ten seconds, the TRX stays on, the CAT port is not touched. Refused while transmitting.
- Once, install the **sound card helper** on the club PC: « Télécharger l'assistant carte son » link on the Station page (while it is not installed), unzip, double-click `installer-poste-club.cmd` (the whole club PC in one go, 0.43.96) or `installer-carte-son.cmd` (the helper alone) and accept the administrator prompt. It starts with Windows, listens only on the PC itself (127.0.0.1:18099) and only obeys the remote.op0p.be Station page. The first time, Chrome may ask for access to « local network devices »: Allow. The Station page shows « Assistant carte son : en marche ».
- **Automatic restart**: with the assistant installed, the Station page restarts the sound card by itself after 45 s of silence (receive only, never while transmitting), at most once every 10 minutes.
- **Assistant version 2**: at every Windows start it also turns off **USB power saving** (USB selective suspend, and "Allow the computer to turn off this device" on USB hubs and USB sound cards), a frequent cause of a frozen sound card. Run `installer-carte-son.cmd` once more to upgrade from version 1.
- **Assistant version 3** (0.37.175): when Windows puts the TRX sound card **in error** ("USB Composite Device" in error, "USB Audio CODEC" gone from Device Manager), a simple restart is not enough: the assistant **removes it and has Windows detect it again** (like "Uninstall" then "Scan for hardware changes"). It **watches** this sound card itself every 20 s, even with the Station page closed, and repairs it on its own (at most once every 5 min). The "Assistant carte son" line of the Station page shows the TRX sound card state and the last repair. To upgrade to version 3: download the assistant again and run `installer-carte-son.cmd` once.
- **Assistant version 4** (0.37.187): also sets the **Windows clock** to the millisecond, like NetTime (Windows Time service set on be.pool.ntp.org, europe.pool.ntp.org and time.cloudflare.com, polled every 1 to 4 minutes), at start-up, every hour and on request (Synchro tab, `⟳ Mettre à l'heure`). The "Assistant carte son" line of the Station page shows the measured offset. Uninstall NetTime from the club PC to avoid two competing settings.
- **Never another sound card instead of the TRX's**: if the TRX sound card has vanished from Windows, the Station page no longer takes the PC sound ("Stereo mix", Realtek speakers…) instead; it shows the "TRX sound card missing" alert, asks the assistant to repair it and restarts on its own as soon as the card is back. A TRX audio output that disappears is closed (digital transmission refused) instead of playing through the PC speakers. Choosing a PC sound card by hand shows a warning.
- If the restart is not enough: switch the TRX off and on (the FTX-1 cannot be switched on by CAT).
- **Assistant version 6** (0.43.80): the Windows time setting **steps directly** to the right time (like NetTime), checked every 15 minutes, corrected from 20 ms. To install: Station page → assistant download link → unzip → double-click `installer-carte-son.cmd` (it replaces the old one). Then uninstall NetTime.

Server installation and settings: see the Administrator guide, `ADMIN-GUIDE.md` (project repository).

<a id="installer"></a>
## 19. Installing Remote Station (Windows or Linux)

For another club, a personal station or a backup server. The program is the same; two ways to install it:

|  | Linux server (VPS or PC) | Windows 10 / 11 PC |
|---|---|---|
| **For whom** | **Recommended for a club**: reachable from anywhere over HTTPS, always on | Single station, no VPS, on the PC next to the TRX |
| **File** | `remote-station-X.Y.Z.tar.gz` | `RemoteStation-Setup-X.Y.Z.exe` |
| **Updates** | 🔔 button of the dashboard (administrator) | Run a newer installer (settings, accounts and log kept); the 🔔 shows the new version but does not install it |
| **HTTPS** | Let's Encrypt certificate installed automatically | Needed for internet access (certificate or tunnel) |

Files are downloaded from GitHub: repository **on6dp/Ultimate-Remote**, folder **releases** (the table shows for each version whether a Windows installer exists, with SHA-256 checksums).

### Linux: which version?

- **Debian 12 or 13**, or **Ubuntu 22.04 or 24.04 LTS**, **64-bit Intel / AMD (x86-64)**: VPS or PC. These are the systems the install script is made for (it uses `apt`).
- **Node.js**: installed by the script (version 22 if the system one is too old). Node.js **22.13 or later** for the SQLite log database.
- A **site name** (DNS A record, e.g. remote.myclub.be) already pointing to the server: HTTPS is required for the serial port and microphone in Chrome.
- **Raspberry Pi and other ARM**: not recommended. The server starts, but without the native programs: FT8 / FT4 with the fallback decoder (less sensitive), no JT65, JTTY or digital SSTV (DRM).

### Linux: installation

1. Copy the archive `remote-station-X.Y.Z.tar.gz` to the server, into your home folder (WinSCP from Windows).
2. In a terminal (PuTTY), one command at a time: `sudo tar -xzf ~/remote-station-X.Y.Z.tar.gz -C /opt` `sudo bash /opt/remote-station/deploy/install.sh --domaine remote.myclub.be --email you@example.be --admin YOURCALL --sauvegarde 03:30`
3. The script installs Node.js, nginx and the HTTPS certificate, creates the service, the station token (never shown), the first administrator (password asked) and the daily backup, then checks that the server answers.
4. Open **https://remote.myclub.be**, log in, then set the club name, station callsign and locator (administrators' guide, section 5).

Run again on an existing server, the script just updates and deletes nothing. Afterwards, updates are done with the 🔔.

### Windows 10 / 11: installation

- **Windows 10 or 11, 64-bit**. Double-click `RemoteStation-Setup-X.Y.Z.exe` and accept the administrator prompt. Windows may show "Windows protected your PC" (unsigned installer): **More info** → **Run anyway**.
- Tick the parts you want:
   - **Club PC**: Station page and dashboard shortcuts, Station page at Windows start-up, no sleep (section 18);
   - **Remote Station server**: only without a VPS. Windows service on port 9000; **Node.js 20 or later** needed (the installer offers to install it; 22.13 or later recommended). On this PC: **http://localhost:9000**. From the internet: forward the router port and use HTTPS (certificate in `config.json` or a tunnel, e.g. Cloudflare Tunnel);
   - **LoTW agent**: on the PC that has TQSL and the LoTW certificate (section 14.4). Before: the certificate and a **station location** for each callsign in TQSL. After: logbook → Synchronisation ▾ → Synchronisation LoTW… → the blue box **"LoTW pour …: ce qu'il faut"** shows what is ready (✓) and what is missing (✗). No Agent: uploading with TQSL by hand or via QRZ.com still works, and the logbook still sees ✓ and ★ (LoTW website login).
- Start menu → **Remote Station**: add a member, station token, configuration, restart the server, logs.
- Details: file `LISEZMOI-WINDOWS.txt` installed with the program.

**What works under Windows**: everything, as under Linux (FT8 with the WSJT-X engine, JT65, JTTY, analog SSTV). **Digital SSTV (DRM)**: since 0.43.63, with a Windows installer of that version or later; otherwise the `Numérique` button of the SSTV tab is greyed out.
