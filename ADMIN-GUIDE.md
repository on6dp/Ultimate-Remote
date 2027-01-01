# ULTIMATE REMOTE — administrator guide

*[Français](GUIDE-ADMINISTRATEUR.md) (original, reference) · English · [Nederlands](BEHEERDERSGIDS.md) · [Deutsch](ADMINISTRATOR-HANDBUCH.md)*

This guide is for the people who run Ultimate Remote: the server (VPS), the club PC and the members' accounts.
Members have the **user manual** ([USER-MANUAL.md](USER-MANUAL.md), also in the dashboard, **HELP** button).

**Version described: 0.44.92.** The full history is in [CHANGELOG.md](CHANGELOG.md) (in French).

---

## Contents

1. [Overview](#1-overview)
2. [Roles and rights](#2-roles-and-rights)
3. [Updating the server](#3-updating-the-server)
4. [Managing members](#4-managing-members)
5. [Server settings (config.json)](#5-server-settings-configjson)
6. [The club PC and the Station page](#6-the-club-pc-and-the-station-page)
7. [Station token](#7-station-token)
8. [Transmitting: authorisation and safeguards](#8-transmitting-authorisation-and-safeguards)
9. [Remote phone and equalisers](#9-remote-phone-and-equalisers)
10. [AUTO MODE and sideband](#10-auto-mode-and-sideband)
11. [Logbook and online logs](#11-logbook-and-online-logs)
12. [Usage statistics](#12-usage-statistics)
13. [Monitoring the server](#13-monitoring-the-server)
14. [Backing up and restoring](#14-backing-up-and-restoring)
15. [Secret files](#15-secret-files)
16. [Common problems](#16-common-problems)
17. [Full installation of a new server](#17-full-installation-of-a-new-server)

---

## 1. Overview

```
 TRX ──USB──► club PC (Chrome, /station page) ──internet──► VPS remote.op0p.be ◄── members (browser)
```

| Part | Where | Role |
|---|---|---|
| **Server** | VPS VEX `57.131.159.97`, folder `/opt/remote-station`, service `remote-station` (local port 9000, behind nginx) | Accounts, control, PTT and safeguards, digital-mode decoding, logbook, statistics |
| **Station page** | Club PC, https://remote.op0p.be/station in Chrome or Edge | Drives the TRX over the USB port (Web Serial), sends the audio to the server, plays the transmit signals and the operators' voice to the TRX |
| **Dashboard** | https://remote.op0p.be, each member's browser | TRX front panel, listening, digital modes, remote phone, logbook |

- The club PC **connects out to** the VPS: no port to open at the club (Starlink's CGNAT is no problem).
- The server uses **no npm package**: Node.js only.
- Supported transceivers: **Yaesu FTX-1**, **FTDX10**, **FT-710** (on trial), **FTDX101D / MP**, **FTDX5000** (on trial), **Icom IC-7300**, **Icom IC-7760** (on trial). Only one is in service at a time, but several can stay connected to the club PC.

---

## 2. Roles and rights

| Role | Who | What they can do in addition |
|---|---|---|
| **Member** | anyone holding an amateur radio callsign, from any country, with an account created by an administrator | Operate when in control, listen, transmit within the licence of their country, logbook (their QSOs) |
| **Member without transmit** | account created with `--no-tx` | Listening and settings only |
| **Listener** | ONL… callsign | Never transmits, no TUNE, no power setting |
| **Administrator** | account created with `--admin` | Station page (club PC), taking back control, switching TRX remotely, reloading the Station page, CAT reading, online logbook synchronisation, club setting of the TRX equaliser, FTX-1 menus (RADIO / CW / OPERATION / DISPLAY / EXTENSION / APRS SETTING, APRS BEACON), setting the FTX-1 clock, statistics (/stats) |
| **Station manager** | `stationEditors` (ON6DP, ON4LUC) | Change the token, the speed and the stop bits of the Station page; restart the TRX sound card remotely |

**Licence limits**: each operator transmits within the licence of their country, and the station manager makes sure of it when creating accounts. On top of that, the server applies automatic limits by prefix, set in `config.json` (`powerRules`, `licenceBands`, `rxOnlyPrefixes`); they are ready for Belgian licences: ON2 100 W, ON3 25 W and the bands of the basic licence (80, 40, 30, 20, 15, 10 m, 2 m, 70 cm), ONL never transmits.

---

## 3. Updating the server

### From the dashboard: "🔔 Update" button (from 0.39.15)

Every 30 minutes the server checks GitHub (github.com/on6dp/Ultimate-Remote, public repository) for a newer published version. If there is one, **administrators** see a yellow **🔔 Update X.Y.Z** button at the top right of the dashboard: the bell moves and rings (a "ding-dong") when it appears — if the browser blocks sound before the first click, it rings at the first click in the page.

1. Click the button: version in service → new version, and the list of what is new.
2. **Install now** → confirm. The VPS downloads the official package from GitHub, **checks its SHA-256 fingerprint**, unpacks it into `/opt` and runs `install.sh` (as by hand). The station is down for **about one minute**; all connected members are warned.
3. During the installation the button turns blue ⏳ with the current step; on failure, red ⚠ with the reason (**Retry** button).
4. On reconnection the dashboard shows "✓ Ultimate Remote X.Y.Z installed: reload the page (Ctrl+F5)".

- **The very first time**, the update must be done **by hand** (below): `install.sh` is what sets up the update program. Until it is in place, the button's panel shows the commands to type.
- Security: the Ultimate Remote server (user `remotestation`) only writes the wanted version number into `/opt/remote-station/update/request`. A separate root service (`remote-station-update.path` / `.service`, program `/usr/local/sbin/remote-station-update`, which the service cannot change) downloads from the GitHub address fixed in that program, checks and installs. The server has no administrator rights on the VPS.
- Log of each update: `sudo tail -40 /var/log/remote-station-update.log`.
- Turn the check off: `"updateCheck": false` in `config.json`.
- Internet access used by the server: raw.githubusercontent.com (versions), www.hamqsl.com (propagation, every 30 min, Propagation box of the SSB page).
- The test instance (test.op0p.be) is brought to the same version by `install.sh`, as before.

### By hand

Each version is delivered as an archive `remote-station-X.Y.Z.tar.gz` ([releases/](releases/README.md) folder of the GitHub repository, with its SHA-256 fingerprints).

1. Copy the archive to `/home/on6dp` with **WinSCP** (delete older archives to avoid mistakes).
2. In **PuTTY**, one command at a time:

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

**Or, in a single command after unpacking** (from 0.28.0): `install.sh` resets the rights, updates the service if needed, restarts and checks that the server answers:

```bash
sudo bash /opt/remote-station/deploy/install.sh
```

3. **Ctrl+F5** on the dashboard. The club's Station page reloads **by itself** when the server has changed version (except during a transmission); otherwise an administrator clicks the dashboard's **STATION** lamp → "↻ Reload the Station page".

- The `chown` is **mandatory** after each unpacking, otherwise `adduser.js` answers "permission denied".
- The update keeps the accounts, the configuration, the logbook, the logs, the macros, the microphone profiles and the SSTV images.
- If the old design is still shown after an update: first delete `public` and `lib`, then unpack again:
  `sudo rm -rf /opt/remote-station/public /opt/remote-station/lib`.

---

### Test instance (test.op0p.be)

A 2nd server on the same VPS, independent from the club's: folder `/opt/remote-station-test`, service `remote-station-test`, port 9001, its own site. It is used to try a TRX ("Test without radio (simulation)" button of its Station page, or a beta tester's real TRX connected at home) **without touching the club station**.

1. At the domain's registrar (op0p.be): **A** record `test` → IP address of the VPS (the same as `remote`).
2. On the VPS, once the DNS is in place:
   ```
   sudo bash /opt/remote-station/deploy/install-test.sh --domaine test.op0p.be --email your@address
   ```
3. From then on, each update of the club server (`install.sh`) also brings the test instance to the same version (its data kept).

- Taken from the club server **only once**, at creation: `config.json` (name "TEST · …", port 9001, **new station token**) and `users.json` (same accounts and passwords). Nothing goes back to the club server.
- On the test instance: separate test logbook, no online logs, **no PSK Reporter**, **no spot sent to the DX cluster** (`clusterSpot: false`; spots are read under the station callsign followed by -8, so as not to disturb the -7 link of the main server).
- Trying without a TRX: `https://test.op0p.be/station` → choose the TRX (e.g. Yaesu FTDX5000) → **Test without radio (simulation)**; then `https://test.op0p.be/ftdx5000` or the dashboard in another tab.
- Beta tester with their own TRX: they open `https://test.op0p.be/station` at home (an administrator account is needed for the Station page), choose their TRX and their port.
- Log: `sudo journalctl -u remote-station-test -f` · stopping and removing the service: `sudo bash /opt/remote-station/deploy/install-test.sh --retirer` (the folder stays).

## 4. Managing members

The commands are run in PuTTY with `sudo`. The full path lets you type them from any folder.

| Action | Command |
|---|---|
| Add a member (or change their password) | `sudo -u remotestation node /opt/remote-station/adduser.js ON4XXX` |
| Add an administrator | `sudo -u remotestation node /opt/remote-station/adduser.js ON4XXX --admin` |
| Member without transmit | `sudo -u remotestation node /opt/remote-station/adduser.js ON4XXX --no-tx` |
| Delete a member | `sudo -u remotestation node /opt/remote-station/adduser.js --del ON4XXX` |
| List the members (rights, disabled, end dates) | `sudo -u remotestation node /opt/remote-station/adduser.js --list` |
| A member's other personal callsigns (ON6DP may also transmit as OP0P) | `sudo -u remotestation node /opt/remote-station/adduser.js --indicatifs ON6DP OP0P` (no callsign after their own: removed); the member reconnects (F5) |
| **Disable** a member (membership not renewed) | `sudo -u remotestation node /opt/remote-station/adduser.js --disable ON4XXX` |
| **Enable** them again | `sudo -u remotestation node /opt/remote-station/adduser.js --enable ON4XXX` |
| Access **until a date** (inclusive) | `sudo -u remotestation node /opt/remote-station/adduser.js --until ON4XXX 2027-03-31` |
| Remove the end date | `sudo -u remotestation node /opt/remote-station/adduser.js --until ON4XXX` |
| Same end date for **everyone** (except administrators) | `sudo -u remotestation node /opt/remote-station/adduser.js --until-all 2027-03-31` |

- The password is **asked twice** and is not shown while typing (normal). At least 8 characters.
- The account is active immediately, without a restart. Running the command again on an existing account **replaces its password**.
- Give the password to the member **in private** (in person, personal message), never in a group.

**Membership of the LGE section.** A member who does not renew is **disabled** (`--disable`) rather than deleted: their account, QSOs and statistics remain, and `--enable` restores it. With an **end date** (`--until`, or `--until-all` at the start of the year), access stops by itself the next day; just move the date when they renew. The member sees "Account … disabled / expired on …" (only with the right password), and an open session is closed within 30 seconds.

**Creating several accounts at once** (one callsign per line in `membres.txt`, copied to `/home/on6dp`):

```bash
sudo install -m 644 /home/on6dp/membres.txt /tmp/membres.txt
```
```bash
cd /opt/remote-station && sudo -u remotestation node importusers.js /tmp/membres.txt
```
```bash
sudo mv /opt/remote-station/comptes-*.csv /home/on6dp/ && sudo chown on6dp: /home/on6dp/comptes-*.csv
```

The file `comptes-YYYY-MM-DD.csv` contains the generated passwords: give them to the members, then **delete the file** from the VPS and from your PC. Existing accounts are not changed (option `--reset` to give them a new password).

**One account on two PCs**: the new connection replaces the old one (the first is cut off). Everyone must have their own account.

---

## 5. Server settings (config.json)

File `/opt/remote-station/config.json`. Edit it with `sudo nano /opt/remote-station/config.json`, then:

```bash
sudo systemctl restart remote-station
```

| Setting | Default | Role |
|---|---|---|
| `clubName`, `stationCall` | — | Page title (e.g. "My radio club", "ON4ABC / OR4ABC") |
| `digiCall`, `stationGrid` | e.g. ON4ABC, JO20 | Callsign and locator for the digital modes |
| `clubCalls` | e.g. ON4ABC, OR4ABC | Club callsigns offered in "TX call" |
| `allowTx` | `false` | Allows transmitting (section 8) |
| `txRanges` | IARU Region 1 | Allowed transmit ranges (Hz) |
| `maxTxSeconds` | 120 | Maximum length of a transmission |
| `remoteVoice` | `true` | Remote phone (section 9). `false`: PTT keeps the club microphone |
| `bandPlan` | `true` | AUTO MODE, IARU Region 1 band plan (section 10) |
| `refData` | `true` | Download of the IOTA / WWFF / POTA / BOTA / LLOTA / SOTA lists for the logbook (section 11). `false`: no download, the reference boxes can still be filled by hand |
| `sdrAnt` | 2 | TRX antenna (ANT n) that is also the RX888's: the SDR page switches to the RX888 by itself when the selected receiver is on this antenna (section 6, "SDR page and SDR agent") |
| `autoSideband` | `true` | LSB below 10 MHz, USB above, on band change (section 10) |
| `controlIdleMinutes` / `sessionIdleMinutes` | 15 / 15 | Control released / member disconnected after this time without action |
| `idleExempt` | ON6DP, ON4LUC and the station callsign | Never disconnected for inactivity (control is released anyway) |
| `rememberDays` | 7 | Days a browser stays logged in |
| `controlMaxMinutes`, `controlWarnSeconds`, `controlAskMinutes` | 45 min, 120 s, 15 min | Fairness: control goes to the member who asked for it after 45 min (warning 2 min before, never during a transmission); 0 = no limit |
| `licenceBands` | ON3: 80, 40, 30, 20, 15, 10 m, 2 m, 70 cm | Bands allowed for transmitting, by start of callsign |
| `powerRules`, `defaultMaxWatts` | ON2 100 W, ON3 25 W, otherwise 1500 W | Maximum power by callsign |
| `rxOnlyPrefixes` | ONL | Listen-only callsigns |
| `onlyPrefixes` | (empty) | Login: empty = any amateur callsign in the world (ITU format and prefix of a DXCC country in `cty.dat`) and Belgian ONL… listeners; a list (e.g. `["ON","OO","OP","OQ","OR","OS","OT"]`) restricts again to these prefixes. The old `allowedPrefixes` is no longer read (0.44.49) |
| `allowedCalls` | (empty) | Exceptions: special callsigns outside the format, allowed by name (`node adduser.js XX1XX --exception`, then restart the service); an identifier without a digit (HELLO, ADMIN…) is still refused |
| `maxSwr`, `swrHoldMs` | 2.5, 700 ms | Transmission cut on high SWR (0 = no protection) |
| `tunerAuto` | `true` | Tuner switched back on at each HF / 6 m band change |
| `txSilenceSeconds`, `txHardMaxSeconds` | 120, 300 | Station page watchdog (TRX transmitting without modulation / continuously); in digital modes (DATA, RTTY, PSK), at most 20 s without modulation (`txSilenceDigiMs`) |
| `digiAlcMax` | 10 | ALC limiter for digital transmissions (% of the TRX ALC zone; Icom: 0 to 120 in CI-V = 100 %); 0 = none |
| `ftxWatchdogMinutes` | 6 | Stops an FT8 / FT4 / FT2 sequence with no answer |
| `stationEditors` | ON6DP, ON4LUC | Station managers (section 2) |
| `stationTz` | Europe/Brussels | Time zone of the statistics |
| `clusterHost`, `clusterPort`, `clusterCall`, `clusterCmds` | op0p.be, 8000 | DX cluster for the band map; empty `clusterHost` = no cluster. Operators' spots ("Spot cluster" box when logging) go through a short link to the same cluster under the callsign of their account (not `clusterCall` nor the TX call); `spot` journal |
| `updateCheck` | `true` | Checks GitHub every 30 min for a new version: "🔔 Update" button on administrators' dashboards (see §3); `false` = no check |
| `pskReporter`, `pskAntenna` | `true`, empty | Decoded FT8 / FT4 / FT2 stations sent to PSK Reporter (pskreporter.info) every 5 min under `digiCall` and `stationGrid`, like WSJT-X (UDP to report.pskreporter.info:4739); `false` = off; `pskAntenna`: antenna text shown on the map |
| `qsyOrigins` | dx.op0p.be, cluster.op0p.be | DX cluster sites allowed to tune the TRX to a spot |
| `ftx1SubCat`, `ftx1SubSingle` | `true`, `false` | FTX-1: MAIN / SUB from the dashboard (in single receive: refused, except for trials) |
| `qo100If` | 144.5 / 432.5 / 1296.5 | IF of the QO-100 converters |

Changing the title without an editor:

```bash
sudo sed -i 's|"clubName": *"[^"]*"|"clubName": "Mon radio-club"|' /opt/remote-station/config.json
```

---

## 6. The club PC and the Station page

> **The Station page must stay open at all times** on the club PC: it links the TRX to the server (serial / USB CAT, audio both ways, PTT cut if the link is lost). When it is closed, the remote station is offline for everyone; the logbook, synchronisations, confirmations and cluster carry on on the VPS. The installer starts it when Windows starts (the token is asked only once); PC without sleep (Windows, screen, USB); after an update that asks for it, Ctrl+F5 in the page without closing it; administrators only.

### Installation (Windows 10 / 11)

Run `RemoteStation-Setup-X.Y.Z.exe` ([releases/](releases/README.md) folder) and keep the **club PC** part ticked:
"Remote Station - Page Station" shortcut (Chrome with the right settings, sound without a prior click, no pausing), start with Windows, no sleep. Details: [windows/LISEZMOI-WINDOWS.md](windows/LISEZMOI-WINDOWS.md).

**Browser**: **Chrome or Edge** is mandatory (Firefox and Safari have no Web Serial; the page says so with a red banner).

### First start-up

1. Connect the TRX over USB (Yaesu "Virtual COM Port" driver; Silicon Labs CP210x driver for the IC-7300; Icom USB driver for the IC-7760).
2. Open the Station page and log in with the callsign and password of an **administrator** (the PC stays authorised for a year).
3. The **station token** is taken from the server by itself: nothing to copy (section 7).
4. **Settings**: choose the **TRX model** (the page reloads with its driver), then "**Choose the TRX port**". The log must show "… answers".
5. **TRX audio**: "Enable audio", then the TRX's **sound input** ("USB Audio CODEC"… never "Default" nor "Communications"). The level bar must move.
6. **Sound output to the TRX**: the TRX's USB sound card ("Speakers (USB Audio CODEC)"), never the PC speakers. It is used for digital transmissions **and** for remote phone.
7. Set the **Transmit level** (digital) and the **Remote phone level** so that ALC stays low (section 9).
8. Chrome → Settings → Performance: "Always keep these sites active" → add `remote.op0p.be`; turn the energy saver off. Windows: sleep set to **Never**.
9. Keep the Station page **alone in its window**; to operate from the club PC, use the "Open the dashboard in another window" button. **Only one Station page at a time**, whatever the PC.

### Sound card assistant (club PC)

A small Windows program (PowerShell, scheduled task "RemoteStation carte son", SYSTEM account) that:
- restarts the TRX's USB sound card when it freezes (when asked by the Station page or the dashboard, by itself after 45 s of silence) and repairs it if Windows puts it in error;
- turns off Windows USB sleep (a frequent cause of a frozen sound card);
- sets the Windows clock to the millisecond, like NetTime (at start-up, every hour, and with the "⟳ Set the time" button of the Synchro tab) — uninstall NetTime.

Installation or update: on the Station page (administrator logged in), link **"Download the sound card assistant"** (shown as long as the assistant is missing or not at the latest version) → unzip (replace the old folder) → double-click `installer-poste-club.cmd` (the whole club PC: VSPE — recommended to share the TRX port —, DX Commander, OmniRig, assistant, DX Commander relay, start with Windows, Start menu; already installed → P skip / E overwrite) or `installer-carte-son.cmd` (the assistant only) → "… running (version 8)". **Version 5**: low priority and sound card check once a minute (query limited to the TRX sound card), lighter for the club PC. Removal: `retirer-carte-son.cmd`. Log: `C:\ProgramData\RemoteStation\rs-carte-son.log`.

**Members**: to listen and operate, **Chrome or Edge** too. Under Firefox, the TRX audio may be choppy.

### Antenna switch (0.44.80)

External switch with **up to 6 antennas**, set on the Station page (« Commutateur d'antennes » card); on the dashboard, one button per antenna in the **Antenne** frame for the operator in control.
- **Types**: "LCUS" USB relay board (CH340, 9600 bps, frame `A0 no. state sum`), driven by the Station page through Web Serial (one relay per antenna, or binary code on relays 1 to 3); network relay board (http:// address with `{n}` or `{i}`) and 4O3A Antenna Genius or clone (TCP 9007, `port set <1|2> auto=0 source=MANUAL rxant=n txant=n`), through the **antenna helper** `rs-antennes.ps1` (`http://127.0.0.1:18097`, scheduled task "RemoteStation antennes", SYSTEM account; `installer-poste-club.cmd` step 6 or `installer-antennes.cmd`). The helper only reaches private IPv4 addresses written in digits, over http:// without credentials or redirects.
- **Settings** kept in the club PC browser (like the TRX port), can be set by any administrator of the Station page, STATION token included (no lock since 0.44.81); the page sends them to the server at each connection (`antsw_cfg`). Nothing in `config.json`.
- **Safeguards** (server): change reserved for the operator in control, refused during a transmission (PTT, CW, TXW, TX read on the TRX) or less than 4 s before a scheduled FT transmission; one change at a time. Transmitting is blocked (`txBlockReason`) during the change, after a failed change or no answer from the Station page within 9 s (uncertain position, until the next successful choice), and on a "receive only" antenna. The Station page also refuses the change if it sees the TRX transmitting; the helper refuses it if the Antenna Genius sees the port transmitting (`tx=1`).
- **Log**: `antenna` event (visible to members: who, which antenna) and `antenna_fail`.
- Antenna Genius operated on site or in automatic mode: read again every 25 to 30 s, the dashboard follows.
- Not yet: the rotator (azimuth).

### TRX settings

| TRX | TRX menu | Port to choose | Speed |
|---|---|---|---|
| **FTX-1** (MAIN firmware 1.08 or later) | Operation setting → General: CAT-1 RATE 38400, CAT-1 CAT-3 STOP BIT 1 bit, RPTT SELECT OFF, PC KEYING OFF | Enhanced COM Port (CAT-1) | 38400 |
| **FTDX10** | Operation setting → General: CAT RATE 38400, **CAT RTS OFF**, RPTT SELECT OFF | Enhanced COM Port | 38400 |
| **FT-710** (on trial) | OPERATION SETTING → GENERAL: CAT-1 RATE 38400; RPTT SELECT OFF in the mode menus; PC KEYING OFF (set to DTR by the station for CW with a key, if chosen) | Enhanced COM Port | 38400 |
| **FTDX101D / MP** | OPERATION SETTING → GENERAL: CAT RATE 38400, **CAT RTS OFF**, CAT TOT 100 ms, RPTT SELECT OFF | Enhanced COM Port (the Standard one is used for DTR keying) | 38400 |
| **IC-7300** | MENU → SET → Connectors → CI-V: USB Baud Rate 115200, Address 94h, USB Echo Back OFF; USB SEND and USB Keying OFF | IC-7300 USB port | 115200 |
| **FTDX5000** (no USB port) | Menu 032 CAT RATE 38400, 033 CAT TIME OUT TIMER 100 ms, **034 CAT RTS DISABLE**; sound: USB interface (RigExpert TI-5000, SignaLink…) on the DATA socket, 069 DATA IN SELECT = DATA | USB ↔ RS-232 adapter (FTDI) on the CAT socket | 38400, **2 stop bits** (1 if the TRX does not answer) |
| **IC-7760** | USB cable on the **[USB B] port of the controller** (not the RF deck); MENU → SET → Connectors → CI-V: address B2h, "CI-V USB (A) Echo Back" OFF; USB SEND / USB Keying OFF; USB AF/IF Output → Output Select = AF; MOD Input → DATA1 MOD = USB | 1st of the two COM ports of the [USB B] port (USB (A)) | 115200 (virtual USB port) |

- **FTDX10 / FTDX101: CAT RTS must be OFF**, otherwise the CAT link drops every 2 seconds (green then orange lamp).
- No other software (WSJT-X, logbook…) may use the CAT port at the same time.
- **FTDX5000 (on trial)**: driver written from the CAT manual (FA / FB on 8 digits, SPLIT through FT2 / FT3, FR 0–3, EX menus on 3 digits). To check at the first real try: power read / set in watts (PC005–PC200), TUNE (`AC002;`), SH widths, dual receive (FR2). Not yet: CONTOUR / APF, CW macros (TRX KM memory), dual decoding (a single audio channel).
- **IC-7760 (on trial)**: driver written from the Icom CI-V guide (October 2024): MAIN = VFO A, SUB = VFO B; settings of each receiver through command 29 (29 00 MAIN, 29 01 SUB); 25 / 26 frequency and mode of each side; 07 D0 / D1 selected side, 07 C0 / C1 DUAL WATCH, 07 B0 exchange, 07 B1 equalise; remote phone: DATA OFF MOD (1A 05 01 29) set to USB for the time of the transmission. To check at the first real try: power 14 0A in watts (0–255 ↔ 0–200 W assumed), USB sound (one channel, or MAIN | SUB in stereo), COM port (USB (A)). Simulation: Station page → Icom IC-7760 → Test without radio.
- **CW through DTR** (optional, more responsive): Station page → "CW keying port (DTR)…" → the TRX's 2nd USB port (Standard COM Port). The TRX's PC KEYING menu is set to DTR by itself during the transmission.
- **Remote CW key** (operators' paddles or straight key, since 0.37.174): it **must** go through this DTR port. Without it, the Station page refuses ("TRX 2nd USB port (DTR keying) not open"). After the update, **reload the Station page** (Ctrl+F5): an old page refuses the remote key. First tries **on a dummy load**, with a member present at the club.
- **Operators' keys at home**: nothing to install at the club or at home. Each operator connects their key to **their** PC through a USB interface, never through the sound card: **USB → RS-232 DB9 male** adapter (CH340 / PL2303 / FTDI) with a **female DB9 terminal-block plug**: key common → **pin 4 (DTR)**, dot → **6 (DSR)**, dash → **8 (CTS)** (the common does **not** go to pin 5 GND), then "USB-serial cable (DSR / CTS)" in the **TRX CW** page (CW tab → 🎛 TRX CW). Other solutions: VBand / Vail adapter, or Arduino Pro Micro (ground → GND, dot → A2, dash → A3). "TTL" USB cables (4 or 6 wires) and USB → jack console cables are not suitable for an iambic paddle. Details, paper-clip test and parts list: help, section 12.6 "Connecting an iambic paddle".

### Changing TRX

- **At the club**: Station page → Settings → "TRX model". The first time for a model, choose its port; it is then remembered per model.
- **Remotely** (administrators): dashboard → click the **STATION** lamp at the top left → choose the TRX. Only possible if that TRX is connected to the club PC and its port has already been chosen once, and never during a transmission. Control is kept.
- **Several TRX connected to the same PC** (each on its own USB port): the Station page remembers for **each model** its CAT port (USB identity of the cable) and its sound card (input and output). Preparation at the club, once per TRX: select the model, "Choose the TRX port", choose the sound input and output, "Save and reconnect". After that, switching remotely takes a few seconds.
- When updating to 0.27.0, the sound card already set is kept for the TRX in service at that moment; for the other models, choose their sound card once after the first switch.

### Front panel (/ftdx101 page)

- `https://remote.op0p.be/ftdx101`: the photo of the FTDX101MP front panel (taken by ON6DP), with a clickable area per key and per knob. Same accounts, same control, same safeguards as the dashboard; the dashboard does not change.
- Files: `public/face.html`, `public/js/face.js` (behaviour), `public/css/face.css`, `public/faces/ftdx101.webp` (photo, lit lamps erased) and `public/faces/ftdx101.js` (position and function of each key, in photo pixels).
- **Checking or correcting the areas**: `https://remote.op0p.be/ftdx101?zones=1` shows the outlines and the mouse position; correct the numbers in `faces/ftdx101.js`.
- **Another model** (e.g. FTDX10): a photo `faces/ftdx10.webp`, a description `faces/ftdx10.js` on the same pattern, the route `'/ftdx10': '/face.html'` in `server.js` and the line `<script src="/faces/ftdx10.js">` in `face.html`.
- **FTDX5000** (`/ftdx5000`, on trial): `faces/ftdx5000.webp` = front panel of the Yaesu PCC-5000 software (2× 1100 × 684: lamps and display digits off) + a replica of the display (laid out like the TRX's: VFO-A at the top, SUB S-meter in the middle, VFO-B at the bottom; all values drawn off, lit again by `glows` in the `VR` areas measured by the drawing script) and the screen frame below; `faces/ftdx5000.js` (areas measured on the 1018 × 318 image then × 1100/1018; `glows`: lamps lit again in color-dodge; `texts`: live digits). Keys without a CAT command in the manual (VRF, CONT/APF, R.FLT, TXW, memories): explanation message. ANT (AN 0 / AN 1) / ATT / IPO / R.FLT / AGC keys are "sided" (side of vfoSel). CONT/APF: CO P1 0 P3 (000 OFF, 001 CONTOUR, 002 APF), CO P1 1 P3 (frequency 01 – 40 = 100 – 4000 Hz); number of P3 digits taken from the TRX answer (`coDig`, `coFDig`) because the manual is ambiguous. R.FLT: RF P1 P2 (setting 0 AUTO, 1 15k, 2 6k, 3 3k, 4 600, 5 300); answer P3 1 – A (4 – 6, 9, A = AUTO) → `roof` / `roofAuto` (and B).
- **IC-7760** (`/ic7760`, on trial): `faces/ic7760.webp` = Icom photo of the controller (1634 × 581, white corners removed, screen and small screen blacked out, TX/RX lamps off); `faces/ic7760.js`: positions measured on the photo then × 570/740 so that the page's screen is the size of the FTDX101's (`dualIcom`: Icom screen — column of keys ANT / P.AMP / ATT / DIGI-SEL / IP+ / AGC / COMP, ANT · BW · SFT headers, reduced meters, "VFO [mode] [FIL]", frequency in Icom font, scope to the right of the column (`lay.scopeX`), row <MENU1> · SPAN/EDGE · HOLD · CENT/FIX · MAIN/SUB · DUAL · EXPD/SET as blue keys, Arial 900 white text 11 px, SPAN key named EDGE when the selected receiver's scope is in FIX (large screen: S-meter / Po and SWR as bars of the same width (SWR 1 → 0, 3 → 0.6, ∞ → 1), Arial font for the whole screen (`#face[data-model='ic7760'] .lcd text`, no slashed zero), frequency at y 80, TX box 22 × 13 in bold (`.lcd text.i76-txt`) on the transmitting VFO, DUAL-W above SPLIT between the two VFOs (x 285, y 24 / 43, 11 px bold), MAIN frequency ending with its bars (x0 + 194), VFO-B block (header, bars, VFO line) shifted by 56 and right-aligned on its frequency, ANT · BW · SFT header in bold white 9 px, `lay` lowY 96 / scopeY 108 / scopeH 184; small screen `FACE.subMeter`: Icom S / Po / SWR / COMP meter of the selected receiver + date, SUB DISP (`L.subDisp`) ⇄ filter; AGC table (long press on AGC): CI-V 29 0x 1A 04 = time constant of the mode and of the current FAST/MID/SLOW (00 OFF, 01 – 13), boxes not yet read = factory values; Arial 900 white digits `.lcd text.i76agc-v`; 1/4 in CW/RTTY/PSK = main dial step ÷ 4 on the page (no CI-V command); SIDETONE = 1A 05 02 86; DIGI-SEL tuning = `dsShift` (14 13 29, long press on DIGI-SEL → MULTI column); click on the MULTI box already chosen = ON/OFF (digiSel, proc, moni); `L.i76pop` windows (ant / bw / sft / band / finp): ANT = 12 0n rr (29), RX ANT = `rxAnt` control, width = `filWi` (1A 03 29: SSB/CW/PSK 0 – 40, RTTY 0 – 31, AM 0 – 49, not in FM), SFT = pbtIn + pbtOut together (~50 Hz per step), SHARP/SOFT shape = `filShape` (16 56 29); BAND STACKING kept by the page (localStorage `rs.face.i76bstk`, per receiver and per band; the TRX's 1A 01 register is not used); "RFG" when rf / rfB < 250 (header in DUAL, under MET Po in SINGLE); POWER (blue, `connected`), TUNER / NB / NR / APF / NOTCH (white) and VOX/BK-IN (blue) lamps as `circ()` paths in FACE.leds; ▼ digit marker (`L.digit`, `i76DigitAt` via getExtentOfChar: MHz = BAND STACKING on click, ▼ MHz by long press; kHz / Hz = ▼; main dial and wheel on the frequency = step of that digit); MENU screen (`buildGrid(…, 3)`: 3 rows of 5, ANTENNA icon; MEMORY / SCAN / MPAD / RECORD to do); NB (nbLvl, DEPTH 1A 05 03 63, WIDTH 1A 05 03 64) and NR (nrLvl) columns like the NOTCH column (`L.mmKind = 'notch'`, opened when the selected receiver's manual notch comes on; position 14 0D ≈ 300 – 2700 Hz for the N marker of the filter); MULTI-FUNCTION METER (`L.i76meter`, MENU → METER, same place as FUNCTION; Po 15 11, ALC 15 13, COMP 15 14, SWR 15 12, Id 15 16, Vd 15 15; no TEMP over CI-V); FUNCTION (`I76_FUNC`: 9 keys under the scope shortened by `placeScope`, I76_FTOP = 186; DPD = 16 67); TWIN-PBT (IC-7760): ring = BW (both PBTs in opposite directions), knob = SFT (both together), `pbtTurn76` / `pbt76` (values sent first, BW by 50 Hz, SFT by 25 Hz, same values in the header, the small screen and the #icPbt frame, placed on the left for MAIN and on the right for SUB), white lamp when a PBT is not centred; small screen: 3rd meter `LCD.mS` (copy of the needle on RX, `L.metSel` reading on TX), Multi-function bars `L.metMulti`, SUB DISP without exception in a single scope; Others → Information → Version: `I76_VER` table of face.js (noted by hand, no CI-V command; to be updated after a firmware update; MAC and serial number deliberately not in the repository); MODE window: chosen mode shown at once (`L.popModeAt`, 2.5 s) and 26 00 / 26 01 read back at the next cycle (`_readBack` in station-core.js); scope banner (`LCD.i76hdr`): 27 1A / 1F / 1D / 19 read back in the slow loop, Max Hold and Scope during Tx (1A 05 02 09 / 02 08) read once; SCOPE SET: 1A 05 02 08 … 02 23, Fixed Edges 02 24 … 02 71 (`exEdge` control); <MENU2>: 27 19 (REF), 27 1A (SPEED), 27 1F (RBW), 27 1D (VBW); SET → Display: 1A 05 01 84 … 01 99 (pct = 2 bytes 0000 – 0255, rgb = 3 × 2 bytes written by the `exRgb` control; 01 98 / 01 99 read-only), list window `L.exList`; MENU → ANTENNA: 1A 05 03 44 … 03 48 (TYPE, read-only), 03 49 … 03 60 (ANTENNA MEMORY, 2 bytes: ANT 00 – 03, RX-ANT 00/01), 03 61 (TEMP-M), 03 62 ([ANT] SW) — writing refused by the server to non-administrators (`EX[n].wAdmin`); M.SCOPE (IC-7760): `L.i76meter` → `L.i76mtOnly` → scope; small filter screen: waterfall of the received audio (canvas in a foreignObject), FIL / SHARP / MN keys on touch; DPD Adjustment: list shown, nothing sent; SET → Network: 1A 05 01 61 … 01 71, 01 76 (Network Name), Different Segment Settings 01 72 … 01 75 read-only (rw false, exSet refused), exRead refused by the server to non-administrators (`EX[n].admin`), IP = 4 × 2 BCD bytes; Display → Meter Type 1A 05 01 88 (Standard / Edgewise / Bar) not used yet; SET (`buildI76Set`, 2 × 6 items) with the driver's tree (`EX_TREE` folders, `EX_MENUS` settings, `EX_PARENT` for ↩); Tone Control/TBW = 1A 05 00 01 … 00 22 (types hl, tone, tbw6: low edge 100/120/150/200/300/500, high edge 2500/2700/2800/2900), set through the `L.hlDlg` window (+ / −, main dial) and sent on ↩ / EXIT by exSet, read back by exRead; F-INP with the keypad (orange "F-INP" marker to the right of FIL on the VFO concerned during entry); SUB DISP 0 meter / 1 filter / 2 bands; scope regions according to `scDual` (0 → at once the single scope of the selected receiver, without waiting 1.5 s for the other's frames to end); layout according to `scDual` (`i76Layout`: SINGLE = meters at the top × 0.9, I76_SINGLE offsets, scope moved down by 72 by `placeScope`, small screen on the filter; DUAL = bars); DUAL-W (`local: i76dualW`) also sends 27 13; MODE window (`modeKey`, SSB = LSB < 10 MHz otherwise USB, DATA = USB-D1 at any frequency, shown "USB-D1"); scope magnifier (`ZM`, `.fc-zoom` canvas, 10 % of the width shown on 30 %) and drag = continuous tuning (`tuneTo`); MULTI column by mode (`i76MultiItems`: SSB RF POWER/MIC GAIN/COMP/DIGI-SEL/MONITOR, CW with KEY SPEED/CW PITCH/SIDETONE, RTTY/PSK RF POWER/DIGI-SEL/MONITOR, empty boxes without a slider); meter digits in upright bold Arial via `#face[data-model='ic7760'] .mtr-num`; large frequency at y 129, lamps at y 140; left column: cyan `.i76-kon` bar when on, grey `.off`; gradients `i76btn` / `i76btnOn`, classes `.lcd-bot.i76b`), EXPD/SET hidden and six keys tightened under the scope when the MULTI column is open (↩ in the column), long press on CENT/FIX = SCROLL-C / SCROLL-F (27 14 02/03), FUNCTION screen and Icom MULTI menu; filter of the selected receiver in the small screen (`subLcd`); keys and TWIN PBT `sided` = selected receiver). SSB page: 2nd band map (VFO-B) on the right for rigs with two receivers. TRX scope: `27 00` of MAIN and SUB (byte 1 = 00 / 01), assembled separately by the Station page (`s: 1` for SUB), relayed by the server; settings 27 12 (MAIN/SUB), 27 13 (DUAL), 27 14 – 27 17 (CENTER/FIX, SPAN, EDGE, HOLD of each scope).
- The FTDX101 has extra settings for this page: AF of the SUB receiver (`AG1`), BREAK-IN (`BI`) KEYER (`KR`), function of the MPVD ring (`SF0;`: large VC TUNE key = 2, stop = 3 SUB), CONTOUR / APF frequencies (`CO01;` `CO11;` `CO03;` `CO13;`) and VC TUNE (`VT0;` / `VT1;`: on, position 000-255, installed or not; adjustment `VT01+1;` / `VT01-1;` by the main dial ring after the large VC TUNE key, to be checked on the real TRX), read with the others; they do not appear in the dashboard. SYNC is handled by the page (both VFOs tuned together), not by the TRX.
- "Hot" reads (Station page, `station-core.js`): a slow read whose value has just changed (knob turned on the TRX) is read again at every cycle for 4 s (3 at most at a time); not for measurements (S-meter, PO, SWR…).
- Separate windows: ⧉ of the digital-mode tabs (→ `digi.html`, attached to the front panel through `window.opener.RSHOST`, as for the dashboard) and ⧉ of the band map (the `#fcBm` column is moved as it is into a window; remembered in the browser under `rs.face.bmwin`).

### FTX-1 front panel (/ftx1 page): TRX menus

- The **RADIO / CW / OPERATION / DISPLAY / EXTENSION / APRS SETTING** menus (FUNC screen, page 3, bottom row) and **APRS BEACON** (APRS BEACON box, in FM) are reserved to **administrators** (ON6DP, ON4LUC). The server refuses `menu_read` / `menu_write` / `menu_dt` to the others (`MENU.admin` in `public/js/ftx1.js`).
- Menu table: `MENU` in `public/js/ftx1.js`, from the FTX-1 CAT manual (2508-C, Table 3: command `EX P1P2P3` + value), with the labels of the TRX screen where they differ from the manual (RF/SQL VR: AUTO; TUN/LIN PORT SELECT: OPTION, BAND DATA, CAT-3, GPO; TUNER SELECT: OPTION, ATAS). Checked at the club: powers of the Field head in tenths of a watt (`060` = 6.0W, `100` = 10.0W), RPT SFT FREQ 144 / 430 MHz in steps of 50 kHz (`0152` = 7.60MHz; the manual's "0100" maximum is wrong).
- Reading: when a sub-menu opens, then every 8 s while the screen is open; during a menu read the Station page suspends its burst reads (otherwise the answers arrive too late), 1.2 s wait per setting.
- **Locked even for administrators** (`LOCK`): CAT-1 / CAT-3 (speed, delay, stop bits: would cut off the station), MOD SOURCE, USB MOD GAIN and RPTT SELECT (remote phone), PC KEYING and CW MEMORY 5 (remote CW), PRMTRC EQ (TRX EQUALIZER profiles, "Open TRX EQUALIZER" button), AUTO POWER OFF (the TRX would not switch on again). CAT-2 can be set (the station only uses CAT-1).
- Settable by an administrator: maximum powers, QRP MODE, VOX SELECT, TX INHIBIT, EMERGENCY FREQ TX, REF FREQ ADJ, tuner / antennas, GPS, APRS (including BEACON TYPE: in AUTO or SMART, the TRX transmits on its own!), TIME ZONE…
- **DATE&TIME**: command `DT0` (date yyyymmdd) / `DT1` (local time hhmmss); "Set to your PC's time" button (control taken).
- Texts (MY CALL, CALLSIGN APRS, messages, statuses, groups, USER symbol): read only. WIRES-X, DAY…: not in the CAT manual, nothing is sent ("on the TRX").
- **DTMF** (FUNC page 3): memories 1 to 10 = `EX010328` to `EX010337` (0-9, A-D, *, #, "-" for a space), read by everyone, written by the operator in control; no tone is transmitted.
- Scope **SPAN**: `SS05` read and written (2 = 5 kHz … 9 = 1 MHz). The page's spectrum remains that of the received audio.
- **SUB ATT / IPO**: `RA0` / `PA` act only on the side in service; the page reads them when SUB is active and keeps them, and refuses to set them (they changed MAIN). No automatic MAIN / SUB switching (VS1 had put the TRX into transmit).

### Remote commands (STATION lamp menu, administrators)

| Command | Effect |
|---|---|
| Name of a TRX | Switches to this TRX (the station restarts for a few seconds) |
| ↻ Reload the Station page | Reloads the club PC's page (new version, page stuck) |
| 🔊 Restart the TRX sound card | Managers only: restarts the TRX's USB sound card when the audio no longer gets through (sound card assistant installed on the club PC) |
| ⌨ CAT reading… | Diagnostics: reads raw values from the TRX (read only) |

### SDR page and SDR agent (RX888 MkII, 0.44.58)

The **/sdr** page (**📡 SDR** button) shows the band like SmartSDR (Flex): panadapter, waterfall, a flag per receiver, grey passband (edges to drag on the spectrum or the waterfall: Icom TWIN PBT, Yaesu WIDTH + IF SHIFT), one panorama per VFO on rigs with two receivers (RX888), click or drag to tune, cluster spots. Two sources:

- **the TRX scope** (IC-7300, IC-7760: CI-V 27 00 trace relayed by the Station page, as for the front panels);
- **the station's RX888**, through **SDR++** and the **SDR agent** (`agent/agent-sdr.js`, Node.js 22, no dependency): 0 to 60 MHz.

**AUTO**: RX888 when the selected receiver is on the `sdrAnt` antenna (2 by default, config.json), otherwise the TRX scope; without a scope (Yaesu), RX888 with a banner. The member can force the source (SRC button).

**Data path.** SDR++ drives the RX888 (firmware, sample rate, gain). Its **IQ Exporter** module (*Baseband* mode, *TCP (Server)*, 127.0.0.1:1234, *Int16*) sends the raw IQ (I and Q on 16 bits, no header) to the agent, on the same PC.

The agent:
- reads the IQ only when an SDR page is open (with no page, it closes the link with SDR++ after 15 s);
- measures the sample rate (4, 8, 16, 32 or 64 MS/s);
- computes an FFT of 2^12 to 2^20 points, fine enough for the most zoomed-in view: Blackman-Harris window, "four-step" FFT in a separate thread, averaged power;
- sends, for each **view** requested by a page (low, high, number of points; two views per page when it shows one panorama per VFO, 0.44.62), a line of 0–255 values in dBFS (−160 dBFS + 0.625 dB per step; 0 = no data), 10 times per second.

The server groups identical views (16 at most), passes them to the agent (`sdr_views`) and relays each line (`sdr_line`) to the pages that have that view. A 1500-point line weighs about 2 kB.

**Pairing** (administrators): SDR page → SRC → ⚙ SDR agent → 8-character code (15 minutes, single use). Then, on the station PC:

```
node agent-sdr.js --serveur https://votre-serveur --appairer ABCD-EFGH
agent-sdr.cmd            (loop: restarts the agent if it stops, for example after its automatic update)
node agent-sdr.js --etat (settings, link with SDR++, measured sample rate)
```

The server keeps only the SHA-256 fingerprint of the agent's token (`logs/sdr-agents.json`, never published). The token is in `agent-sdr.json`, next to the agent, on the station PC only. The agent can only send its state and spectrum lines: it controls neither the TRX nor the server.

Agent settings (kept in `agent-sdr.json`):
- `--iq 127.0.0.1:1234`: address of the IQ Exporter;
- `--centre 32`: SDR++ centre frequency in MHz (default: half the sample rate);
- `--debit 64`: sample rate in MS/s (default: measured);
- `--bande 0-60`: range shown, in MHz;
- `--ips 10`: frames per second;
- `--fft-max 20`: 2^20 points at most; 21 if the PC keeps up.

Load measured on a 2-core test machine: 2^20-point FFT in about 90 ms (2^19: 40 ms); a recent desktop PC does better. Most of the work remains SDR++ reading the 256 MB/s of IQ.

Antenna: the RX888 is on a **separate receive antenna**. Its input must stay protected while the station transmits.

---

## 7. Station token

The token authorises the Station page to connect to the server. **Never publish it** (not in a message, not on GitHub, not in the program).

- It is in `config.json` on the VPS, and only there.
- The Station page **receives it by itself** from the server when an administrator is logged in there: changing PC, restarting the PC or the TRX asks for nothing. A new token is taken over automatically.
- Seeing it (on the VPS only):

```bash
sudo grep stationToken /opt/remote-station/config.json
```

- Changing it (if you fear it has been seen):

```bash
sudo sed -i "s/\"stationToken\": *\"[^\"]*\"/\"stationToken\": \"$(openssl rand -hex 24)\"/" /opt/remote-station/config.json
```
```bash
sudo systemctl restart remote-station
```

---

## 8. Transmitting: authorisation and safeguards

**Allowing transmission** (after the tests on a dummy load, with a member present at the club):

```bash
sudo sed -i 's/"allowTx": *false/"allowTx": true/' /opt/remote-station/config.json
```
```bash
sudo systemctl restart remote-station
```

To switch everything off: the same command with `true` and `false` swapped.

**Safeguards** (nothing to set, unless stated):

| Situation | Reaction |
|---|---|
| The member no longer holds PTT (network cut, tab closed) | Back to receive after 1.5 s |
| Transmission too long | Cut after `maxTxSeconds`; release and press again |
| The club PC loses the VPS during the transmission | Back to receive after 2 s (club side) |
| TRX transmitting without modulation for 2 min (20 s in DATA / RTTY / PSK), or continuously for 5 min (PTT or microphone stuck at the club…) | Back to receive by the Station page, even without a link to the VPS |
| Transmit frequency outside the ranges or the licence | PTT refused, or cut if leaving the band (frequency actually transmitted: VFO B in SPLIT, XIT included) |
| Power beyond the licence | PTT refused or cut, power brought back to the limit |
| SWR above 2.5:1 for 0.7 s | Cut; PTT refused within ±25 kHz until a successful TUNE |
| TRX transmitting without a request (e.g. after a setting) | Immediate return to receive |
| VOX | Can be switched off remotely, never on; PTT refused while it is on |
| Remote CW key: the operator's data no longer arrives | Key released by the Station page after 0.3 s; transmission ended after 3 to 4 s |
| Remote CW key held down more than 5 s (stuck key, faulty adapter) | Key released, transmission cut |
| Remote CW key: keying without a pause longer than `maxTxSeconds` | Cut; can resume after a pause |

Advice: also set the **transmit time-out timer (TOT)** in the TRX menu, the last safeguard if the club PC crashes.

**Linear amplifier**: the power limit applies to the TRX; an external amplifier must be switched out when an ON3 operates.

**FT8 in HOUND (FOX / SuperFox DXpedition)**: chosen in the FT8 tab ("Activity") by the operator in control, for the whole station; noted in the journal (`hound`, `v`: 0 normal, 1 FOX, 2 SuperFox). In HOUND, the server only allows Tx1, Tx3 and Tx5, in the 2nd period; stop without RR73 from the FOX after 11 periods. The SuperFox decoder is in the supplied WSJT-X engine (`lib/bin/wsjtxd`, `wsjtxd.exe`): nothing to install. Remember to set it back to "Normal" after a DXpedition.

---

## 9. Remote phone and equalisers

### What happens when transmitting

The member enables their microphone in the TX box (**SSB CONFIGURATION → Microphone configuration**). While PTT is pressed, their voice goes from the browser to the server, then to the Station page, which plays it on the **sound output to the TRX**. Just before transmitting, the Station page reads the mode's "modulation source" menu again and sets it to USB:

| TRX | Menu set to USB during remote phone |
|---|---|
| FTX-1 | MOD SOURCE: EX010113 (SSB), EX010213 (AM), EX010312 (FM) → USB |
| FTDX10 | SSB MOD SOURCE EX010113 → REAR, REAR SELECT EX010114 → USB |
| FT-710 | MOD SOURCE: EX010114 (SSB), EX010214 (AM), EX010313 (FM) → USB |
| FTDX101D / MP | SSB MOD SOURCE EX010111 → REAR, REAR SELECT EX010112 → USB |
| FTDX5000 | SSB MIC SELECT EX103 → DATA (sound interface socket) |
| IC-7300 | DATA OFF MOD (CI-V 1A 05 00 66) → USB |
| IC-7760 | DATA OFF MOD (CI-V 1A 05 01 29) → USB |

- The original value is **put back** 20 s after the last phone transmission, or as soon as the operator releases control or switches off their microphone: **the club microphone works again**.
- No menu is changed during a transmission. If the menu cannot be read back, **nothing is transmitted** and the operator is warned.
- Level setting: Station page → **Remote phone level**. Make a test on a dummy load: ALC should barely move in SSB.
- To go back to the club microphone only, for everyone: `"remoteVoice": false`.

### Microphone equaliser (browser)

Each member sets the equaliser of **their** microphone (**MIC EQ**): low cut, 3 bands, high cut, gain, noise reduction. The microphone type is recognised from the name of the sound input. The settings are kept **per member and per microphone** in `profiles.json` on the server. Nothing for the administrator to do.

### TRX equaliser (Yaesu: PRMTRC menus)

**TRX Equalizer** sets the TRX's PRMTRC EQ1 to EQ3 menus (PROC off and PROC on):
FTX-1 EX030402 to 19, FTDX10 and FT-710 EX030302 to 19, FTDX101 EX030303 to 20.

- Each member can save **their profile**: it is put on the TRX when they take control.
- The **club setting** is put back when they release control. The first time a profile is put on the TRX, the current setting is read back and kept as the club setting.
- An **administrator** can redefine it: TRX Equalizer → adjust (or "Read the TRX") → **Save as club setting**.
- FTDX10 / FTDX101: the equaliser only acts if **MIC EQ** is on (button of the TX box; the window warns if it is off).
- To be checked by ear: the PRMTRC equaliser surely acts on the club microphone; on the voice arriving over USB, it depends on the TRX.

### Phone and contests (TRX SSB)

- **SSB** tab in the dashboard's tab row, or **SSB** button in the front panel's MODES row: **/ssb** page (TRX SSB) attached to the page that opens it, like TRX CW, with the PTT and the SSB CONFIGURATION row (microphone, equalisers, sound input / output). Nothing to set on the server.
- Likely callsigns: the server downloads **MASTER.SCP** (supercheckpartial.com) at start-up if it is missing, then every week, into `refdata/` (never on GitHub). Without access to that site, only the callsigns of the contest log and the spots are offered.
- Score: estimate from the rules of each contest (RULES functions of `public/js/ssbpage.js`); the official score remains the committee's after log checking.
- Dashboard: the SSB CONFIGURATION box (microphone, equalisers) is no longer in the TX box; a blue "🎙 Phone: TRX SSB page" button replaces it. The front panels do not have this button: the SSB button of their MODES row opens the TRX SSB page.
- CW through DTR (FTX-1): the Station page sets PC KEYING to DTR and BK-IN at the first message, waits 0.5 s for the TRX to apply them (otherwise the first characters went out before transmission), then keeps them 90 s after the last message or keying (macros chained without delay) before setting PC KEYING back to OFF (immediately after a safety stop). After the update, Ctrl+F5 on the club's Station page.
- Remote phone and voice memories: the club's Station page resamples the voice itself (12 kHz → TRX sound card) from one frame to the next; left to the browser frame by frame, each join made a click 50 times per second ("robotic" voice on air). After the update, Ctrl+F5 on the club's Station page.
- Natural voices (Piper, much more human than espeak-ng): `sudo bash /opt/remote-station/deploy/install-voix.sh` downloads once Piper (MIT, GitHub) and 8 voices (huggingface.co, piper-voices; French: Tom, Pierre and Jessica (upmc), Siwis; English: Kristin, Amy, Jenny, Ryan, Joe; ~60 to 110 MB each) into `/opt/remote-station/tts` (kept by updates, never on GitHub), makes a test and restarts the service; they appear at the top of the Voice list. One more voice: `install-voix.sh en_GB-cori-high` (piper-voices name); removing one: `install-voix.sh --retirer fr-gilles-low`.
- **Kokoro** voices (the most realistic, free model hexgrad/Kokoro-82M, Apache 2.0): `sudo bash /opt/remote-station/deploy/install-kokoro.sh` creates a Python environment in `/opt/remote-station/tts/kokoro` (PyPI package `kokoro-onnx`, Python 3.10 to 3.13, `python3-venv` installed if needed), downloads the model (`kokoro-v1.0.onnx` and `voices-v1.0.bin`, GitHub thewh1teagle/kokoro-onnx, ~340 MB), makes a test and restarts the service. "Kokoro voices" group at the top of the Voice list (US / GB English: Heart, Bella, Nicole, Michael, Fenrir, Puck, Emma, Isabella, George, Fable; French: Siwis), chosen by default. On the VPS processor: a few seconds per message. Removal: `sudo rm -rf /opt/remote-station/tts/kokoro`.
- Voice messages in English or French (TRX SSB): only the natural voices (Kokoro, Piper) are offered; espeak-ng (`sudo apt install espeak-ng`, already present) is no longer offered; voices run by the server without a shell; memories in `voicemem/` (texts in `<CALLSIGN>-tts.json`), redone when the operator's TX call changes.
- Without a contest, TRX SSB shows the logbook form (same entry as Logbooks); its QSOs carry the "ssbpage" marker: only this page receives the answer (saved, duplicate).
- In the dashboard, each mode tab opens its page: TRX SSB, TRX CW (/cw), or TRX DIGI (/digi, the digital-mode page) on that mode. With the TRX CW page open, CW decoding is requested by itself for its receive window.
- List of SSB contests (`public/js/contests.js`) with a Belgian station's exchange and the entry categories; for the club station, UBA DX and ON Contest give the section **LGE**. Contests marked "*" have generic categories: to be checked in the year's rules, and corrected in `contests.js` if needed.
- QSOs go into the general logbook with the contest and the exchanges; the CABRILLO button writes the header with the chosen category (CATEGORY-OPERATOR, -POWER, -BAND, -ASSISTED, -MODE, -TRANSMITTER, -OVERLAY, -TIME).
- Keys F1 to F8: the operator's voice memories T1 to T8 (VOICE TX, kept on the server in `voicemem/`), same checks as PTT.

---

## 10. AUTO MODE and sideband

**AUTO MODE** (`bandPlan`): when the VFO enters another part of the band (band key, wheel, arrows), the TRX takes once the mode of the **IARU Region 1 band plan**: CW, DATA-U (digital segment and FT8 / FT4 / WSPR / JT65 / JTTY / SSTV frequencies), phone (LSB below 10 MHz, USB above, 60 m in USB), FM. Beacons and mixed segments: nothing.

- **The manual choice wins**: a mode chosen by hand stays as long as you stay in the same segment. A digital tab or a cluster spot also imposes its own.
- Each member can turn AUTO MODE off (green button to the right of the bands). For everyone: `"bandPlan": false`.
- The plan is in `public/js/bandplan.js` (segments and digital-mode frequencies): a limit is changed there, then the server is updated.

**Automatic sideband** (`autoSideband`): on band change, a VFO in LSB / USB is put back on the right sideband. When AUTO MODE is on, the band plan decides.

These two automations only act if a member has control (nothing changes for someone turning the knobs at the club).

---

## 11. Logbook and online logs

- **SQLite database** (since 0.41.0): the logbook is in `/opt/remote-station/logs/logbook.db`, an SQLite database built into Node.js (`node:sqlite`, Node 22.13 or later; the VPS has Node 24). Nothing to install or set: no database server, no password. MariaDB, present on the VPS for another service, is not used.
  - **First time**: automatic import of `logbook.json` (copy kept: `logbook.json.avant-sqlite-<date>`), number of QSOs checked; in case of a difference, nothing is changed and the server stays on `logbook.json`.
  - Each QSO added, corrected or deleted is written on its own (≈ 10 ms even with 100,000 QSOs, instead of rewriting the whole file).
  - `logbook.json` remains a **readable copy**, redone at start-up then every day: a fallback if SQLite were missing one day (Node.js too old: the server then reads it again and says so in the journal).
  - Looking at the database: `sudo sqlite3 /opt/remote-station/logs/logbook.db "SELECT COUNT(*) FROM qsos;"` (read; do not modify while the service runs).
  - Tables: `qsos` (one row per QSO: search columns + `data` = the full QSO in JSON, `node` = station that made it, `version`, `modified`), `changes` (journal of additions / corrections / deletions), `serials` (contest serial numbers reserved per station), `meta` (schema version, import). Prepared for networking (several stations, one shared log); `nodeName` in config.json = name of this server in the shared log (default: server).
  - **Serial numbers** (0.41.1): `serial` message { op: lease | used | set | reset, contest, txc, sid } → `Logbook.serialOp` (`serials` table, one row per number: station `node` = server/operator/browser, `reserved`, `used`, `qso_id` = call:…); editing = last 96 hours; `reset` reserved to administrators and to the operator in control. The pages keep their local counter if the server does not answer (JSON logbook).
- Service settings (passwords, LoTW, eQSL, Club Log, QRZ.com API keys) in `logs/logbook-config.json` (rights 600). **Never published**, and passwords are never sent back to browsers.
- **Only the operator knows their credentials** (Club Log / QRZ.com tokens and API keys, eQSL and LoTW website passwords): Ultimate Remote **never** shows them again (neither to the operator nor to administrators: the window only says "saved") and **cannot recover them** if they are lost. Tell each member: write them down somewhere safe; if lost, create them again at the service (Club Log: new token and deletion of the old one; QRZ.com: key readable again in Logbook → Settings; eQSL and LoTW website: new password), then save them again. The LoTW certificate is never in Remote Station (TQSL on the PC; a .tbk backup is advised, otherwise a new ARRL certificate). Honest reminder for the VPS administrator: `logs/logbook-config.json` is not encrypted (protected by its rights 600) — never copy, send or publish it. 🔒 warning shown in each yellow box and in ⚙ Configuration (0.42.87).
- Club configuration: **administrators** (Logbooks tab → Synchronisation ▾ → ⚙ Configuration). Synchronisation: administrators for all callsigns, each member for their own (below).
- All members (except listeners) log QSOs and can change or delete **their own** only. The others can see a QSO's details, without ever changing it.
- A QSO under a member's callsign is **never** sent to the club's logs: it goes to theirs (if they have set them) or is exported as ADIF ("My QSOs").
- **LoTW**: the certificate (.p12 / .tq6) and its password stay on the PC where **TQSL** is installed, never on the VPS nor on GitHub. With the **LoTW Agent** (below), that PC signs and uploads by itself; without the agent, on the VPS: "Export for TQSL (.adi)", sign with TQSL on the PC, then "Mark as sent".
- **UDP** (Swisslog, Log4OM, N1MM): the packets leave from the server; the PC receiving them must be reachable from the VPS.
- **Exports per operator** (RTTY and SSB pages, EXPORT ▾ menu of the RTTY LOG / SSB LOG boxes): several operators share the station; an administrator can export as ADIF (and as Cabrillo for an RTTY contest) the QSOs of **all** TX calls and **all** operators, or of a given operator (file name `…-OP<INDICATIF>-…`), with from / to dates. A member only exports their own QSOs: the server enforces it, whatever filters are chosen.
- **Corrections**: a QSO in an SSB contest log is corrected by clicking its callsign (details under the line, Save / Delete); same rights as the Logbooks tab (a member their own QSOs, an administrator all). The corrected QSO replaces the old one in the logbook; uploads already made to the online logs stay recorded (to redo if needed).
- **RTTY page**: the QSO line (CALL, RST, exchanges, LOG ↵) saves straight into the logbook, without a form; missing name, QTH and locator are completed from QRZ.com if the QRZ account is configured (⚙ Configuration). The RTTY LOG box shows the last 300 RTTY QSOs (outside contests, or of the chosen contest).
- **WSPR page** (separate window): the same two-VFO block as the RTTY page (mirror of the dashboard, SPLIT, A ⇄ B, A → B, DUAL RX, STEREO; the block is moved to the top of the tab shown), WSPR frequency + ↺ for VFO A on the left and VFO B on the right (VFO B in DATA-U). FTDX101 in DUAL RX: the server already decodes the SUB receiver (right channel, `WSPRB`, frequencies referred to VFO-B); the page then shows the 2nd waterfall, the VFO-B · WSPR stations heard list and the 2nd band map. Two WSPR bands at once: VFO A and VFO B on two different bands + DUAL RX ON.
- **Logbook (Logbooks tab)**: yellow **TX CALL** box in the bar (`txc` filter of the list, the same as the TX call column's); Export ▾ → **Displayed view (.adi)** / **(Cabrillo)…**: `log_export` with `view: true`, `q` and `f` = search and column filters applied to the whole logbook (`lgFilter`); a member only gets their QSOs from it (TX call = their callsign, or operator / author = them); file `VUE-<TXCALL>-<date>.adi`.
- **Large logbook** (dashboard, 2nd click on LOGBOOKS): `/log.html` (1900 × 1000, position kept), attached to the dashboard through `window.RSLOGHOST` (app.js); its `log_*` messages go out with `tag: 'big'`, the server sends this tag back in `log_list`, `log_values`, `log_export` (and `log_saved` / `log_dupe` / `log_one`), and app.js routes them to that window only; `log_changed`, settings and synchronisation go to both logbooks. List of up to 1000 QSOs.
- **DXCC statistics** (large logbook): `log_stats` message { txc, mode } → DXCC country (`DXCC.lookupDxcc`: WAE entities `*` of cty.dat brought back to their country) × band (`SAT` if `prop_mode` = SAT), letters C / P / D for contacted and confirmed (`lotw_qsl_rcvd` or `qsl_rcvd` = Y); the logbook's Prefix column also as a DXCC prefix (`pfx` filter of the click on a cell).
- **Awards in the statistics** (0.42.31): `log_stats` accepts `award` (DXCC, WAZ, ITU, WAE, WAC, WAS, WPX, IOTA, GRID; `AWARDS` / `awardKey` in server.js, `wpxPrefix` according to the CQ WPX rules) and returns `mcols` = SSB (phone), CW, FT8, FT4, FT2, RTTY, DATA (all digital modes together), always in this order. Logbook filter `aw` = "AWARD:key". The logbook now keeps the ADIF fields `state`, `cnty`, `cqz`, `ituz`, `cont` (form, import, QRZ.com: `state` of K / KL / KH6 stations).
- **RTTY decoder** (`lib/rtty.js`, 0.40.6): one-bit matched filters, AFC ±40 Hz (Mark / Space phase rotation averaged, only with a clean signal), three decisions (envelopes, normalised ATC, W7AY ATC), two frame decoders (Mark − Space; sum with the ATC) with 5 sampling instants each, merged by score; squelch = setting + 3 dB (−3 dB for 2.5 s after a clean character). Test bench: about 2 to 3 dB better in white noise; ~4× more computing (≈ 0.7 % of a core per decoder).
- **FT8 in dual receive** (0.40.7): deep pass also for the SUB receiver, in its own `wsjtxd` process (`wsjDeepB`), never at the same time as the MAIN's (shared `deepBusy`: the waiting one starts as soon as the other has finished, as long as the period is in the audio memory).
- **Version shown** (0.42.14): to the right of the dashboard's GMT date (`#appVer`), read from `/api/info` on loading then from `hello` (server version).
- **Manual** (`/aide`, `/help`): justified text (automatic hyphenation, left-aligned on a phone) and page widened to 1500 px (`public/css/manual.css`).

### Networking (shared log, 0.42.0)

Several Ultimate Remote servers (one per TRX) share a log and a series of serial numbers, in the manner of N1MM (`lib/net.js`, settings in `net.json`, rights 600, never published, backed up by `backup.sh`).

1. **Choose a network key** (at least 16 characters), the same for everyone; give it to the stations by a safe means (never through the GitHub repository or a forum).
2. **remote.op0p.be**: Logbooks → Synchronisation ▾ → 🌐 Network → **Master** mode, name (e.g. REMOTE), address `remote.op0p.be`, masters `remote.op0p.be` then `secours.op0p.be`, the key → Save.
3. **secours.op0p.be** (VPS 89.117.57.161: `install.sh --domaine secours.op0p.be --email … --admin ON6DP`, without a TRX): same screen, **Master** mode, name SECOURS, address `secours.op0p.be`, **the same list of masters**, the same key.
4. **Each station** (local server, Windows installer "Serveur Remote Station"): **Station** mode, name (e.g. ON4LUC-1), the same list of masters, the key. Its QSOs from before activation are not sent, except with the "since …" box.

**Installing secours.op0p.be** (done on 14/11/2026 on 89.117.57.161): DNS A record `secours` → the VPS's IP; copy the package; `sudo tar -xzf …tar.gz -C /opt` then **`sudo bash /opt/remote-station/deploy/install.sh --domaine secours.op0p.be --email … --admin ON6DP --sauvegarde 03:30`** (`tar` alone creates neither the service nor an account: "unknown user remotestation" = `install.sh` not run). Administrator account forgotten: `cd /opt/remote-station && sudo -u remotestation node adduser.js ON6DP --admin`. Update both VPSs together (same version).

**Testing the failover** (outside operating): `sudo systemctl stop remote-station` on remote.op0p.be → 30 s later, secours.op0p.be "ACTIVE"; `sudo systemctl start remote-station` → the backup hands back (event "… control is handed back to it"), remote.op0p.be "ACTIVE". Do not click Save during the test (the counter restarts). Journal: `sudo journalctl -u remote-station | grep Réseau`.

**Sharing (0.42.6)**: `share` setting of a station: `club` (default, QSOs whose TX call is a club callsign — list announced by the master in `net_chal`, kept in `meta` `net_club`), `contest` (QSOs with `contest_id`), `all`. The other QSOs stay in the station's logbook. Masters share everything.

**Versions (0.42.3)**: the master announces its version on connection; the waiting backup master, older than the master → `UPD.installVersion(v)` (same mechanism as 🔔: `update/request` → `deploy/update.sh` → GitHub package checked SHA-256 → `install.sh`), once per version; `"autoUpdate": false` in config.json to turn it off. Never to an older version. Stations: warning only (master's Network screen in orange, message to the station's administrators). The backup must be at least 0.42.3 to align itself (one last update by hand).

**Contest**: see the manual, section 14.6 (same TX call and same contest everywhere, series reset to 1 only once, automatic LoTW / Club Log / QRZ upload turned off in ⚙ Configuration of each server, Cabrillo from the master).

How it works: WebSocket links on `/ws` (HTTPS 443, nginx unchanged), always from the station to the master; HMAC-SHA256 authentication in both directions (the key never travels). Each server keeps the full log (SQLite database); on each connection, each sends the other its changes since the last one received (`changes` journal, `recv:<name>` cursors in `meta`); the most recent version of a QSO wins (`edited` / `created`), deletions leave a trace (`tombs`). Serial numbers: given by the **active master**; its `serials` rows are copied everywhere (`mod` column). Priority 1 master: active once the backup has handed back its data (or 40 s after its start); backup: active if no higher-priority master has answered for 30 s, hands back on its return (`net_moved`: its stations reconnect). Station without a master: **provisional** numbers (local series, orange message). Service journal: lines "Réseau : …".

### FT8 / FT4 / FT2: QSO sequencing and transmission (0.42.20)

- **After a QSO** (list in the FT bar): `cq` (default) = answer the strongest station answering the CQ, then at the end of the QSO the next one that was calling (decoded in the last 2 periods, `seq.waiting` queue), otherwise CQ restarted (`seq.cqRun`, `seq.autoCq`); `first` = answer the 1st one then stop; `stop` = nothing automatic. Stations already worked (same band, same mode, TX call in use, or already done in the series) are never picked up automatically (`isDupeNow`). The watchdog (`ftxWatchdogMinutes`) stops a CQ with no answer.
- **🎨 FT list alerts** (0.42.26): the `worked` message also carries `ent` — DXCC country `D<pfx>`, CQ zones `Z<n>` (ADIF `cqz`, otherwise cty.dat with prefix-specific zones), locators `G<XX99>` → ["band|mode"] under the TX call; decodes carry `cqz`. Colouring on the browser side (settings per browser). The `worked` message is also sent again when the separate window opens (before, stations were struck out there only after a logbook change).
- **Received signal in dBm** (0.42.26): `smeterDb(raw)` of the TRX modules (Yaesu: S0…S9+40 table; Icom: 0120 = S9, 0241 = S9+60), dBm = −73 + dB/S9. Indicative.
- **DXCC table** (0.42.26): `ft_dxcc` accepts `txc` among the callsigns of the member's logbook (`logCalls`, all for an administrator) and returns `calls`.
- **Calling a busy station** (0.42.50): `seqOnDecodes` — the called station (Tx1) answering someone else no longer stops the transmission; `seq.rep` reset to zero (and "No answer" abandon cancelled) while it is busy; notice once per other station.
- **"Not yet confirmed" alert** (0.42.48): the `worked` message carries `conf` (DXCC country `D<pfx>` → "band|mode" of confirmed QSOs: `lotw_qsl_rcvd` or `qsl_rcvd` = Y); alerts `nc` (never confirmed) and `ncb` (not on this band) in the FT lists. Confirmations come from "LoTW synchronisation → Import confirmations" and from ADIF import.
- **Large logbook and smoothness** (0.42.54): with ~200,000 QSOs, the server went through the whole logbook several times after each QSO (`worked` list, DXCC table of the FT page, full `save()` after each automatic LoTW / Club Log / eQSL / QRZ upload): several seconds of blocking, station audio piled up, decoder passes all at +20 s. Fixed: `workedNow` grouped by band then mode (no string per QSO, ~0.3 s for 200,000 QSOs) and `DXCC.peek` (no copy); `worked` message in `bm` format ("band|mode" → callsigns separated by spaces, 2.5 times shorter), formatted only once and sent at most once per 1.5 s; `ft_dxcc` and the TX call list kept in memory by `book.rev`; `Logbook.flush()` (flagged QSOs only) instead of `save()` in `logsync.js` and `log_mark`; `book.rev` no longer changes when nothing is written; LoTW confirmations matched through a "CALLSIGN|band" index (before: a search through the whole logbook per confirmation).
- **Synchro tab → Smoothness** (0.42.54): blocking of the server loop (> 0.4 s, checked every 250 ms; > 2 s also in the service journal: "Serveur bloqué x s") and gap between two station audio frames (> 0.4 s), maximum over the last 2 minutes; plus duration of the `worked` computation and logbook size. Decoder (`lib/digi-worker.js`): a burst of late frames (server or link blocked then catching up) no longer moves the audio clock; a delay is taken into account only if it lasts 2 s (real gap), immediate realignment if the audio is early. "⟳ Set the time" also sends `reset` to the decoder (clock, 150 ms delay, DT history).
- **MONI badge** (0.42.75): TRX with a toggle `moni` command (IC-7300, IC-7760) — MONI badge (orange = on) in the dashboard's VFO A row, repeated in the TRX DIGI / RTTY / CW pages; click = ON / OFF.
- **TQSL 8: duplicates and logbook written earlier** (0.42.97): TQSL also writes "MY_GRIDSQUARE: …" when the location is right; `tqslResult(…, locatorEnvoyé)` only reports a location mismatch if that locator differs from the one sent, otherwise 8 = duplicates (already on LoTW), marked as sent. `run()` writes the logbook (`flush`) right after the upload, before reading the confirmations: a restart during a long read no longer loses the "sent" marks.
- **PSK31 / PSK63 / PSK125 and `<LOGQSO>` tag** (0.44.92): on the RTTY page the speed list offers PSK31, PSK63 and PSK125 (BPSK, receive with AFC and transmit, lib/psk.js); same macros, QSOs logged as PSK31 / 63 / 125 and shown in the page’s LOG box. New macro tag `<LOGQSO>`: QSO logged at once, without the form. Nothing to set on the server.
- **Login box** (0.44.91): title « Welcome to ULTIMATE REMOTE » instead of the station callsigns (ON5VL / OR0L); « Log in with your callsign and the password you received. » (no longer « from the club »), in all six languages.
- **Online help in Dutch, German, Spanish and Italian** (0.44.87 to 0.44.90): /help-nl, /help-de, /help-es, /help-it.
- **SDR page: OpenWebRX / KiwiSDR-style panel** (0.44.86): large frequency to type and band list, modes (LSB USB CW AM FM DATA + others), **digital modes** (FT8 FT4 FT2 WSPR JT65 MSK144 RTTY JTTY SSTV FreeDV FreeDATA CW: open the Remote Station decoders, attached to the dashboard that opened the SDR page — `RSDIGI.prepModePage` prepares mode and calling frequency like the dashboard button), zoom (− + Band All ◎), waterfall (black, contrast, colours).
- **SDR page: wheel = zoom, like KiwiSDR / OpenWebRX** (0.44.85): the wheel on the spectrum or waterfall zooms around the pointer (progressive, down to 1 kHz wide for the RX888; rig scope: one SPAN per gesture); Ctrl + wheel = tuning step; DISP › « Molette sur le spectre » to go back to the old way. Below ~5 kHz, no more detail than the agent's FFT points (≈ 61 Hz; 30 Hz with --fft-max 21).
- **DX Map zoom, BOTA chip** (0.44.84): mouse wheel on the world map (up to ×8, around the pointer), drag to move it, double-click or ⟲ for the whole view; dots, diamonds and star keep their size, thin lines. The WWBOTA chip is called "BOTA" (bunkers), as in the logbook.
- **Translations and help** (0.44.83): SWISSLOG WEB tab and "SWISSLOG Web (mon log)" window of the logbook, azimuthal map translated (EN, NL, DE, ES, IT); French and English help updated (other SWISSLOG Web logbooks, SWISSLOG Web (mon log), azimuthal map); presentation page (4 languages): azimuthal map, DXpeditions, two-way SWISSLOG Web, antenna switch.
- **More readable DX Map, W1AW/9WI in the United States** (0.44.82): lighter coastlines and borders on the dark background; Programs chip « Sans programme » (cluster DX only); the Skimmers box also hides RBN spots relayed by POTA / WWFF; a US call followed by a call area digit and a state (W1AW/9WI, W1AW/4SC, K1ABC/1MA) stays in the United States (AK, HI, PR…: their entity) instead of Malaysia, Sri Lanka…
- **Antenna switch without lock** (0.44.81): the « Commutateur d'antennes » card of the Station page can also be set when the page is opened with the token (« Administrateur : STATION »); the ON6DP / ON4LUC lock stays for the token, speed and stop bits.
- **External antenna switch** (0.44.80): up to 6 antennas on a USB relay board (LCUS), a network relay board (HTTP) or a 4O3A Antenna Genius / clone; buttons in the « Antenne » frame of the dashboard, settings on the Station page, new Windows helper `rs-antennes.ps1` (port 18097) for network switches. Transmitting blocked during a change, after a failed change and on a "receive only" antenna. See "Antenna switch" (section 6).
- **Azimuthal DX map** (0.44.79): **🧭 Azimutale** box of the DX Map — azimuthal equidistant map centred on the locator of the TX call in use (antenna bearing, distance, long path dotted); dots of the spotted countries, click = country card and bearing.
- **SWISSLOG Web per operator** (0.44.78): Logbook › Synchronisation › "SWISSLOG Web (mon log)…" — each operator links their own SWISSLOG Web (address + "Synchroniser avec Ultimate Remote" key): their QSOs made here under their call (and /P, /M…) go there at once, those of their SWISSLOG Web arrive here every minute, under their calls only; an administrator can set the link of any call. Keys kept on the server, never sent back to the browser (SWISSLOG Web 4.61 or later for sending).
- **Other SWISSLOG Web logbooks** (0.44.77): Logbook › SWISSLOG WEB, "Autres carnets de SWISSLOG Web à relever" (e.g. OP0P OR0L) — their QSOs also arrive in the logbook, each under the logbook's call, with its own read counter; "Tester" lists the SWISSLOG Web logbooks (4.60 or later). An added logbook is read in full (history included).
- **“DX news” bar always scrolls** (0.44.76): the bar also scrolls when Windows turns animations off (the “Animation effects” setting, seen by the browser as `prefers-reduced-motion`); it still stops under the mouse. The server reads the NG3K feed at most every 3 hours (instead of 6) and the page asks for the list every hour, without being reloaded.
- **“DX news” bar** (0.44.75): the DX Map shows, below its title, a scrolling bar of the DXpeditions on the air and of those starting within 60 days (call, country, dates; click = QRZ page). The server reads the **NG3K ADXO** RSS feed (`https://www.ng3k.com/adxo.xml`, calendar by Bill Feidt NG3K, credited in the bar) at most every 6 hours and only when a page asks for it, and serves it as JSON on `GET /api/dxped` (`{ generated, source, source_url, items: [{ call, country, start, end, qsl, info, url }] }`). `"dxped": false` in `config.json` turns it off; `dxpedUrl` changes the feed address. The bar (`public/js/dxticker.js`) is the same as on CC User Web 3.15, cluster.op0p.be and dx.op0p.be.
- **Site name in Google** (0.44.74): the home page `/` (login page) no longer has `X-Robots-Tag: noindex`; it carries `WebSite` data (name “Ultimate Remote”, `url`, `alternateName`), a canonical tag and a description, built from the server address (`Host` header). Without them, Google could not find the site name and used the name of another site on the parent domain. `/index.html` stays noindex. The app manifest (install on a phone) is now named “Ultimate Remote”.
- **Facebook and social network previews** (0.44.73): `/robots.txt` has a separate group for link-preview robots (`facebookexternalhit`, `Facebot`, `Twitterbot`, `LinkedInBot`, `WhatsApp`, `TelegramBot`, `Slackbot`, `Discordbot`): only `/station`, `/api/`, `/agent/` and `/ws` are closed to them. With only the `Disallow: /` + `Allow` rules, Facebook did not read the presentation page (preview without title or image).
- **Preview image for Facebook and other networks** (0.44.72): `public/img/pres/og-fr.jpg`, `og-en.jpg`, `og-nl.jpg`, `og-de.jpg` (1200 × 630, title, tagline and screenshots of the dashboard and the SDR page), announced by `og:image` and `twitter:image` of each language of the presentation page. After an image change, Facebook keeps the old preview: Facebook Sharing Debugger → "Scrape Again".
- **Sitemap readable by Google** (0.44.71): `/robots.txt` also allows `/sitemap.xml` (the `Disallow: /` rule blocked it: Search Console showed "Couldn't fetch").
- **Document titles** (0.44.70): `README.md` is titled "Ultimate Remote" followed by the version (updated with each release by the release script); `MANUEL.md`, `USER-MANUAL.md` (`native/manual2md.js`) and `windows/LISEZMOI-WINDOWS.md` are titled "Ultimate Remote — …".
- **Public presentation page and search engines** (0.44.69): `/ultimate-remote` (French), `/ultimate-remote/en`, `/nl`, `/de`: a page without login that presents the software (flyer texts, screenshots in `public/img/pres/`), produced by `tools/presentation/build.py` (`public/presentation*.html`; `__UR_VERSION__` replaced by the running version). Tags for search engines: `canonical` and Open Graph to https://remote.op0p.be, `hreflang`, structured data `SoftwareApplication` and `FAQPage`. `/robots.txt`: only `/`, `/ultimate-remote`, `/img/` and `/fonts/` are open to robots; `/sitemap.xml` lists the 4 pages (address taken from the Host header). All other HTML pages (dashboard, login, help) carry `X-Robots-Tag: noindex`. The page's images are cached for a week. Link "What is Ultimate Remote?" below the login form. Google Search Console: property `remote.op0p.be` (verified by a DNS TXT record), then submit `https://remote.op0p.be/sitemap.xml`.
- **Windows installer 0.44.68** (0.44.68): `RemoteStation-Setup-0.44.68.exe` rebuilt (`windows/build.sh`, NSIS 3.09), the first since 0.42.42: it brings `drmd.exe`, `drmgen.exe`, `drmrs.exe` (digital SSTV), `fdvd.exe` (FreeDV), `fdatad.exe` (FreeDATA) and everything that changed since to Windows. `WIN_INSTALLER` (`server.js`) = 0.44.68: "Pair a PC…" gives this new link. Server under Windows: run this new installer (data kept).
- **Administrator guide translated** (0.44.67): `ADMIN-GUIDE.md` (English), `BEHEERDERSGIDS.md` (Dutch), `ADMINISTRATOR-HANDBUCH.md` (German), release notes included; the French guide stays the reference. Links between the four at the top of each guide, in `README.md` and `LISEZMOI.md`; English help (`help.html`): points to `ADMIN-GUIDE.md`. With each release, the note goes into all four guides.
- **Printed help** (0.44.66): `css/manual.css`, `@media print` — keys and buttons (`.k`, `kbd`) on a light background (they were black on black when printed or in PDF) and `h4` headings in dark yellow.
- **SDR page: header** (0.44.65): "Ultimate Remote SDR" and the server version (`/api/info`, then `hello.version`) instead of "SDR" and the station callsign; hidden on a phone.
- **SDR page: DATA / RTTY widths up to 4.0K** (0.44.64): the Yaesu FILTER panel offered in DATA, PSK and RTTY the same widths as in CW (50 … 2.4K), without 3.0K or 4.0K (useful in FT8). Lists per mode: SSB 1.8K … 4.0K, CW 50 … 2.4K, RTTY 250 … 4.0K, DATA / PSK 250 … 4.0K (nearest width in the driver's table).
- **SDR page: filter edge handles** (0.44.63): separate handles (`.pb-g`, 4 per slice: left / right edge, spectrum / waterfall), above the slice line (in SSB the edge is 300 Hz from the line: a few pixels in a wide view, and the line caught the gesture → tuning instead of widening). "BW … · max" label when the dragged edge goes beyond what the TRX allows (SSB 4.0K on Yaesu rigs, FIL width on the IC-7300). Passband narrower than the handles (< 16 px): the direction of the first movement picks the edge.
- **SDR page: filter edges and one panorama per VFO** (0.44.62): passband edges can also be dragged in the waterfall (`.pb-e::before` handles), and on Yaesu rigs: `dragEdge` → `yaesuEdge` picks the nearest `width` (driver's table) and sets `shift` (IF SHIFT, 20 Hz steps) so that the edge not being dragged stays in place; `widthSet` turns NARROW off first and sends WIDTH only once NARROW is read as off (the server refuses WIDTH while NARROW is on). Icom: `icomEdge` (TWIN PBT); IC-7760, wider than the filter → `filWi` (1A 03) widened. Shift = both edges. Yaesu FILTER panel: `NAR`, `SHIFT 0`. RX888 / simulated: two panoramas (`twoSdr()`: TRX with two receivers, SUB in use, DISP option `rs.sdr.two`); views `L.vw[0]` / `L.vw[1]` (kept in `rs.sdr.view` / `rs.sdr.viewB`); `sdr_view` carries `w` (0 top, 1 VFO B), `SdrAgents.views` keeps two views per page and `sdr_line` is relayed with `w`; `on:false` without `w` = no more views at all. Automatic dB scale per panorama. Panoramas still needed are kept (waterfall included) when the layout changes.
- **Yaesu FT-710 (on trial)** (0.44.61): driver `js/ft710.js` on the Yaesu base, from the official CAT manual (edition 2212-B, ID 0800); documented commands only. Differences from the FTDX10: TUNE `AC003` (tuning in progress and HI-SWR read through `RI0`), no roofing filter (`RF`), CW / DATA widths 50 … 3000, 3500, 4000 Hz (Table 3), MOD SOURCE `EX010114` / `EX010214` / `EX010313` (1 = USB), PC KEYING `EX020115` (2 = DTR), CW in memory TEXT 5 (`EX020210` = 0, `KM5`, `KY05`, stop `KY00`), equaliser `EX030302`–`EX030319` (BWTH 00–10), squelch 000–100, PROC 001–100. Added to the catalogue, the server (`DRIVERS`) and the pages (dashboard, Station, front panels, SDR). No front-panel page (no photo). To check at the first try on the real TRX.
- **SDR page: simulated RX888** (0.44.61): `sim` source (SRC → "Simulated RX888 (demo)", or "Test without RX888 (simulation)" when nothing else is available). 0–60 MHz spectrum computed in the browser (`simFrame`, 10 frames/s, in dBFS like the agent): noise floor stronger at the bottom, keyed CW, FT8 in 15 s periods, SSB, AM broadcasting, fixed carriers and a signal at each cluster spot; "SIMULATION" banner. Nothing is asked of the agent or the server; clicks tune the real TRX. 📡 SDR button now always shown (dashboard, front panels).
- **SDR page: control shared with the dashboard** (0.44.60): the SDR page announces itself (`sdr_page`); `sdrShared(conn, m)` lets its `set` through when control belongs to another tab of the **same callsign** — frequency, mode, band and non-transmit settings; refused: `power`, `transmits` commands (TUNE, voice memories), `seq`, `tx` group. Control stays with the tab that has it (`controllerCid` unchanged): the dashboard follows and stays ready to transmit; the SDR page's activity counts for control (`lastCtrlActivity`). Page button: "Main partagée" (shared control).
- **SDR page: slice B only when SUB is in use** (0.44.59): `subShown(s)` in `js/sdr.js` — B shown if `dualRx` = 1 (Yaesu DUAL RX, IC-7760 DUAL WATCH), `vfoSel` = 1, B chosen on the page or transmit VFO B (SPLIT); `dualRx` state unknown: shown. Same rule for the receiver of the IC-7760's other scope.
- **SDR page like SmartSDR, SDR agent for the RX888** (0.44.58): `/sdr` page (`sdr.html`, `js/sdr.js`, `css/sdr.css`); TRX scope (`scope_sub` subscription only when it is shown) or SDR agent lines (`sdr_view` { lo, hi, n } renewed every 20 s, `sdr_line` { lo, hi, db0, dbs, d }). Server: `lib/sdr-agent.js` (pairing by code, `logs/sdr-agents.json` registry, grouping of views), public state `sdr` (agent in service, sample rate, range, resolution) and `sdrAnt`. Agent: `agent/agent-sdr.js` + `agent/agent-sdr.cmd` (downloaded from `/agent/…`). 📡 SDR buttons on the dashboard and the front panels (TRX with a scope or a paired agent). Section 6 "SDR page and SDR agent", help 11.2.
- **Online help: section 11.1 rewritten** (0.44.57): "TRX front panels" — table of the six TRX (address, digital-mode page, receivers), then one subsection per TRX (`<h4 id="face-ftdx101">`… `face-ic7760`) with the screen as a list and the keys, knobs and menus in tables, instead of one long paragraph per TRX; in French and English (the other languages reuse English for these new segments). `h4` style added to `manual.css`. The top of the help (title, sections 1 to 7) no longer names the club's callsigns or server: "the station", "your server".
- **SSTV: right callsign on the picture** (0.44.56): `digi.js` redoes `ssCompose()` when `myCall` changes (server hello with `digiCall`, TX call from the state); before, the `<MYCALL>` text of the picture to transmit kept its default value as long as the text lines were not touched again.
- **Completing name / QTH / locator from QRZ.com** (0.44.55): `log_qrzfill` { ids } (selection) or { q, f } (the view: `lgFilter(book.query(…))`, like "Displayed view"), { stop }, { status }. QSOs kept: `qfNeed` (empty name, or empty QTH / locator except for a callsign with "/"), then `logCanEdit`. `qrzFillMany`: one `qrzx.lookup` search per base callsign (`qfBase`: without /P, DL/…), one after the other (150 ms pause), 3000 callsigns at most per pass, 3 QRZ.com errors in a row = stop; fields through `qrzAdd` (shared with `qrzFill` of new QSOs: name in title case, QTH, locator, US state; callsign with "/": the name only); writing through `book.fillMany` (empty fields only, one transaction per 200 QSOs). Progress `log_qrzfill` { st } every 3 s, summary { end } + notice, `log_qrzfill` journal. `cfg.qrzXmlUrl` (http://127.0.0.1… only): fake QRZ.com for tests.
- **SWISSLOG WEB: clearer messages** (0.44.54): "Fetch now" also answers when the "Fetch QSOs from SWISSLOG Web" box is not ticked or there is no key (before: nothing); "Test" says "fetching not started yet" instead of "no. null" (`null >= 0` is true in JavaScript: test `typeof c.after === 'number'`) and reminds you to tick the box.
- **SWISSLOG Web → logbook** (0.44.53): SWISSLOG WEB tab of ⚙ Configuration, settings `logCfg.swl` of `logbook-config.json` (`enabled`, `url`, `key` — secret, never sent back: `SECRETS.swl` —, `from` "all" / "now", `every` 30–3600 s, cursor `after` = last SWISSLOG Web QSO number fetched, `null` = to start, reset to `null` if the address, the key or the start changes, or with "Start again", `by` = administrator who set it, author of the QSOs). `swlPoll()` (15 s after start-up then every 15 s, fetches if `every` has elapsed; `log_swl` { now } = right away) calls `GET <url>/api/link/qso?after=N&limit=1000` with `Authorization: Bearer <key>` (SWISSLOG Web 1.97: File › Synchronise with Ultimate Remote, a key separate from the PC program's, its cursor is not touched); `after=-1` returns only the highest number (start "from now on"). The ADIF received goes through `IMPORT.ImportJob` (same path as the .ADI import: STATION_CALLSIGN of each QSO, always filled in by SWISSLOG Web; duplicates same callsign / band / mode within 30 min; QSOs marked "already sent", no LoTW / eQSL / Club Log / QRZ / UDP upload, so no loop with the UDP line to SWISSLOG Web), then `log_changed` and `sendWorked`. State in memory (`swlSt`) in `logCfgPublic().swl.state`; `swl_pull` journal. "Test" = `log_test` service `swl`. Measured: 30,000 QSOs fetched in 2 s, about 2 KB of memory per QSO in the logbook.
- **Dual receive: adjustable width of VFO-A and VFO-B** (0.44.52): `.ft-abgrip` handle (created by `digi.js` at initialisation, added last in each `.ft-wfrow`, `.dg-cols`, `.ws-cols` and `.cw-rxrow` of the centre so as not to upset the `:nth-child` rules), visible only in `.ft-dual`, laid on the grey line at `left: var(--ft-ab, 50%)`. The `--ft-ab` variable (percentage, on `#centerPanel`, 30 to 70 %, kept in `localStorage` `rs.dg.ftab`, double-click = 50 %) sets the grids: waterfalls `calc(var(--ft-ab) - 6px) 1fr` (12 px gutter), four FT8 / JTTY columns `calc((var(--ft-ab) - 4.5px) / 2)` × 2 then `1fr 1fr` (6 px gutters + 9 px margin of the line), WSPR like the waterfalls, CW `flex-basis` of column A (above 1100 px): the line of the lists falls exactly under that of the waterfalls. While dragging, `sizeCanvas()` (once per frame) realigns both waterfalls. Below 1100 px (waterfalls one under the other): no handle for the waterfalls, the FT8 columns and CW.
- **Guide in Ultimate Remote's name** (0.44.51): title "ULTIMATE REMOTE — administrator guide", no more mention of the club's callsigns in the examples (ON4ABC / OR4ABC instead); **Member** role = anyone holding an amateur radio callsign, from any country, who transmits within the licence of their country (help, section 3, likewise). `User-Agent` header of the POTA / WWFF / Spothole / WA7BNM requests: `UltimateRemote/<version> (github.com/on6dp/Ultimate-Remote)`. The Windows installer's labels ("Remote Station - Page Station", "Serveur Remote Station", Start menu "Remote Station") stay as they are until it is rebuilt.
- **GitHub repository renamed** (0.44.50): the public repository is now called **github.com/on6dp/Ultimate-Remote** (formerly on6dp/remote-station; GitHub redirects the old address). The update check (`lib/update.js`, `RAW`), `deploy/update.sh`, the Windows installer link in the logbook, the User-Agent header (`lib/xota.js`, `lib/contests.js`) and the manuals use the new name. The installation folder stays `/opt/remote-station` and the archives keep their name `remote-station-X.Y.Z.tar.gz`. A server older than 0.44.50 still looks at the old address: if 🔔 does not offer 0.44.50, install it once by hand.
- **Login open to radio amateurs worldwide** (0.44.49): `auth.validCall` (`lib/auth.js`) no longer requires a Belgian prefix. Allowed: an amateur callsign in ITU format (`HAM_RE`: prefix of 1 or 2 letters, digit + 1 or 2 letters or letter + digit; 1 to 4 digits; suffix of 1 to 4 characters starting and ending with a letter; 3 to 10 characters) whose prefix belongs to a DXCC country in `lib/data/cty.dat` (`auth.hamCall`), or a Belgian `ONL…` listener. Refused: any free identifier (HELLO, ADMIN, ROOT, TEST…), even through `--exception`. Applies to the dashboard login, to the return of a remembered session, to the Station page, to `adduser.js` and to `importusers.js`. `onlyPrefixes` (empty by default) allows restricting again; `allowedPrefixes` of old `config.json` files is ignored. The Belgian licence rules (ON2 100 W, ON3 25 W and its bands, ONL listen only) remain by prefix; a foreign callsign gets `defaultMaxWatts`. Translated help: `/help-nl`, `/help-de`, `/help-es`, `/help-it` return the English help as long as `public/help-xx.html` is not built, and these languages are removed from the manuals menu (`helpBuilt`).
- **FreeDATA (messages over an OFDM modem)** (0.44.48): `fdata` tab (`digi.js`, `FDATA_PANE` pane, `fd_*` messages). Modem: `lib/bin/fdatad` (`native/freedata/fdatad.c`, linked to codec2; `CODEC2=… MINGW=… native/freedata/build.sh` for Linux and Windows) — modes DATAC0…DATAC14 and the custom "data_ofdm" modes set like `freedata_server/codec2.py` (OFDM 200 / 250 / 500 / 1700 / 2438: same parameters, unique words and filters); `fdatad rx` listens to DATAC13, DATAC14, DATAC4, OFDM500, DATAC1 and OFDM2438 (≈ 20 % of a core), `fdatad tx` does preamble + frame + CRC16 + postamble like `modulator.py`. Protocol: `lib/freedata.js` (port of FreeDATA 0.18: frames from `data_frame_factory.py`, CRC24 / CRC32, callsigns on 6 bytes, locators on 4, ARQ ISS / IRS sessions with speed levels DATAC4 / OFDM500 / DATAC1 / OFDM2438, JSON messages compressed in raw zlib, type 20); `lib/freedata-modem.js` (process, 12 ↔ 8 kHz). Server: FreeDATA section of `server.js` — modem started as long as a FreeDATA page is open (`conn.digi === 'FREEDATA'`), audio muted during our transmissions (then sync reset), transmission through `audioprep` (`kind: 'fdata'`, starts as soon as the Station page has the signal; `onEnd` / `onFail` in `stopPtt` / `ftxCancel`), only if the operator in control has the page open (`fdataTxBlock`); automatic answers without refreshing `lastCtrlActivity`. Messages: `freedata/messages.json` (500 at most, never published, `.gitignore`). Our time-outs are FreeDATA's plus the audio delay (`digi.latency`) and 1 s. GPL v3 licence (TIERS.md).
- **Calling frequencies and page height** (0.44.47): `digi.js` — `trxCovers()` greys out in the calling-frequency lists (`dialList`) those outside the `FREQ_MIN` / `FREQ_MAX` of the TRX in service; `qsyTo()` refuses them with a notice instead of letting `app.js` bring the frequency back to the TRX limit (2 m on an FTDX101 gave 75.000 MHz), puts the list back on the real band when it refuses (no control, transmission in progress) and, 4.5 s after a QSY, warns if the TRX did not follow. Changing the page's mode (FT8 → MSK144…): an automatic transmission of another mode started by this operator is stopped (`ftx_stop`). `zoom.js` sets `--vhz` (window height ÷ zoom, in px); `rp.css` uses it instead of `100vh / var(--zoom)`, which some Chrome versions do not handle the same way (TRX DIGI page stopping at 4/5 of the window with a 125 % zoom).
- **MSK144 (meteors), its own page** (0.44.46): `msk` tab (`digi.js`, `FT_PANE_MODE`) reusing the FT8 window with `mode = 'MSK144'` (`.msk-pane` class: FT8/FT4/FT2, split, HOUND, "2 at once", QO-100 buttons hidden; `#dgMskPer` list). Encoding: `public/js/msk144.js` (77 bits from ft8_lib — `ftx-enc.wasm`, also loaded by the server — then CRC-13, LDPC (128, 90), 144-bit frame with two sync words, MSK at 2000 baud on 1000 / 2000 Hz, repeated until 0.4 s before the end of the period); the server builds the signal (`mskWave`) and sends it through `audioprep` like RTTY (Station page: `audiotx` capability, nothing to change at the club), start through the FT path (`ftxSlot`, `FTX_LATE.MSK144` 6 s, cut at the end of the period). Decoding: `lib/msk144dec.js`, JavaScript port of the WSJT-X real-time decoder (`msk144_decode`, `msk144spd`, `msk144sync`, `msk144decodeframe`, `bpdecode128_90`, `unpack77`, hash tables), in `digi-worker.js` by blocks of 7168 samples every 3584 (0.3 s), averages of 1 to 3 frames (depth 2), ± 50 Hz around 1500 Hz; about 50 ms of computing per block. Period: `mskPeriod()` (`msk_per` setting 0 / 15 / 30 of the operator in control; AUTO: 15 s below 100 MHz, 30 s above), state `msk: { p, set }`, `FTX_SLOT.MSK144` is an accessor. No waiting for the normal pass (`ftxHoldUntil`) nor `ftxretune`. Logbook: mode `MSK144` (ADIF MODE=MSK144); DXCC table 6 m / 4 m / 2 m / 70 cm. Translations: `tools/i18n/ui-9.tsv`. GPL v3 licence (see TIERS.md).
- **OK1CDJ's QO-100 skimmer in the FT page** (0.44.45): `🛰 SKIMMER` button (`#dgQoSk`, `digi.js`, visible with the QO-100 box): the site https://qo100.ok1cdj.com/ as it is in a `#dgQoPane` frame (`sandbox`, `referrerpolicy=no-referrer`) over the right of `.dg-cols`, adjustable width `--qo-w` and height (`rs.dg.qoskW`, `rs.dg.qoskH`, open: `rs.dg.qoskOn`), loaded only when the FT page is shown; Shift + click or "↗ Window": `public/qo100.html` (window `rs-qo100`, position kept by `winpos.js`). `server.js`: `GET /api/frameok?site=qo100` (fixed list `FRAME_SITES`, no open relay) reads only the site's `X-Frame-Options` and `Content-Security-Policy: frame-ancestors` headers, at most every 6 h (10 min if unreachable): `ok` false → separate window directly. No data from the site is copied or relayed (no public API nor terms of use). Translations: `tools/i18n/ui-8.tsv`.
- **Logbook: Frequ, Ref. and Contest after QRZ, translations** (0.44.44): heading "MHz" → "Frequ" (tooltip "Frequency (MHz)") in the logbook, TRX SSB and FreeDV; `logbook.js`: default order `DEF` (Ref., Contest after QRZ), the table is still built in the `NAT` order then reordered; a kept order (`rs.lgord`) equal to `NAT` is replaced by `DEF`. `i18n.js`: an "A — B" tooltip without a full translation is translated piece by piece. `tools/i18n/ui-7.tsv`: English titles of the French version (Station meters…), tooltips of the DX Map, TRX CW / SSB, FreeDV, front panel, Station page.
- **Translated tooltips, logbook headings** (0.44.43): `i18n.js` also translates the `title` attribute (`ATTRS`), like `placeholder` and `label`; `tools/i18n/ui-6.tsv` (≈ 330 tooltips: dashboard, VFO, voice, CW key, propagation, `digi.js`, `logbook.js`). Tooltips built from pieces ("Starts sequence no. …") and those of the FreeDV, TRX CW, front panel, Station and DX Map pages will come in a following batch. Logbook: column headings in 11 px (`.lg-table th`), `fitHeads()` of `logbook.js` widens a column narrower than its heading (on loading, on language change, on resizing). Version tooltip: "Version of Ultimate Remote".
- **Translations, batch 0.44.42**: new file `tools/i18n/ui-5.tsv` (≈ 150 texts: AF spectrum reminder, DX Cluster menu, TRX `label:` labels in French, digital-mode notes, online logs Configuration window) and rules (Auto screen size, RTTY / JTTY transmit notes). `logbook.js`: reminder "Only you know these credentials" split into one sentence per service (`<span>`), "by Ultimate Remote" (instead of Remote Station), "An application password" in a single piece. `digi.js`: the CW transmit note showed code ("' + (rtTx ? 'B' : 'A') + '") before the first transmission. `.lg-mlist` menus: `width: max-content`, entries without line breaks. Tooltips (`title` attribute, `<title>` of SVGs) are not translated yet.
- **Propagation page header** (0.44.41): `header` grid in `prop.html`: the Ultimate Remote card (`.rscard` of `clocks.js`, always added last) on the left, the title in the centre, the time of the readings below; stacked below 900 px.
- **Full Propagation page** (0.44.40): `propdash.js` / `propcalc.js` / `propdash.css` leave the dashboard for `public/prop.html` (`window.RSPD_PAGE = true`: no title nor link to the page, plus an "HF conditions (hamqsl)" day / night box). The **PROPAGATION** button (`#propBtn`, `digi.js`) opens `/prop` in window `rs-prop` (position kept by `winpos.js`). The page connects to the dashboard that opened it (`window.opener.RSHOST`: `tap` for `prop`, `cl_all`, `cl_add`, `pd_where`; `api.send` for `cl_sub` every 55 s, `pd_where`, `prop_get`); without a dashboard, its own `prop_watch` connection (indices only; a locator is computed in the page, a callsign needs the dashboard). **MODES** label (`.ctab-lbl`, not clickable) in front of the mode tabs.
- **PROPAGATION button, logbook on arrival** (0.44.39): `digi.js` reopens the dashboard on `log` (as before 0.44.32); the `events` tab is no longer at the start of the row (no more MODES tab): it is the **PROPAGATION** button (`.ctab.ctab-prop`, same style as LOGBOOKS) added to the right of LOG QSO. Separate DIGI window open: the centre goes back to the logbook.
- **Band-change reminder, one tight line** (0.44.38): `#bandWarn` (TUNE reminder) shown 5 s after the band change (`render`, `warnAt`, timer `render.wt`), then hidden, even without TUNE; the HI-SWR block stays shown as long as it lasts. Label in `position: absolute` on the top edge of `.tune-panel` (bold red, blinking 0.6 s): it no longer counts in the width or height of the band row. `fitTune` tries `one-row`, then `one-row tight` (50 px buttons, labels at their width, reduced spacing), otherwise two lines.
- **"Modes" tab again** (0.44.37): the dashboard's `events` tab takes back the name "Modes" ("Propagation" from 0.44.32 to 0.44.36); the "PROPAGATION" title returns in front of the LOCATOR box (`.pd-h`). Still shown on arrival.
- **BANDS then STEP** (0.44.36): in `index.html`, `.band-row` comes before `.toolbar` of the `bands` box; in `one-row`, BANDS in column 1 and STEP in column 2 (`fitTune` also compares the heights with and without `one-row`). `#bandKeys` and `#stepKeys` buttons: 60 px wide (50 px below a 1,700 px screen), 10 px bold white; BANDS and STEP labels of 66 px.
- **Pictures of the Propagation tab** (0.44.35): D-RAP box removed (the picture did not show); a picture in error hides its box (`hidden`), it comes back when the picture loads at the next quarter of an hour.
- **STEP / BANDS on one line** (0.44.35): `#spw` removed from the dashboard (the band strip of 0.44.34 too: `drawMini` deleted; spots are now requested only for the Propagation tab). `app.js` (`fitTune`) tries the `one-row` class on `.tune-panel` (band row in column 2, row 1, buttons a bit tighter) and removes it if the STEP bar, the band row or `#bandKeys` overflow; recomputed through `ResizeObserver` and on resizing. The `SPW.strip` indices stay in the title of the TRX DIGI / SSB / CW pages.
- **Dashboard: band strip, TX CALL, SYNCHRO** (0.44.34): `#spw` (to the right of STEP / BANDS) no longer shows the indices (`SPW.strip` is no longer called by `app.js`) but the bars of `propdash.js` (`drawMini`, class `spw-bands`; `spb-s` without the words below 640 px wide, `spb-xs` without a header below 380 px); click = Propagation tab. Spots (`cl_sub`) are requested as long as the Propagation tab **or** this strip is visible; tab hidden, only the bars are recomputed (every minute and when spots arrive). The indices of the Propagation tab take the blue frame of the old strip, short labels (`s` of `SPW.tiles`), boxes at the width of their content (one line when it fits). Band table: columns Band, F2, NVIS, hamqsl at the width of the content. `digi.js`: no more SYNCHRO tab on the dashboard (still on TRX DIGI); TX CALL (`#txCallSel`, class `tb-txc`) to the right of LOG OUT, or at the start of the 2nd line (`#tbR2L`, after FOLLOW) if the 1st line is too short (`placeTbTxc`, on tab change and on resizing).
- **"Bands from JO20" bars** (0.44.33): `.pd-bb` box of `propdash.js` (`drawBars`). "Now": enriched spots kept by the dashboard (`cl_sub`), last 15 minutes, spotter less than 2,000 km from the locator (count of DX heard) or DX less than 2,000 km away (count of distant spotters); positions = those of the enriched spots (locator from the comment, otherwise centre of the DXCC entity). Rating: Wide (≥ 3 continents and ≥ 6,000 km), Open (≥ 3,000 km), Average (≥ 3 stations), Weak, Silent (no spot). "Forecast to the DX": current hour of the last path computation (`LASTPATH`), same MUF / FOT / LUF as the grid. Choice kept in `localStorage` `rs.pd.bmode`. No PSK Reporter: only the cluster spots.
- **Propagation tab on arrival** (0.44.32): `digi.js` opens the dashboard on the `events` tab, renamed "Propagation" (before: the logbook, `log`); separate DIGI window open: the centre also goes back to `events`. The logbook is now loaded only on the first click on LOGBOOKS (`RSLOG.show()`). The DX Cluster button stays in the logbook bar. `propdash.css`: brick-wall grid (`grid-auto-rows: 4px`, `grid-auto-flow: row dense`); `pack()` of `propdash.js` gives each box `grid-row-end: span n` from its `offsetHeight` (CSS pixels: `getBoundingClientRect` would count the AUTO 130 % zoom), wide boxes (`pd-w2`) span 2 columns when there are at least 2, indices are spread over balanced lines; recomputed through `ResizeObserver`. Dashboard tabs a bit tighter (`padding-inline` 9 px, 7 px below 1,700 px) so that "PROPAGATION" fits on the line.
- **HF path forecast, VHF, Moon, showers** (0.44.31): `public/js/propcalc.js` (pure functions, testable under Node) + new boxes of `propdash.js`. Path: foF2 at the reflection point = model from the sunspot number (hamqsl) and the sun's elevation, corrected by the measured / model ratio of the nearest KC2G ionosonde (less than 1,500 km, measurement less than 2 h old, ratio bounded 0.6 to 1.6); M factor by the secant law (layer at 300 km, Earth's curvature); hops of 4,000 km at most, path MUF = the lowest of the control points (middle, or middles of the first and last hop); FOT = 85 %; heuristic LUF (sun at the control points, sunspots, number of hops). An estimate, not VOACAP. Destination: message `pd_where {q}` → the server answers `pd_where {la, lo, n, p}` (converted locator, or prefix / callsign through the server's DXCC table); last destination kept in `localStorage` `rs.pd.to`. VHF: spots from 6 m to 23 cm less than an hour old (kept 65 min), locators and keywords (`<ES>`, `<TR>`, MS, AURORA, EME, TEP…) read in the comments. Moon: simplified ephemeris (parallax included), EME losses = 10·log((4π)³ r⁴ / (σ λ²)) with σ = 0.065 × disc area. Showers: table of the usual dates. Tab titles: "Ultimate Remote — page" everywhere; the dashboard shows only the name (`brandName`), without the callsign; `i18n.js` now translates each piece of the title.
- **Modes tab = propagation** (0.44.30): `public/js/propdash.js` + `public/css/propdash.css` replace the display of the station journal (kept hidden in `#evLog`). Data: `prop` message (lib/prop.js now sends `rt.ionos`, all KC2G ionosondes with a measurement less than 3 h old: code, name, position, MUF 3,000 km, foF2, M(3000)F2) and enriched spots (`cl_sub` sent by the dashboard every minute while the tab is shown; never cut, the DX Map can use it; also makes the POTA / WWFF / Spothole programmes be read during that time). Everyone's locator: `localStorage` `rs.pd.grid` (nothing on the server). Pictures loaded by the member's browser, without a referrer: NASA SDO (`sdo.gsfc.nasa.gov/assets/img/latest/latest_512_0193.jpg`, `latest_512_HMIIC.jpg`), NOAA SWPC (D-RAP `images/animations/d-rap/global/d-rap/latest.png`, aurora `images/aurora-forecast-northern-hemisphere.jpg`) — public domain; a missing picture shows a link to its source.
- **🌐 and DX CLUSTER moved** (0.44.29): the language button follows `#meCall` (dashboard, front panel; elsewhere, always to the left of FOLLOW); in the dashboard, `.dxc-wrap` (DX CLUSTER ▾ and its menu) is moved by `app.js` into `.lg-bar`, just before `.lg-awm` (🏆 Awards); the menu opens upwards or downwards depending on the room, the list of clusters scrolls (`--dxc-room`).
- **"Ultimate Remote" name on all pages** (0.44.28): tab titles (dashboard and login page: callsigns + `brandName`), page headers, menus, messages (update, app installation, disabled account, Station page), web cluster badge ("Ultimate Remote DX Cluster"), installed app (`manifest.webmanifest`), manual titles. **Deliberately unchanged**: the Windows installer (Start menu "Remote Station", component "Serveur Remote Station", until it is rebuilt), the ADIF / Cabrillo headers and the program name sent to logging software over UDP ("Remote Station", so as not to break anything on their side), the name of the application registered with Club Log, and the running text of the manuals.
- **Title box** (0.44.27): it shows the application name, **"Ultimate Remote"**, and the version ("V.0.44.27") instead of `clubName` and the location; new optional key `"brandName"` in `config.json` for another name (`clubName` stays the title of the tab, of the login page and of the statistics). The local-time clock (LIÈGE) is removed: UTC and the date remain.
- **WA7BNM Contest Calendar** (0.44.26): `lib/contests.js` reads the RSS feed `https://www.contestcalendar.com/calendar.rss` (contests of the next 8 days) **at most every 6 hours**, and only when a DX Map page asks for it (`cl_contests` message). Its terms of use (contestcalendar.com/terms.php) allow this RSS feed on a club's site, under the title "WA7BNM Contest Calendar" and with links to its site: the page keeps that title (never translated) and each contest links to its page. The iCal feed, however, is for personal use only, and the XML / JSON data need written agreement: do not use them without that agreement. `"contests": false` in `config.json` hides the box; journal: `[concours] …`.
- **Ultimate Remote logo** (0.44.25): `public/img/rs-logo.svg` (original drawing: a transmitting mast linked to a laptop) replaces the club's old emblem at the top of the pages (dashboard, front panel, detached window, clock box of the mode pages, DX Map…). The old `on5vl-logo.png` stays in `public/img/`.
- **Programme spots** (0.44.24): `lib/xota.js` reads, **only while a DX Map page is open** (10 min after the last one), POTA (`api.pota.app/spot/activator`, every 60 s), WWFF (`spots.wwff.co/static/spots.json`, 60 s; Spotline asks for at most one read every 30 s) and Spothole (`spothole.app/api/v3/spots?needs_activity=true&limit=500`, 120 s; public-domain code, M0TRT's open API) of which we keep the spots coming from the programmes (SOTA, GMA, LLOTA, WWBOTA, HEMA, ZLOTA, WOTA…, not those of the clusters or the RBN, nor POTA / WWFF already read at their source). Header `User-Agent: UltimateRemote/<version> (github.com/on6dp/Ultimate-Remote)`. Sent to the subscribed pages (`cl_all` / `cl_add`, source state `cl_xs`). Settings (`config.json`, optional): `"xota": false` turns everything off; `"xotaSources": { "spothole": false }` turns one source off; `"xotaUrls"` for other addresses (tests). Journal: lines `[xota] …` (first successful read, errors).
- **Top banner on one line** (0.44.23): `#tbRow2` is no longer forced onto a 2nd line (`flex: 1 1 auto`, `.tb-right` stretches): 🌐 and FOLLOW THE OPERATOR follow DX CLUSTER, STATS … HELP pushed to the right; the whole group wraps if there is not enough room. The alignment of FOLLOW under TAKE CONTROL (`align()` of `digi.js`) is removed.
- **DX Cluster ▾ menu** (0.44.22): "🌍 DX Map" stays on one line (class `dxc-ml`), its description wraps on the right.
- **Top bar** (0.44.21): 👁 FOLLOW THE OPERATOR aligned again under TAKE CONTROL; the 🌐 language button goes to its left, under the callsign (`align()` in `public/js/digi.js` takes into account what precedes FOLLOW on the 2nd line).
- **DX Map** (0.44.20): new page `/cluster` (**DX Cluster ▾** menu → **🌍 DX Map** of the dashboard and the front panel), attached to the page that opened it (same connection, same control). The server sends it the spots of the member's telnet cluster with the DXCC country, the continent, the CQ zone and the position of the DX and the spotter (cty.dat, `lib/dxcc.js`), only to subscribed pages (`cl_sub`, renewed every minute; messages `cl_all` / `cl_add`); the logbook status (new country / band / mode, confirmed, already worked) comes from the `worked` message (TX call in use). Click on a spot: same path as a spot from dx.op0p.be (`RSHOST.qsy`, control required). Sending spots: `cluster_spot` as before (club cluster, accounts allowed to transmit, 1 / 20 s, 30 / h; `clusterSpot: false` turns it off). Map background: `public/img/world-110m.json`, Natural Earth 1:110m (public domain), land and borders as SVG paths. Nothing to set.
- **Interface languages** (0.44.19): `public/js/i18n.js` (🌐 button `#rsLangW` inserted before `#dgFollow` / `#ssFollow` / `#followBtn`, language in `localStorage.rs_lang`, `storage` event = all pages follow) translates on the fly the text nodes and the `placeholder` / `label` attributes whose text exactly matches an entry of `public/js/i18n-ui.js` (`RS_I18N_UI`: [fr, en, nl, de, es, it]; `RS_I18N_RULES`: regular expressions with $1…), symbols and punctuation around kept, capitals kept; `MutationObserver` for texts changed later; back to French = original texts restored. Never-translated areas: `script, style, textarea, code, pre, [contenteditable], [data-noi18n]`. Links `/aide` → `/help` outside French. Source dictionary: `tools/i18n/ui-*.tsv` and `rules.tsv`, to regenerate with `python3 tools/i18n/build.py`. 1st step: buttons and labels (543 texts, 36 rules); tooltips (`title`) and messages to do.
- **LISTEN TO THE TRX in the header, Profile instead of VOX** (0.44.19): TRX SSB and FreeDV pages — `#ssListenW` (button and TRX Volume) placed after `#ssFollow` (`drawListenBtn`); no more VOX button (`c.id === 'vox'` skipped), `#vxProf` in `#ssMicB` (kept when the settings are rebuilt).
- **SSB CONFIGURATION on one line** (0.44.18): TRX SSB and FreeDV pages — `#vxProf` (Profile of …) moved into `.vx-pttcol` under the PTT (`ssbpage.js`, class `vx-prof-ptt`); `#ssMic` sliders at 72 px, 10 px gaps: MIC GAIN, PROC LEVEL and VOX stay on the SSB CONFIGURATION line (the microphone level, `flex: 1 1 96px`, narrows when TRX EQ is there).
- **VFO at the top of the TRX SSB, CW and FreeDV pages** (0.44.17): `#cwpVfo` placed before `#fcTx` (PTT, `ssb.html`, `fdv.html`) and before `#cwpKey` (key, `cw.html`), like the RTTY page.
- **Compact FreeDV; time never cut off** (0.44.16): `fdv.html` — `#fdvTxSeg` and `#fdvHear` in `.fdv-hctl` (title line), 104 px constellation, `#fdvTxNote` under the frequencies; `RSVFOBOX.mount(…, { always: FDV })` (`ssbpage.js`): both VFOs always shown in FreeDV. Mode page (separate window): `#dgClock` taken out of `.dg-tl` (`.ctab-clock`, `flex: none`), hidden outside FT like `.ctab-tl`; the time is no longer clipped ("L UTC").
- **Level / ALC max without overlap** (0.44.15): mode page, administrators' settings (Level −/+, ALC max, Station page link) taken out of `#dgTxOut` into their own box `#dgTxAdm` (`.dg-txadmw`, never shrunk), placed just before the state and the time (`.dg-tl`); `#dgTxOut` in `overflow: hidden` (the text shortens with "…" instead of running over "Station page" and the state).
- **AWARDS button** (0.44.14): menu `.lg-awm` / `.lg-awb` in the logbook bar (`logbook.js`, before Synchronisation; dashboard and `/log.html`), list `AW_GROUPS`; `awOpen(k)` builds the table (`statsSetup()`, no longer only for the large logbook; old button `#lgStatBtn` deleted, `↩ AWARDS` = back to the table). Server: `AWARDS` + `DXCC_CH` (bands `160m…6m` without `60m`), `CAN` (`VE_PROVS`, field `state`), `USACA` (`cnty`), references `WWFF`, `POTA`, `SOTA`, `BOTA`, `LLOTA`, `DME`, `DCI`, `DAI`, `ARLHS` (`ref:` logbook field, several references separated by commas; name through `refs.get`); `awardKey()` can return a list (`aw` filter of the cells too). `log_stats`: a member (non-administrator) only has `logCalls(conn)` (station callsigns and their own), "All" = those. DOK not offered (no DARC_DOK field in the logbook).
- **Large DXCC** (0.44.13): `[data-dxbig]` button (⤢ / ⤡ Reduce) in the header of `#dgDx`; `dxBig(on)` (`digi.js`) sets `.dx-bigw` (fixed position in the centre, 1,080 × 900 px at most, 54 px bands) and a `#dxBack` background (click = close), Esc closes; closed by itself when the table is hidden (`dxLayout`).
- **DXCC: SAT column, wider table; Gain / Zero with numbers** (0.44.12): `ft_dxcc` (`server.js`) adds the `sat` band (QSOs `prop_mode` SAT, in addition to their band); `DX_BANDS` (`digi.js`) ends with `sat` (title SAT; `curBand()` = `13cm` → `sat` column in blue). More visible `.dx-grip` handle (white bar 5 × 64 px); `td.ct { max-width: 0 }` + `th:nth-child(2) { width: 100% }`: the width gained goes to Country. `wfVals()`: value of the `wfGain*` / `wfZero*` sliders in a `b.wf-val` after the slider (`input` event, `wfUi`, `wfUiB`); FT bar: sliders `flex: 1 1 auto` (56 px at least, label 240 px at most).
- **⧉ on the tab row** (0.44.11): `#dgDetach` (separate window of the digital modes) went alone onto a 2nd line at 1920 px; tighter margins (`.ctab[data-tab='log']` 16 px, `.ctab-txc` 10 px, `.ctab-detach` 4 px and padding 6 px): one line from a ~1,900 px window, one line gained.
- **FT bar and form references on one line** (0.44.10): mode page, one receiver, FT tab — `wfShort(on)` (`digi.js`, called by `ctlRow()`) shortens the text of the `wfPal` / `wfSpd` options ("🎨 JTDX", "⏱ normal", original text kept in `data-l`) when `.wf-ctl` is `.in-vbar`; CSS `.ft-vbar:has(.in-vbar)`: 8 px gaps, 56 px sliders, lists without `min-width` (12 px); one line from a ~1,760 px window (bar ≈ 1,500 px). Logbook form: IOTA … ARLHS in `<span class="lg-refw">` (also "My ref."): `flex-wrap: nowrap`, boxes 70 to 96 px (`flex: 1 1 96px`), wrapping allowed below 760 px (phone).
- **Top banner on two lines** (0.44.9): 2nd line `#tbRow2` in `.tb-right` (`index.html`); on the left `#tbR2L` receives `#dgFollow` (mode page, dashboard only), aligned under `#ctrlBtn` by `ResizeObserver` (shifted left if short of room); on the right `.tb-r2r`: STATS, size (`zoom.js`), WINDOW and INSTALL (`window.js`, inserted before HELP), HELP. One line gained under the tabs.
- **QO-100: stations already worked** (0.44.8): `curBand()` (mode page) returns `13cm` when the QO-100 box is ticked and the TRX is on a `qo100If` IF (main VFO); likewise for the band map (`bandKey`). QO-100 QSOs are logged on 13 cm, the page looked for "callsign|70cm|FT8": never struck out. Also concerns the "new band" alerts, the highlighted DXCC column and `<BAND>` of the macros.
- **A single TX CALL on the dashboard** (0.44.7): the mode page's "TX call" (`dgTxcWrap`, useful in the separate window) is hidden by default in the HTML and at each `showTab()` of the dashboard (where the dashboard's TX call, `txCallSel`, is moved after SYNCHRO); before, it could stay visible and empty under the tabs as long as `drawTxCallDg()` had not run.
- **Step-by-step help: the LoTW Agent for LoTW and the PC logbook** (0.44.6): new section 14.4 ter of the help (`aide.html#l-agent-pas`, `help.html`), § 4 of `windows/LISEZMOI-WINDOWS.md`, and the paragraph "A member's PC logbook" (section 11) of this guide: code, installer (Agent only), "Logbook of this PC", setting the logbook on 127.0.0.1 (table per logbook), test, troubleshooting.
- **UDP resend also through the LoTW Agent** (0.44.5): from the VPS, a UDP line to a private address (192.168…) goes nowhere; "📤 Resend over UDP" also goes through `AGENTS.forward()` (which now returns `[{ name, live }]`), the only path to the logbook of a PC behind a home router; the notice counts the sends per agent ("PC off: waiting" otherwise). Note of the UDP tab: private address unreachable from the VPS → LoTW Agent, "Logbook of this PC", logbook listening on 127.0.0.1.
- **UDP resend: real result of each send** (0.44.4): `sendUdp(q, dests, onLog, club, done)` calls `done([{ d, ok, bytes, err }])` once all sends are finished (callback of `dgram.send`); the resend now announces "sent" only for sends accepted by the system, and shows "REFUSED BY THIS PC: …" with the error code (firewall or antivirus of the server blocking `node.exe`), also in the service journal (`console.error`).
- **UDP resend: result in the logbook, Swisslog setting** (0.44.3): answer `log_udp_done` (with the logbook's `tag`, so also in the large logbook) shown in the selection bar; help and tooltip of the Swisslog button: instance "ONLY Log QSO requests", IP Address = address of the Swisslog PC when the server is on another PC (at 127.0.0.1, Swisslog only listens to its own PC). Removed from the repository: `rs-srv.log` (log of a test, with nothing sensitive).
- **UDP resend of chosen QSOs** (0.44.2): "📤 Resend over UDP" button of the logbook's selection bar (administrators), message `log_udp_resend { ids }` (500 at most, one every 40 ms, from oldest to newest) → `sendUdp()` to the active lines of the UDP tab with their "Callsigns" filter; notice with the number per logbook and the send errors; `log_udp_resend` journal.
- **UDP: callsigns sent per logbook** (0.44.1): the server's UDP send only went out for QSOs under the club's callsigns (`sync.auto(q, { udp: club })`), so never to a member's personal Swisslog (QSOs under ON6DP on a home server). `calls` field of each `logCfg.udp` line ("Callsigns" column of the UDP tab): empty = club callsigns (previous behaviour, the club PC's logbook does not receive personal QSOs), list of callsigns, or `*` = all; `udpWants()` in `lib/logsync.js`, `sync.auto(q, { club })`.
- **Band map: full frequencies, range following the VFO** (0.44.0): `bmPaintOn()` cut the ruler labels to the last 5 digits (`t.slice(-5)`: "21418" for 421418 kHz) in a fixed 50 px ruler; the ruler (`RX`) now adjusts to the widest label (`measureText`, 50 px at least). Range recentred on the VFO (same width, `bmSetRange`) when its frequency changes and leaves the range, or at the first frame if it is already outside (`bmLastVfo` per map); a move with the mouse does not change the VFO, so no forced return.
- **TX call of the QSO DETAILS form** (0.43.99): the form-only view of the mode pages (`formOnly`) receives its list only through `log_cfg` (answer to a quiet `log_cfg_get`), which updated `calls` without rebuilding the list (`rights()`); and `onState` only added the TX call in use if it was missing from `calls`, not from the list shown → only the club callsigns, form on the first one while transmitting under a personal callsign. Fixed: `rights()` on receiving `log_cfg`, and list rebuilt when the TX call in use is not in it.
- **QO-100 from the mode page** (0.43.98): QSOs saved from the digital-mode page (FT8 / FT4 / FT2 through `ftx_qso`, RTTY, entry forms) kept the frequency of the converter's IF (e.g. 432.540 MHz, 70 cm band, no SAT). **QO-100** box (`dgQo`, to the right of FT8 · FT4 · FT2; ticked when the TRX enters a `qo100If` IF window → +0.5 MHz, unticked when leaving, can be unticked) → `qo100: true` on `log_add`; `LB.clean()` (context `qoIf` of `logCtx`) converts the IF to uplink 2400.xxx (13 cm) then notes SAT / QO-100, `freq_rx` 10489.xxx and `band_rx` 3cm as before.
- **DX Commander: transmit order earlier** (0.43.97): Commander takes about 0.7 s to put the TRX into transmit (seen at the club: TRX transmitting 0.8 s after the start of the FT8 period, order given 0.4 s before the signal, which starts at +0.5 s), without the Station page being able to see it. Station page setting "DX Commander delay to go into transmit" (`dxc.lag`, 0 to 1500 ms, 800 by default, locked like the token), sent with the `dxc_seq` message (`lag`) → `station.keyLag`; `keyLead()` takes at least `keyLag` + link + 150 ms (1.5 s at most), from the first transmission, only with the DX Commander model.
- **DX Commander relay version 2, single installer for the club PC, Commander sequences** (0.43.96): with relay version 1, each read waited for Commander's answer (0.8 s at most, for nothing when Commander does not answer a read, e.g. `CmdSendTx` depending on the TRX) and the transmit order waited behind: TRX going into transmit up to 5 s after the start of the FT8 period (the audio, however, starts on time), slow band changes. `rs-dxcommander.ps1` version 2: background reads, one question at a time (answer awaited 0.6 s; 3 times without an answer → read dropped for 1 min), only those the page asked for within 10 s; `/dxc` answers reads with the last answer (2 s at most; made stale by a command that changes the value: `Perime`) and sends commands at once; `CmdSendFreq` (decimal separator, on connection) read at once; `Stopwatch` clock; above-normal priority, scheduled task at priority 4; `Access-Control-Max-Age` 600; `/etat` gives `rtt` and `muets`. Station page (`dxcWrite`): commands ahead of waiting reads, never the same read twice, packets of 20, next packet without a timer (Chrome slows down timers in the background); relay from before version 2 reported in the log. Sequences: driver control `seq` (`type: 'seq'`, `custom`, `noTx`, `seqindex <1:n>0…31`), list `dxc.seq` of the Station page settings ("no. = name", locked like the token) sent through the `dxc_seq` message (on `welcome` and on saving), kept in `station.dxcSeq` and the driver's `setSeqs()` (only these numbers pass `validate`, on both sides), state `dxcSeq`; dashboard "DX Commander" box (`panelDxcSeq`) visible only with the DX Commander model; `dxc_seq` journal. Relay: `seqindex` accepted only with a number 0 to 31. `windows/poste-club/installer-poste-club.cmd` / `.ps1`: VSPE, DX Commander, OmniRig (already installed → skip or overwrite; installers looked for in the folder, `logiciels` and Downloads, otherwise the official page; VSPE: `autostart.vspe` kept aside; DX Commander through DXLab Launcher), sound card assistant, relay, start-up shortcuts (DX Commander, Station page with the Chrome options of the Windows installer), Start menu "Remote Station" (kit copied into `C:\ProgramData\RemoteStation\installation`); no antivirus exception set by the script.
- **Separate DX Commander relay, sound card assistant version 8** (0.43.95): the AVG antivirus blocked assistant version 7 (its TCP link to Commander), and therefore also the sound card restart and the time setting. `rs-carte-son.ps1` goes back to version 6 (numbered 8, with nothing towards Commander); the relay is `windows/poste-club/rs-dxcommander.ps1` (version 1; `http://127.0.0.1:18098`: `/etat`, `/dxc/hello`, `/dxc`; whitelist of messages; link through `System.Net.Sockets.Socket`; `Veiller` safety: CmdTX then 3 s without a request from the page → CmdRX), installed by `installer-dxcommander.cmd` / `.ps1` (task "RemoteStation DX Commander", SYSTEM account), removed by `retirer-dxcommander.cmd`, in the same zip (`build-zip.sh`). `installer-carte-son.ps1`: if the old file is locked (antivirus), installation as `rs-carte-son-8.ps1`. Station page: `DXC_RELAY` = 18098 for `dxcConnect()` / `dxcPump()`; relay missing → a single notice (installer-dxcommander.cmd, antivirus exception); download link shown as long as the relay does not answer (DX Commander model).
- **DX Commander, old assistant** (0.43.94): notice "assistant version 7 is needed" written only once in the Station page log (no longer at every try, every 10 s).
- **DX Commander and VSPE help** (0.43.93): Commander is not started by the Station page nor by the assistant (SYSTEM account: a program started would be in session 0, invisible) → Windows "Startup" folder (`shell:startup`) or DXLab Launcher; the Station page retries `dxcConnect()` every 10 s. VSPE: "Not allowed to block read flow" on the virtual ports of the other programs (IC-7300 spectrum data); IC-7300 CW through CI-V commands (they go through VSPE), DTR keying through a virtual port not advised, "USB Keying" OFF.
- **DX Commander model (DXLab)** (0.43.92): driver `public/js/dxcommander.js` (`TRANSPORT: 'dxc'`, `NO_METERS`, `TX_UNCONFIRMED`, `NO_POWER_SET`, `NO_SPLIT`): "Commander TCP/IP Messages" written like WSJT-X (`<command:N>Name<parameters:M>…`): reads `CmdGetFreq` / `CmdGetTXFreq` (kHz, "14,074.000"), `CmdSendMode`, `CmdSendSplit`, `CmdSendTx`; settings `CmdSetFreq` (`xcvrfreq` in kHz with the decimal separator of Commander's Windows session, read from `CmdSendFreq` on connection), `CmdSetMode` (`<1:n>DATA-U`…), `CmdTX` / `CmdRX`. Short mode codes (L, U, C, CR, A, F, R, RR, DL, DU). Power declared on the Station page (`dxc.watts`, locked like the token), sent as `power` / `powerHead: 'C'`: `txBlockReason()` refuses transmission beyond the licence limit; `limitPower()` and the power setting command nothing (`NO_POWER_SET`). VFO B (transmit frequency) only in SPLIT. Station page (`station.js`): no Web Serial, `dxcConnect()` (`GET /dxc/hello?port=`) then `dxcWrite()` / `dxcPump()` (packets of at most 8 messages, `POST /dxc`, answers line by line to the driver; only old reads are dropped if the queue exceeds 40; `CmdRX` never lost). Core: `_txWatchdog` without the "no modulation" cut (`NO_METERS`), `_checkKeyed` disabled (`TX_UNCONFIRMED`). Assistant `windows/poste-club/rs-carte-son.ps1` version 7: routes `/dxc/hello` and `/dxc` (whitelist of messages, TCP 127.0.0.1, Normal priority as soon as Commander is reached), `DxcVeille` safety (CmdTX then 3 s without a request from the page → CmdRX), sound card monitoring round and time setting now also during continuous traffic (`TourDeSurveillance` after each request). Test: `e2e-dxc.js` (core + driver + simulator, real server), `stdxc.py` (Station page in Chromium + fake assistant).
- **Shared CAT port (VSPE…)** (0.43.91): `public/js/station.js`: a port without a USB identity (`isVirt`, Chrome does not give the COMx name) is checked on reopening when several virtual ports are authorised: `probeVirtual()` opens the remembered one then the others, waits for `core.radio.connected` (3.5 s; Icom: CI-V address of the model), and for a Yaesu compares the answer to `ID;` with the one kept when the port was chosen (`learnId()`, key `PORT_KEY + '.idr'`); the right port is remembered again. `openPort()` returns true / false. Advised VSPE configuration and pitfalls (source port speed, USB SEND / USB Keying OFF on the IC-7300) in the help, Station page section. The rule "unexpected CAT TX → TX0" remains: another program on the shared port cannot make the TRX transmit.
- **FT8: fast pass at 13.5 s, transmission on time** (0.43.90): `lib/digi-worker.js`, `fast` phase (`W_AT.FT8.fast` = 47 × 3456 samples): fresh decoding of the whole band, depth 2, 13.5 s of audio padded with silence to 14.4 s, in `wsjN[0]` = 3 processes in parallel (100-1050, 1000-2050, 2000-3000 Hz) if the server has at least 4 cores (`N_SPLIT`), otherwise 1; sent as `phase: 'normal'` (end of the period, `recalDt`). Measured: the same messages as at 14.4 s (DT up to +0.6 s), faster (less audio). At 14.4 s: classic normal pass on the state of the early pass (`st.id`) as `normal2`, after the QSO pass (`qP`); without an early pass, nothing. SuperFox / processes unavailable: old path. QSO pass: 1) ± 200 Hz around the other station (`rx`, `rx2`) at depth 2, 2) otherwise depth 3 + a8, 3) the rest of the windows (around our frequency) at depth 2; message `qbusy { slot, on }` to the server during 1) and 2): `ftxHoldUntil()` holds back the transmission (QSO started, `ntx` 2 to 5) up to 1.3 s, `ftxHoldCheck()` at the end. Adaptive transmit order: the Station page sends `keyMs` (order received → signal started) in `ftx_started`; `keyLead()` = 2nd longest of the last 6 + half round trip of the link (`station.clock.rtt`) + 150 ms, between 400 and 1500 ms; `p.txWhy { hold, late, key, lead }` published and shown in the tooltip of the TX line's DT; `ftx_dt` journal beyond 0.5 s. `seqChanged()`: transmission in progress cut and restarted only if the message of the 1st QSO changes (no longer for a 2nd QSO).
- **FT8: QSO pass in two steps, DT of our transmission** (0.43.89): `quickPass()` first decodes at depth 2 (AP, without a8) on the ± 200 Hz windows; if the other station's answer is not there, a 2nd decoding at depth 3 with a8 (`hisgrid`) on ± 200 Hz around `rx` (and `rx2`). Measurements (`t/sens.js`, S/N in 2500 Hz, 20 other signals): other station 8/8 at −21 dB, ~ 1/2 at −22 / −23 dB (depth 2: 5/8 at −21, 1 to 2/8 below); in real time on a busy band (55 signals), answer at −22 / −23 dB at +0.7 s after the end of the period (before: "normal2" pass at +3.7 s or deep pass at +18 s). The "normal2" pass waits for the end of the QSO pass (`qP`). Depth 3 on the whole band: 2.8 s (not kept for the fast passes). DT of the transmission: `txPlay()` (Station page) measures the real delay of the signal start (`tx.lastLate`), `station-core` sends `ftx_started { id, late }`, the server computes `p.txDt` = decoding wait + delay, publishes it in the state `ftx.txDt` and the FT page writes it in the DT column of the TX line (orange beyond 1.5 s in FT8, 0.8 s in FT4; `ftx_late_start` journal).
- **QSO DETAILS form: online logs table at the top right** (0.43.88): `#lgQsl` first child of `#lgForm` (absolute position at the top right, the form's light yellow background, dark sign colours for that background); class `lg-hasq` on the form when it is shown: the 1st line keeps 250 px free on the right (`.lg-qsl + .lg-row`), its fields wrap before the table on a narrow screen.
- **FT8: fast normal pass** (0.43.87): `lib/digi-worker.js` runs the FT8 normal pass (172,800 samples, stage 50, depth 2) in a separate process, `wsjN[0]` (MAIN) / `wsjN[1]` (SUB), on a fresh state (`id` 0: no subtraction or refinement of the early pass's signals, which cost 1.9 to 3 s on a busy band): about 1 s, the same messages in total; it is this pass that marks the end of the period (`phase: 'normal'`, sequence wait, `ft-late`). The state kept by the early pass (`st.id`) is used for a 2nd normal pass on `wsj` / `wsjB` (`phase: 'normal2'`, sent only if it finds something new), in parallel if the server has at least 2 cores (`CORES`), otherwise right after; the deep pass waits for both. Real-time measurement (55 signals, 2 cores): normal at +1.2 s after the end of the period (before: +3.1 s), normal 2 at +3.1 s. SuperFox and FT4: unchanged (a single process).
- **Club Log: matches and users** (0.43.86): `lib/logsync.js` `clublogMatches()` / `Sync.confirmClublog(by, call, auto)` ("Matches" button of the Club Log window, hourly loop of the server for each callsign with Club Log credentials). cl_… token: REST API `GET /api/v1/logs/{callsign}/matches?since=…` (pages `next_cursor`, 200 at most); old method: `getmatches.php` (API key, e-mail, application password, callsign, `startyear/month/day` = date of the match). Matching: callsign, band (Club Log number 20 = 20 m, 70 = 70 cm… or "20m"), mode group, ± 30 min, TX call; internal mark `q.clublog_match = 'Y'` + `q.clublog_matchdate` (not ADIF fields). Date of the last read: `setLastConfirm(d, call, 'clublog')` (day before, one day of overlap). The field names of the REST answer are written once in the journal ("Club Log, correspondances (API REST) : champs …") to check the reading. `lib/qslusers.js`: list of Club Log users = public file `https://cdn.clublog.org/clublog-users.json.zip` (zip of a JSON `{ CALLSIGN: { lastupload, … } }`, read without an external module), otherwise `GET /api/v1/reference/clublog-users` with the club's token, otherwise `globallogcheck.php` (classic key); kept in `refdata/clublog-users.json.zip`, read again every 3 days; active user = upload within 365 days (`clublogUser`), otherwise `noclublog` in `qsoForClient` (✗ CL column). QSO DETAILS form: `drawQsl(q)` (small table, same `upInfo()` as the logbook cells), updated with the list. FT lists (band activity, RX frequency): always at the bottom, except for 8 s after the operator has scrolled them up (`stickToBottom`, `holdHook`). "2 at once" with a Station page older than 0.43.85: `multiWarn()` notice (Station page to reload), `ft_multi_old_station` journal.
- **FT8 / FT4: two QSOs at the same time** (0.43.85, "2 at once" box): `seq.b` = 2nd QSO (dx, ntx, progress, reports, tries, `rxf`); `multiOn()`: box ticked, FT8 / FT4, calling CQ, not HOUND, Station page with `ftxmulti`. `multiFill()` takes the best of the queue (call less than 2 periods old, right parity, not already worked) as soon as a QSO is in progress; `qReact()` (WSJT-X reactions) serves both QSOs; `multiDone()` (RR73 / 73 sent, 73 received): logbook form (`seqLogPrompt`, frequency of the 2nd signal), then the slot is taken again; `multiPromote()` (in `seqNextCaller`): when the 1st QSO ends or is abandoned, the 2nd becomes the 1st. Transmission: `ftxRequest(... extra: [{ text, f0 }])` → `ftxprep` with `extra` → Station page: both messages encoded and added at 0.5 each (`txPrepare`), `texts` sent back; no frequency change during a two-signal transmission. Spacing: `MULTI_DF` (FT8 60 Hz, FT4 100 Hz; below if the frequency exceeds 2950 Hz). Double message 0.1 turned off when both signals are possible. QSO pass: windows also around the 2nd other station (`rx2`, `tx2`). FT page: one TX line per signal, "2nd QSO" in the status line, end-of-QSO forms one after the other (`qsoQueue`). Station page caps kept up to 40 (instead of 20). Country / km / azimuth columns of the FT list in white.
- **Logbook: yellow ★, red ✗ "not a user", orange ⚠ "refused"** (0.43.84): `lib/qslusers.js` downloads every day (kept in `refdata/`) the ARRL list of LoTW users (`lotw-user-activity.csv`: callsign, date of the last upload; active = upload within 365 days) and the eQSL AG member list (`AGMemberList.txt`). `qsoForClient` adds `nolotw` (date of the last upload, 0 if absent) / `noeqsl` to QSOs not yet confirmed; column filter "not a user". Statistics (C): unchanged, LoTW or paper QSL card only (never eQSL).
- **FT8: RR73 resent, double answer over 2 min** (0.43.84): `seq.lastDone` (last QSO ended by our RR73): its R-report (or report) coming back within 2 periods, during the CQ, sends RR73 again (`seq.resend`: no second form), 2 times at most. `seqDualPick`: the next caller's call taken up to 4 periods (instead of 2).
- **FT8: answers on time on a busy band** (0.43.83): according to `logs/ft-late.jsonl`, the normal pass arrived 2 to 3 s after the end of the period during QSOs (decoder 2 to 3 s, link 0.15 to 0.6 s, server neither blocked nor loaded). Measured cause: WSJT-X's "a8" decoding (`ft8_a8d`, list of messages expected from the other station, started when `hiscall` and `hisgrid` are known) costs 1.5 s per pass on a busy band. `lib/digi-worker.js`: `hisgrid` is no longer given to the early and normal passes (a8 only in the deep pass; AP on the callsign, a3, remains); **QSO pass** (`quickPass`, process `wsjQ`): from 13.536 s of audio (stage 47, padded with silence), depth 2, ± 200 Hz windows around `rx` (other station) and `tx` (us), skipped if the early pass already has the answer; results `phase: 'quick'` (handled as early ones). Deep pass paused (`Wsjtx.pause()` / `resume()`, SIGSTOP / SIGCONT; not under Windows) during the fast passes; the 40 s guard time does not count the pauses. `lib/wsjtx.js`: options `lo` / `hi` (search range).
- **Listening muted during a digital transmission** (0.43.83): `digiMute()` in `sendListen`: digital PTT active and audio captured after the signal started (`ptt.digi.at`, minus `digi.latency`).
- **eQSLs received** (0.43.83): `eqslConfirm()` / `Sync.confirmEqsl()` (`lib/logsync.js`): `DownloadInBox.cfm` (UserName, Password, QTHNickname, `RcvdSince` = last read), page with the link of the `.adi` file, read then matched with the logbook (callsign, band, mode, 30 min, `station_callsign`): `eqsl_qsl_rcvd = 'Y'`, `eqsl_qslrdate`. "eQSLs received" button (eQSL window, `confirm` action); automatic read with LoTW's (every hour, `eqsl.autoConfirm: false` to turn it off), date kept per callsign (`eqsl.accounts[CALL].lastConfirm`). eQSL column: ★; column filter "confirmed".
- **Control countdown** (0.43.82): `ctl_timer` carries `why` (`tx` real transmission, `ft` automatic FT sequence armed — `seq.on` or `ftxPend` —, `cw` CW sending); the banner shows "⏱ transmitting", "⏱ auto FT TX" or "⏱ CW in progress" (before: "transmitting" also on receive, FT sequence armed).
- **LoTW: guide with lamps and QSOs uploaded another way** (0.43.81): LoTW Synchronisation window, `.lg-guide` box (`guideDraw()` in `public/js/logbook.js`): 1. TQSL (agent connected, `tqsl`) · 2. station location of the callsign (`locations[].call`) · 3. connected Agent serving this callsign (`calls`) · 4. LoTW website login + password (`log_acct`: `fields.login`, `has.webPassword`); ✓ / ✗ / ? (nothing to check without a connected agent). Button "I prefer to upload myself with TQSL": highlights the manual procedure (`.lg-alt`). The status line of the Agent box also says when the agent has no station location for the callsign. `lib/logsync.js` `lotwReceived()`: after each read of the confirmations (hourly and button), `lotwreport.adi` with `qso_qsl=no`, `qso_qsorxsince` = last read (60 days at most); the logbook's QSOs not yet marked as sent become so: `up.lotw = { ok: true, ext: true, msg: 'dans LoTW … envoyé par un autre moyen' }` (TQSL by hand, QRZ.com, Swisslog…). `lotw_confirm_auto` journal: `received` field.
- **Club PC time: direct jump, like NetTime** (0.43.80): sound card assistant **version 6** (`windows/poste-club/rs-carte-son.ps1`, zip rebuilt by `build-zip.sh`): offset measured by `w32tm /stripchart` (median of 5), then `Set-Date -Adjust` from 20 ms (safeguard: bigger offset after the jump → correction in the other direction), then `w32tm /resync`. Check every 15 min (before: every hour, and `w32tm /resync` alone, which the Windows Time service applies through slow catching up). Station page: a Windows clock jump detected every second (`Date.now() − performance.now()`, more than 25 ms) → offset with the VPS corrected by the same jump at once, then measured again (less than a minute; beyond: waking from sleep, new measurement only). To do once on the club PC: download the assistant again (Station page), `installer-carte-son.cmd`, then uninstall NetTime.
- **Automatic uploads: ⏳, red ✗ and new try** (0.43.79): `Sync.auto()` writes `up[s] = { wait: true }` at once (⏳ in the logbook), replaced by the result; uploads stopped after a refused access: ✗ with the reason (before: nothing, hence "·"). Temporary failure (HTTP 0 or ≥ 500, link cut): `retry: true` and `n` tries. `Sync.retry()` (server.js: 2 min after start-up, then every 10 min) sends again, for eQSL / Club Log / QRZ, the QSOs of this station created within 3 days (and more than 3 min ago) by a callsign with automatic upload that is not stopped: never presented, waiting for more than 3 min with no upload in progress (`busy` / `waiting`), or temporarily failed fewer than 5 times; 100 per service and per pass. LoTW: answer from the Agent (filter widened to `wait` QSOs). `request()` always answers (error or cut answer, safeguard of 2 × the timeout): a blocked link no longer holds up a service's queue. Column filter: value "waiting".
- **Voice memories: frame per button** (0.43.78): back to the single grid `#ssVk` (12 columns, 6 in contest); the `div.ssb-vrow` of 0.43.77 are removed. Each button carries `vr1` (T1 … T12, 2 px border #e0362b) or `vr2` (T13 … T24, 2 px border #2f7ff0), same colour for empty memories (opacity 0.75). Keys in green (`.vk-k`) kept.
- **Voice memories: one frame per row** (0.43.77): `drawVk` places the buttons in two `div.ssb-vrow` (`r1` = T1 … T12, red frame; `r2` = T13 … T24, blue frame), each a 12-column grid (6 below 1000 px of container or 1100 px of screen); `#ssVk` becomes a flex column. The coloured frames per button (`vr1` / `vr2`) are removed. Keys in green: `<b class="vk-k">` in the small line of the button and in the title "Voice memories".
- **Voice memories in 2 rows of 12** (0.43.76): `#ssVk` as a 12-column grid (`grid-auto-flow: row`); buttons on two levels (small line: key + duration, then the text). Classes `vr1` (T1 … T12, red frame #e0362b) and `vr2` (T13 … T24, blue frame #2f7ff0), darker if `empty`. `.ssb-vk` is a container (`container-type: inline-size`): less than 1000 px wide (contest mode) → 6 columns.
- **TRX SSB and FreeDV page** (0.43.74 – 0.43.75): title line "QSO log" removed; in its place (without contest), the **Voice memories** frame: title line, then the 4 tight columns on the left (250 px at most each), button text on the left.
- **Other personal callsigns** (0.43.73): `users.json` → `calls` (4 at most, set by `adduser.js --indicatifs`). `extraCalls()` / `ownCalls()` (server.js): offered in the TX call list **of this member only** (`hello.myCalls`, dashboard and FT bar), accepted by `txcall`, his online logs in self-service (`ownLogCall`, `logCalls`), ADIF import, his LoTW Agent (signing) and the relay to his PC's logbook (Swisslog). Voice memories of the TRX SSB page: title line at the top, the 4 columns below.
- **24 voice memories** (0.43.72): `VM_N = 24` (server.js and ssbpage.js); `voicemem/<INDICATIF>.json` keeps 24 entries, files `-T1.ul` … `-T24.ul`. TRX SSB page: `#ssVk` as a 4 × 6 grid filled by column (`grid-auto-flow: column`), F1 … F12 → T1 … T12, Ctrl+F1 … Ctrl+F12 → T13 … T24; Macro settings (lists of 8 completed up to 24) and "My voice" with 24 lines. Front panel: T1 … T8 unchanged.
- **Voice memories: same voice everywhere** (0.43.71): TRX SSB page, voice of each memory (`S.tts[n].voice`) shown in "Macro settings" and on F1 … F8, in orange / ⚠ if it differs from the chosen voice; **Tick all** button. `voicemem/<INDICATIF>-tts.json` keeps `_v` (last natural voice): `ttsRefresh` (TX call changed) redoes an espeak memory with this voice.
- **Choppy / robotic remote phone** (0.43.70): `station.js` plays the 0x05 frames in an AudioWorklet `rs-voice` (12 kHz queue, continuous resampling to the sound card, queue of 0.15 s that grows by 0.1 s at each gap, 0.6 s at most; beyond 0.9 s ahead: the oldest is dropped; fade-in on resume). Old frame-by-frame playback if the AudioWorklet is missing. Capability `vbuf` announced by the Station page: the server then sends the voice memories 25 frames (0.5 s) ahead instead of 8. At the end of a transmission, the Station page sends `voice_stats` (frames, gaps, catch-ups, queue reached): `voice_stats` journal, and a message to the operator if there were gaps. `voiceIn` ignores the microphone during a voice memory (`ptt.vm`). **Station page to reload.**
- **Late decodes** (0.43.69): FT8 / FT4 normal pass arriving more than 2 s after the end of the period → `ftLateNote()` (server.js) records the time, the delay, the decoder time, the longest server block and audio gap of the previous 20 s (`flow`), `os.loadavg()` and the number of cores, the other running decoders (SSTV + DRM, FreeDV, other modes) and the transmission in progress; line in the service journal (`journalctl -u remote-station`, "Décodage FT8 en retard : …"), file `logs/ft-late.jsonl` (200 lines at most, outside the repository), last 10 in `state.digi.late`, shown in the Sync tab with the probable cause.
- **WATCH** (0.43.68): FT page, field `#dgGuet` (full callsigns, storage `guet`) and button `#dgGuetOn` (never on at load). `guetCheck()` at each decoded period (`ftx`): watched station free (CQ, or 73 / RR73 / RRR not addressed to us), not already worked, no QSO or transmission in progress → `pickFromDecode()` with `{ maxRep: 3, autoCq: false, cqAlways: false, call1st: false }` (server side: given up after 3 calls without answer, then stop). Turned off by ■ Stop, Esc or releasing control. Nothing new on the server side.
- **Size of the release** (0.43.67): `fdvd` without the RADE V2 weights, unused (`native/freedv/rade_v2_stub.c`): 12.7 MB instead of 24.6 (Linux), 11.9 instead of 23.9 (Windows). The Windows programs (`lib/bin/*.exe`) are no longer in the `.tar.gz` archive (Linux servers): the Windows installer takes them directly from the repository. The RADE V1 and FARGAN vocoder weights (≈ 10 MB) are still needed.
- **FreeDV: position and list** (0.43.66): **FreeDV** button / tab just right of **SSTV** (MODES row of the dashboard, `TABS` of `digi.js`, and of the front panel, `DIGI_MODES` of `face.js`); "Stations heard" over the whole height of the FREEDV frame (`.fdv-hin` in absolute position, scrolling inside the list).
- **FreeDV page: VFO above the FREEDV frame** (0.43.65): in `fdv.html`, the `#fdvBox` section follows `#cwpVfo` (same order as the other mode pages: PTT, VFO, mode frame). Callsign of the other station shown in the frame header for 2 minutes.
- **FreeDV** (0.43.64): page `fdv.html` (= SSB page with the class `fdv-body`: `ssbpage.js` hides contests and voice memories, logbook in FREEDV mode, `fdv_list`, export `fdvOnly`), **FreeDV** tab / button (MODES row, `fdvModeAuto`: USB). `lib/bin/fdvd` (`native/freedv/build.sh`, see TIERS.md): `fdvd rx` decodes RADE V1, 700D, 700E and 1600 at the same time (8 kHz AF → 16 kHz voice, JSON state on stderr); `fdvd tx MODE INDICATIF` (16 kHz voice → 8 kHz signal). `lib/freedv.js`: resampling 12 ↔ 8 / 16 kHz; server: `conn.fdv` (message `fdv`, renewed every 10 s, forgotten after 45 s), decoder started as long as a FreeDV page is open, decoded voice sent instead of the AF to those who chose "Decoded voice"; on PTT with `fdv: true` (remote phone, TRX in USB), the operator's voice goes into `FdvTx` and the signal goes to the Station page in 0x05 frames; on release, `fdvTxRelease` lets the end of the signal out before `stopPtt`. Under Windows: `lib/bin/fdvd.exe` (installer to rebuild). Opus needs the weights file `opus_data-4ed9445b….tar.gz` in its sources for the build.
- **Digital SSTV under Windows** (0.43.63): `lib/bin/drmd.exe`, `drmgen.exe`, `drmrs.exe` compiled with MinGW-w64 (xPack 14.2.0-1) by `TARGET=win MINGW=… QSSTV=… native/drm/build.sh`; standard input and output in binary (`shim/binio.h`, otherwise Windows changes the bytes 0x0A and 0x1A). `lib/drm-rx.js` takes the `.exe` under Windows; `/api/info` returns `drm: { rx, tx }` and the SSTV tab greys out the **Digital** button (transmit and receive) when the programs are missing. Aide and help: new section 19 "Install Remote Station (Windows or Linux)" (Linux versions, steps, updates); guide: "Which system to choose" at the top of section 17.
- **SSTV: Analog / Digital buttons** (0.43.62): transmit — `#ssFamA` / `#ssFamN` fill `#ssTxMode` with the chosen family only (`SS_TX_MODES` or `DRM_PRESETS`), last mode of each family kept (`sstvtxa`, `sstvtxn`; `sstvtx` remains the current mode); receive — `#ssRxA` / `#ssRxN` (storage `ssrxf`) only act on the display (SSTV Sync button, `#ssDrm` line, gallery filter): both decoders (analog and `drmd`) always run together, nothing changes on the server side. Aide and help: table of the analog modes (duration, resolution, use) and of the DRM modes (A / B / E, QAM, interleaving, Reed-Solomon).
- **Digital SSTV (DRM), step 2: in the interface** (0.43.61): the digital modes worker starts `lib/bin/drmd` as soon as someone looks at the SSTV tab (`lib/drm-rx.js`, together with the analog decoder); state `drm_st` (lamps, mode, SNR, constellation), progress `drm_prog`, received files stored in the SSTV gallery (`sstvStore.addFile`, files `AAAAMMJJ-HHMMSS-DRM-nom` in the SSTV images folder, shown by the browser). Transmit: DRM modes in the SSTV mode list, JPEG image (150 KB at most) encoded by `lib/bin/drmgen` (+ `drmrs` for RS1–RS4), duration limited like SSTV (`sstvMaxSeconds`). Mode A in 64-QAM: high protection forced.
- **SSTV Sync** (0.43.60): menu on the band line — forced start without VIS (`sstv_ctl` op `force`), automatic slant correction (op `auto`, shared state `sstvAuto`), last image redrawn with a chosen slant (ppm) and offset (ms) (op `redo`, the decoder keeps the last image; image saved again). Reserved to whoever has control or to administrators.
- **SSTV: vertical texts** (0.43.59): fields "Text on the left / right (vertical)"; title "SSTV transmission".
- **HamDRM, step 1: the modem** (0.43.58): programs `lib/bin/drmgen` (transmitter), `lib/bin/drmd` (receiver) and `lib/bin/drmrs` (Reed-Solomon .rs1–.rs4, EasyPal compatible), compiled from QSSTV (`native/drm/build.sh`, see TIERS.md), and `lib/hamdrm.js` (rebuilding the MOT files). Loop tests successful (identical file) in modes A, B, E, QAM 4 / 16 / 64, short or long interleaving, with noise, frequency and clock offset; Reed-Solomon RS2: file recovered with 20 % of packets lost. Not yet in the interface: the SSTV tab will get the Analog / DRM choice in the next step. Known limit: mode A in 64-QAM with normal protection (the last segment does not arrive) — to avoid.
- **SSTV: PNG and JPG side by side** (0.43.57): both buttons stay together to the right of the receive title, and the title "SSTV reception" no longer wraps.
- **SSTV: 10 ready images** (0.43.56): 10 "Ready to transmit" slots instead of 5 (those already filled are kept).
- **SSTV: 📁 on the ready images** (0.43.55): each "Ready to transmit" slot has a 📁 button that opens the choice of an image from the PC and stores it directly in this slot (texts of the slot kept).
- **SSTV: large image** (0.43.54): click on the received image or the image to transmit → shown in the centre of the screen, 800 px wide (click or Esc to close).
- **SSTV: save as JPG** (0.43.53): next to PNG, a JPG button saves the displayed received image as JPEG (quality 92 %, lighter file).
- **SSTV: narrower reception** (0.43.52): by default, the SSTV Reception window takes about 38 % of the width and Transmission the rest (adjustable divider from 20 to 75 %, double-click = original widths).
- **SPLIT and settings without bouncing back** (0.43.51): like the frequency (0.43.32), a requested TRX setting (SPLIT, ATT, NB, AGC…) is kept 2.5 s at most against a TRX reading still at the old value; no more SPLIT ON → OFF → ON bouncing on screen.
- **SSTV: 5 images ready to transmit** (0.43.50): "Ready to transmit" row of 5 slots (background + texts + size + colour of their own), kept in the browser (`rs.dg.sstvslots`); the PC images are identified there by a stable identifier.
- **SSTV and JTTY: one line saved** (0.43.49): the line "AF received…" now only shows for a problem (station offline, no AF, wrong mode); Gain, Zero, Flat, Colours and Speed move to the band line (SSTV: right of "sync 1200 Hz" and of the receive bar; JTTY: right of the mode note).
- **WSPR: full-height / reduced list** (0.43.48): "Who heard me?" closed, the list of heard stations fills the window down to the bottom (separate window); open, it takes the height of the handle (170 px at first) and the handle only appears then.
- **WSPR: Close and height of the list** (0.43.47): "Close" of the "Who heard me?" frame did not hide it (the frame's `display: flex` rule won over the `hidden` attribute): fixed. The list "WSPR stations heard" has a height handle (value kept in the browser, double-click = original).
- **WSPR: waterfall settings moved up** (0.43.46): Gain, Zero, Flat, Colours and Speed move to the WSPR band line, right of "Who heard me?"; they go back above the waterfall (or on the band line in FT) on the other tabs.
- **WSPR: countdown next to the band** (0.43.45): "Next period in …" and "Who heard me?" are just right of "WSPR band: 1400 – 1600 Hz audio" (instead of the right edge).
- **WSPR: line "AF received…" removed** (0.43.44): below the WSPR band, the status line now only shows for a problem (station offline, Station page not sending the AF).
- **Display size on the mode pages** (0.43.43): `zoom.js` is also loaded by the CW, SSB, digital pages, the large logbook and the Propagation page; they take the same setting as the dashboard (localStorage `rs_zoom`) and follow it live (`storage` event). Heights in vh divided by the zoom; copy of the VFO displays and column widths of the SSB log fixed for the zoom.
- **JTTY and SSTV: both VFOs** (0.43.42): in the digital modes window, the block of both VFOs (dashboard displays, SPLIT, A ⇄ B, A → B) is also placed at the top of the JTTY and SSTV tabs, as for RTTY and WSPR.
- **SFI of 0 ignored** (0.43.41): hamqsl sometimes returns a solar flux of 0. A value below 50 (impossible: the SFI does not go below ~60) is ignored; the last correct value is kept, otherwise NOAA's 10.7 cm flux (`products/summary/10cm-flux.json`, read again every 5 min). The 0 values already recorded in the history are removed.
- **Control buttons harmonised** (0.43.40): on all mode pages (CW, SSB, digital), TAKE / RELEASE CONTROL, DISCONNECT and FOLLOW THE OPERATOR have the same size (28 px high, capitals 11.5 px, rounded corners).
- **DISCONNECT on the mode pages** (0.43.39): `ctlchip.js` adds a DISCONNECT button right of the control button (CW, SSB, digital pages). It releases control, triggers the disconnection of the dashboard that opened the page (going up the windows), then closes the page; with no dashboard found, it sends the disconnection to the server and asks to close the page.
- **Spotted stations: back to the old layout** (0.43.38): the change of 0.43.37 (buttons right of the title) is removed; the buttons are again below "Stations spotted on …".
- **CW page: both VFOs always shown** (0.43.36): like the FT modes page, the CW page copies the dashboard's VFO A and VFO B displays (and, without a dashboard, keeps both VFO A / VFO B columns); the operator turns SPLIT on or not. DUAL RX and stereo listening are also offered there, as on the SSB page.
- **Card instead of the subtitle** (0.43.35): on the mode pages and the large logbook, the subtitle "… · …" is removed and the banner card is placed right after the title, before the propagation tiles (pushed to the right).
- **Banner card on the mode pages** (0.43.34): `clocks.js` now shows the full banner card of the dashboard (logo, name, place · version, three clocks, midnight blue background) right of the title of the CW, SSB, digital pages, the large logbook and the Propagation page; name hidden below 1800 px wide, logo below 1400 px.
- **WSPR: one line saved** (0.43.33): the "Who heard me?" button is on the WSPR band line, right of the countdown "Next period in…".
- **Mouse tuning without bouncing back** (0.43.32): after a frequency change (wheel, drag, entry), a TRX reading still at the old frequency (polling sent before the command) brought the display back to the old frequency for a moment. The server now keeps the requested frequency 2.5 s at most as long as the TRX has not confirmed it, and the dashboard and the front panels show it until the TRX confirms (4 s at most; beyond, the frequency read from the TRX is shown, e.g. if it refused the command).
- **SPLIT button** (0.43.31): SSB and CW pages, same format as A ⇄ B and A → B (thin white frame, same size); SPLIT on = yellow background.
- **VFO displays of the SSB and CW pages** (0.43.30): since 0.43.15 (VFO A and VFO B detachable separately), the SSB and CW pages no longer found the dashboard's VFO row and showed a small fallback "VFO A" frame to the right of a large empty area. They again copy both VFO displays of the dashboard (S-meter, filter, dial, RIT / XIT, SPLIT), also when a VFO is detached in a separate window.
- **Title band up to the edge** (0.43.29): on the mode pages (CW, SSB, digital) and the large logbook, the blue title band stopped 28 px before the right edge (dark corner right of the clocks); it now goes from edge to edge.
- **Version right of the place** (0.43.28): in the banner, the version is now right of "LIÈGE, BELGIUM" (still clickable by administrators).
- **Midnight blue banner** (0.43.27): the frame of the top banner has the midnight blue background of the mode page headers, logo lightened, so that it stands out.
- **Clocks on all pages** (0.43.26): `public/js/clocks.js` adds the three frames (UTC, local time Europe/Brussels, UTC date) right of the title of the CW, SSB, digital pages, the large logbook and the Propagation page (styles included in the script).
- **New top banner** (0.43.25): a single logo, the station name with the place below it (taken from `clubName`: "Mon radio-club - Liège, Belgium" → name before the dash, place after), then three frames: UTC time, local time of the station (time zone Europe/Brussels, label = town of the place) and UTC date with the day. The callsigns (`stationCall`) are no longer in the banner, only in the tab title. The version stays clickable (administrators), small at the bottom right of the frame.
- **GLOBAL LOGBOOK** (0.43.24): without a filter (Log filter on "All"), the banner of the large logbook shows "GLOBAL LOGBOOK" instead of the callsign in service, so as not to suggest that the list only holds its QSOs.
- **Large logbook filtered** (0.43.23): the large logbook window takes the filters of the logbook it is opened from (Log filter, column filters) instead of showing all QSOs.
- **Readable log filter** (0.43.22): when a callsign is chosen in "Log filter", it is shown in yellow on a dark background in the yellow frame (it was white on yellow, unreadable).
- **Countdown left of the connected users** (0.43.21): the "⏱" control countdown is now left of the 👥 button (number of connected users) in the top banner. Aide and help completed (uniform button format, "Log filter", "QRZ" line of the step by step).
- **QRZ synchronisation** (0.43.20): menu, window title and button "QRZ synchronisation" (without "Logbook").
- **"Log filter" and MODES** (0.43.19): the "TX call" list of the logbook bar (filter of the QSOs shown and of "Displayed view") is called "Log filter", so as not to confuse it with TX CALL of the tab row (transmit callsign); MODES tab framed in yellow like QSO DETAILS.
- **VFO AF spectrum: enlarged in one click** (0.43.18): the small spectrum is redrawn several times per second, which lost the "click" (two clicks needed); it now enlarges on press (`pointerdown`).
- **Top banner in the same format** (0.43.17): 👥, TAKE CONTROL, DISCONNECT, DX CLUSTER, STATS, AUTO 100 %, WINDOW, INSTALL, HELP in 32 px, 8 px rounding, 11 px bold capitals (TAKE CONTROL and DISCONNECT reduced to this size).
- **Mode tabs in the same format** (0.43.16): MODES, FT8 · FT4 · FT2, SSB, RTTY, WSPR, JT65, JTTY, CW, SSTV in 32 px, 8 px rounding, 11 px bold capitals, like LOGBOOKS / LOG QSO / SYNC / TX CALL.
- **Logbook bar aligned** (0.43.15): QSO DETAILS, search, TX CALL, SYNCHRONISATION ▾ and IMPORT/EXPORT ▾ in the same format as the tab row (32 px, 8 px rounding, 11 px bold capitals).
- **F12 = save the QSO** (0.43.14): `keydown` listener (capture) of `logbook.js`: window open with `[data-a=save]` / `[data-a=log]` (Save the QSO, QSO finished), otherwise `#lgForm` visible with a callsign; plus a listener on each window of `digi.js` (TRX CW page, without logbook.js). A single save per press (stopPropagation).
- **Tab row aligned** (0.43.13): LOGBOOKS, LOG QSO, SYNC, TX CALL and FOLLOW THE OPERATOR in the same format (32 px high, 8 px rounding, 11 px bold text in capitals), centred on the row.
- **"Save the QSO" window** (0.43.12, FT / RTTY / CW / SSTV…): light yellow background like the QSO form of the logbook, dark labels, white boxes; title "TX call — SAVE THE QSO" in bold white on a midnight blue band (`.qso-log`, `h3.ql-title`).
- **Propagation banner centred** (0.43.11): tiles centred in the blue frame (same margin on the left and right), dashboard and mode pages.
- **VFO A and VFO B detachable separately** (0.43.10): `data-panel` moves from the VFO row (`vfo`) to each display (`vfoa`, `vfob`); an old memorised "vfo" layout is ignored.
- **Dashboard banner in midnight blue, nearest ionosonde, estimated NOAA** (0.43.9): propagation banner of the dashboard on the same midnight blue gradient as the header of the mode pages; MUF of the ionosonde nearest to the `stationGrid` locator with a measurement less than 2 h old (Dourbes first when it is up to date, 2,000 km at most; otherwise the most recent of the preferred ionosondes, less than 6 h; distance on hover) — Dourbes is not always up to date on KC2G; NOAA scales estimated from X-rays / protons / Kp when SWPC's are missing (shown on hover); TX call filter of the logbook ("All") in bold white.
- **Title of the mode pages** (0.43.8): "ON4ABC - FT8/FT4/FT2", "OR4ABC - RTTY", "ON6DP - SSB", "ON4ABC - CW"… (dash instead of "TRX"); `HEADS` in `public/js/digi.js`, `ssb.html` / `cw.html`.
- **FT: boxes right of SYNC** (0.43.7): "2 at once" and "Spot cluster" moved to the VFO-A bar, after SYNC (TRX DIGI window).
- **Title band in midnight blue** (0.43.6): `.cwp-head h1` in a midnight blue gradient (#1b3a66 → #102748) instead of black in TRX DIGI, TRX SSB and TRX CW; darker propagation tiles, blue border.
- **Title of the mode pages** (0.43.5): propagation banner moved into the title row (`.cwp-head h1`, on the right; `SPW.attach` places it as soon as the title exists), title in 26 px; header height of TRX DIGI `--dg-hd` 74 px.
- **"FT transmission" line** (0.43.4): for administrators, active output → text reduced to "FT transmission" (detail on hover) + Level − / + and max ALC; warnings (pause, no output) unchanged.
- **Propagation banner everywhere, sun, TX CALL framed** (0.43.3): "Sun UTC" tile (sunrise / sunset computed in the browser at the `stationGrid` locator, sent in the `prop` message; grey line ± 30 min, civil twilight on hover); banner at the top of TRX DIGI, TRX SSB and TRX CW (`SPW.attach`: dashboard messages through `RSHOST.tap`, last message `window.RSPROP`); TX CALL in a rounded yellow frame on all pages.
- **M(3000)F2 factor** (0.43.2): `rt.mf` = field `md` of the ionosonde (otherwise MUF / foF2), shown on hover of the MUF tile and on the /prop page.
- **Mode frame** (0.43.1): the line "Mode applied to VFO A" is replaced by the title chip (A · MAIN / B · SUB, or A / B on a TRX without SUB), like Filter and DSP.
- **Propagation and space weather** (0.43.0): `lib/prop.js` reads hamqsl.com (30 min) and, every 5 min, NOAA SWPC (`services.swpc.noaa.gov`: minute Kp, 3 h Kp over 7 days, solar wind plasma and field, GOES X-rays and protons, R/S/G scales) and KC2G (`prop.kc2g.com/api/stations.json`: Dourbes ionosonde DB049, MUF 3,000 km and foF2; otherwise Chilton, Juliusruh, Pruhonice if Dourbes has had nothing for 3 h). Each source separately: one failure does not erase the others (list `rt.errs`). History: one line per day in `logs/prop-history.json` (120 days, never published). Banner in the Step / Bands bar (`public/js/spw.js`, message `prop`, `prop_get`); page `/prop` (`public/prop.html`, message `prop_watch` with the browser session, any member). The VPS must be able to reach these two sites over HTTPS. Also: TX CALL lists in bold white everywhere.
- **TX not dropping after FT4 / FT8** (0.42.99, Station page): seen twice in FT4 (TRX left transmitting for several periods after the end of the message). After a digital transmission, if the "TX;" read-back still shows transmitting more than 1 s after TX0, the Station page sends TX0 again (every 0.7 s), then also puts transmission back on the receive VFO (FTX-1: VS / FT); the 1st and 4th time, "safety" message (`tx_watchdog` journal, notice to the operator) with the TX / VFO / split state to find the cause. `unkeyGuard` in `public/js/station-core.js`, 30 s at most after the end of transmission.
- **Lighter LoTW confirmations** (0.42.96): `lotwreport.adi` requested without `qso_qsldetail` (QSL details not needed: report about half the size; 65,000 confirmations ≈ 20 MB instead of 40); a single read at a time per callsign (`Sync.confCalls`: the hourly automatic read no longer starts a second download during a first read); progress on a single updated line ("… 12.3 MB received (8 min)").
- **PC logbook through the LoTW Agent** (0.42.95, agent version 3): `log_agent_udp` → `AGENTS.setUdp` (`udp`: 4 destinations at most { on, port, format }, `udpAll`) kept in `logs/lotw-agents.json`; at each saved QSO (`log_add`), `AGENTS.forward(q, udpPacket)` sends `lotw_udp` (packet in base64) to the agents whose holder is the operator of the QSO (under his callsign, or also the club's if `udpAll`); agent disconnected → in-memory queue (200 at most, lost when the server restarts), sent on reconnection. The agent only sends to 127.0.0.1 (port 1-65535). Replaces direct UDP when the server is on the VPS and the PC behind a CGNAT. v2 agents → automatic update to v3.
- **Locator = TQSL station location** (0.42.94, club's choice): `AGENTS.gridFor(call, lieu)` gives the locator (GRIDSQUARE of `station_data`) of the callsign's TQSL station location (location entered in the LoTW credentials, otherwise its only location; remembered from the connected agents). `logCtx` → `myGridFor(TX call)` puts it in MY_GRIDSQUARE of each new QSO (otherwise `stationGrid`); `lotwSend` signs with this locator and updates the logbook after acceptance. So each callsign goes out with the locator of its own TQSL station location, as already on LoTW. Note: the LoTW / DXCC rule in principle wants the transmitter's location; keeping the locator already registered for each callsign is the club's choice.
- **LoTW unavailable** (0.42.93): `lotwreport.adi` in HTTP 502 / 503 / 504 (LoTW overload or maintenance, frequent in the evening and during big contests) → clear message instead of "unexpected LoTW answer"; the date of the last read does not change, the hourly automatic read tries again.
- **Detail of the QSOs to upload** (0.42.92): `log_pending` also returns `never` (never presented), `done` (already uploaded, with "Upload again too"), `why` (failures grouped by reason, 4 at most) and `d0` / `d1` (extreme dates); shown below the number in each synchronisation window.
- **DME, DCI, DAI, ARLHS references** (0.42.91): fields `dme_ref`, `dci_ref`, `dai_ref`, `arlhs_ref` (and `my_…`) in `REF_FIELDS`; free entry (no list: no public file for DME / DCI / DAI; ARLHS list protected, reuse on written permission of the ARLHS); ARLHS "BEL 001" saved as "BEL-001". ADIF: SIG / SIG_INFO according to `SIG_ORDER` (WWBOTA, LLOTA, DME, DCI, DAI, ARLHS) + `APP_REMOTESTATION_<PROG>`; ADIF import reads SIG / SIG_INFO and the APP_ fields back. To add a downloadable list later: `SOURCES` of `lib/refdata.js` and remove the "free entry" flag from `REF_KEYS` (`public/js/logbook.js`).
- **TQSL 8 and station location** (0.42.90): with `-a compliant`, TQSL drops the QSOs whose MY_GRIDSQUARE (or other MY_… field) does not match the station location, then answers 8 "No QSOs to upload" — before, counted as "already uploaded" while nothing had gone. `tqslResult`: code 8 + MY_… / STATION_CALLSIGN field in the output = failure (`mismatch`), QSOs left "to upload", message explaining to create in TQSL a station location with the locator of the club station. At start-up, `Sync` puts back "to upload" the QSOs wrongly marked this way (journal "LoTW : n QSO écartés par TQSL…"). The server does not erase MY_GRIDSQUARE from the ADIF: signing QSOs of the club station with the home location would falsify awards.
- **LoTW confirmations, progress** (0.42.89): `lotwreport.adi` can take several minutes before the first data (first report since 1900, big log): wait raised to 5 min without data (before: 2 min, then "unexpected LoTW answer"), lines "LoTW répond après … s" then "… Mo reçus" every 10 s (`request(..., { onData })`, `Sync.confProg`), STOP interrupts the read (`cancel.lotw`, also for the Confirmations button alone). Hourly automatic read: without these lines.
- **PC logbooks over UDP** (0.42.88): ⚙ Settings → UDP, one button per logbook (`UDP_PRESETS` in `public/js/logbook.js`): Swisslog 2237 WSJT-X "Logged ADIF"; HRD Logbook 2333 raw ADIF (QSO Forwarding); Log4OM 2333 raw ADIF (UDP inbound ADIF_MESSAGE; or JT_MESSAGE 2237); Logger32 2237 WSJT-X; DXLab 2237 WSJT-X (SpotCollector, which writes into DXKeeper); DXBase 2237 WSJT-X (to check); N1MM Logger+ 12060 contactinfo; raw ADIF. The packets leave from the server (VPS: address reachable from the internet and port forwarding to the PC).
- **Warning "only you know your credentials"** (0.42.87): 🔒 frame (`keepNote`, `.lg-keep`) in each yellow callsign frame and at the top of ⚙ Settings; same warning in the manual (14.4 and HELP tab of each service).
- **Synchronisation labels** (0.42.86): menu, window title and upload button identical: "LoTW synchronisation", "eQSL synchronisation", "ClubLog synchronisation", "QRZ synchronisation", and "Lists synchronisation" for the IOTA, WWFF, POTA… reference lists (`SYNC` in `public/js/logbook.js`; before: "Club Log…", "QRZ…", "Upload to …", "LoTW operations", "Upload" button).
- **LoTW Agent 2** (0.42.85): TQSL's output is read in UTF-8, otherwise in the Windows code page (cp1252) — before, the accents of French TQSL arrived as "t�l�charger". `AGENT_VERSION` goes to 2 (`agent/agent-lotw.js` and `lib/lotw-agent.js`): version 1 agents update themselves at their next connection (download of `/agent/agent-lotw.js`, exit 75, restart by WinSW / systemd). TQSL code 8 ("No QSOs to upload") = QSOs already signed by TQSL on this PC (duplicates) or outside the certificate dates: marked "uploaded".
- **Link to the LoTW Agent installer** (0.42.83): "Pair a PC…" points to the last Windows installer actually built (`WIN_INSTALLER` in `server.js`, 0.42.42), no longer to the one of the current version (missing when the installer was not rebuilt: error 404 on GitHub). The agent delivered by this installer then updates itself from the server (`AGENT_VERSION`). Change `WIN_INSTALLER` with each new installer.
- **Club Log, new API token** (0.42.81): if the "API key" of a callsign (or of ⚙ Settings) starts with `cl_`, it is a token (Club Log → Settings → API → Tokens) and `lib/logsync.js` uses the REST API https://clublog.org/api/v1 with `Authorization: Bearer`: one QSO = `POST /qso` (`{"call": TX call, "adif": ADIF record}`), a batch = `POST /qso/batch` (`{"qsos": [...]}`, 100 at most, one result per QSO: created / updated / duplicate = uploaded, rejected = failed with Club Log's `message`, `qsoid` kept in `q.up.clublog.id`), "Clear the log" = `POST /logs/{call}/uploads` (ADIF file, `clear=1`, 202 = queued), Test = `GET /me/usage?days=1` for each different token (⚙ Settings and club callsigns). E-mail, password and helpdesk key not needed. 401 / 403 / 429 / other 4xx (except 422) stop the callsign's uploads until the next save. `credFor` never lends a token to a personal callsign (unlike the software's old API key). Club Log limits: 500 general requests and 10,000 QSO uploads per UTC day; 5 files per 5 min. The token stays in `logs/logbook-config.json` (600), never in the repository.
- **Club Log, 403 refusal** (0.42.80): Club Log's answer is shown as is; "firewall" only if it talks about blocking (nginx, firewall, blocked) — before, any HTML page was taken for a firewall block (wrong diagnosis). Saving the credentials (OK, "Save for this callsign") also lifts the 65 min wait. Reminder (Club Log documentation): `putlogs.php` and `realtime.php` want an **application password**, not the website's.
- **RTTY: BARS also in DUAL** (0.42.79): buttons A1 A2 (A2 = internal decoder 1); in QUAD A1 A2 A3 A4; hidden in SINGLE.
- **RTTY: SINGLE / DUAL / QUAD list on the IC-7300** (0.42.78): it was moved next to the DUAL RX button of the VFOs, whose row is hidden on a single-receiver TRX (IC-7300, FTDX10) — it then stays on the waterfall line, after "Speed".
- **Listening button renamed** (0.42.77): "🔊 Turn TRX AF on" / "🔇 Turn TRX AF off" (before: "Listen to the TRX" / "Stop listening", confused with stopping the TRX), dashboard, front panel, help.
- **Listening to the TRX** (0.42.76): back to the behaviour before 0.42.74 — listening only starts on a click on "Turn TRX AF on" (no automatic listening at connection).
- **RTTY: ■ Stop always clickable** (0.42.73): no longer greyed out outside transmission (red frame), solid red during transmission; with no transmission in progress, a click says so.
- **Single-receiver TRX: badges also below VFO B** (0.42.72): IC-7300 and FTDX10 (`SUB_BADGES` false) — the ATT / P.AMP / NB / NR / NOTCH / AGC row of VFO A is copied below VFO B; a click there sets the same (single) receiver.
- **RTTY: ■ Stop visible** (0.42.71): the button of 0.42.68 was in `.rt-macact`, hidden in the RTTY page (`.ctab-pane.rt .rt-macact`); it is now right of the macro row shown (usual or contest ones).
- **RTTY QUAD, mouse** (0.42.70): `rtTarget` — left click A1 (or BARS), right click A2 (internal decoder 2), Ctrl + left click A3 (internal 1), Ctrl + right click A4; in DUAL, right click = A2 (internal 1) as before.
- **QSY on arrival on the RTTY page** (0.42.69): `enterRtQsyCheck` (flag `rs.dg.enterqsyrt`, set by the RTTY tab, `openModePage`, `goTab` and `digiOpen` of the front panel) → `RTTY_DIAL` of the band if the TRX is more than 10 kHz away or on an FT8 / FT4 / JT65 frequency; `goTab('ftx')` also sets the FT flag (MODES buttons of the front panel).
- **RTTY: ■ Stop button** (0.42.68) on the macro line (`#rtStop`, message `ftx_stop`, like Esc), red during transmission.
- **Front panel: RF POWER shown at once** (0.42.67): `power()` of face.js keeps the sent value (`pend.power`, 1.5 s) like the other settings — before, the display waited for the read-back from the TRX (~1 s) and close steps started again from the old value. FUNCTION tooltip of the IC-7300 up to date.
- **End of RTTY / JTTY / SSTV transmission** (0.42.66): the Station page releases the PTT `outputLatency` + 0.2 s after the end of the signal in the audio clock (before: the end of the message, still in the sound card, was cut); RTTY: 16 mark bits (~0.35 s) after the last character instead of 8. Station page to reload.
- **RTTY QUAD: names in the order of the windows** (0.42.65): display only — internal decoders 0, 2 | 1, 3 named A1, A2 | A3, A4 (Ctrl + left click = A2, right click = A3); in DUAL, the right decoder stays A2.
- **Club Log: check and block** (0.42.64): "Test" (⚙ Settings → Club Log) also has the server request the page https://clublog.org/check.php (recent refusals and blocks **of the server's IP address**, to attach to a request to the Club Log helpdesk) and shows its summary. After a firewall 403, no Club Log upload at all (automatic or by hand) for 65 min, even after a restart (`clublog.fwUntil` in `logs/logbook-config.json`). Addresses used (Club Log documentation): `realtime.php` (one QSO) and `putlogs.php` (batch).
- **LoTW, one account per callsign** (0.42.63): the date of the last read of the confirmations is kept for each callsign (`lotw.accounts[CALL].lastConfirm`, also for the club callsigns) — before, the club callsigns shared a single date. An `accounts[CALL]` entry that only holds this date does not count as "own credentials".
- **Own accounts for the club callsigns** (0.42.62): ⚙ Settings = settings shared by the club callsigns; in a service's window (yellow frame), an administrator gives a club callsign its own credentials **and its own automatic upload** (`accounts[CALL].auto` boolean: replaces `logCfg[service].auto` for this callsign only; `autoFor`, `acctPublic.autoOwn`).
- **Green notice kept** (0.42.61): `say` (dashboard) and the notice of the TRX DIGI window: for 5 s after an `ok` notice ("✓ QSO saved…"), a following notice (spot sent, automatic answer, CQ restarted) is added behind instead of erasing it.
- **Top bar of the FT page** (0.42.60): "AF received · decoding OK (WSJT-X engine) · delay …" is no longer shown (it slipped under the "FT transmission" line and its settings); only problems are shown there (station offline, no AF, TRX mode); the decoding state is in the SYNC tab.
- **Notice "✓ QSO saved in the logbook"** (0.42.59): `digi.js` keeps the callsigns sent to the logbook from the FT page (`ftLogPend`); the `log_saved` answer announces them even if `dx` is already the next station (automatic sequence); the old message "Log automatique : … enregistré" (before the server's answer) is removed.
- **Double answer with a compound callsign** (0.42.58): in the 0.1 message, a non-standard callsign (F5OYA/P, HA/ES3H) is encoded by its 22-bit hash (`NTOKENS + n22`, like `pack28` of ft8_lib); checked with the WSJT-X decoder ("<HA/ES3H>" read in clear with mycall = HA/ES3H). Station page: capability `ftxdx2` (otherwise double answer limited to standard callsigns).
- **Double-click on a callsign with a prefix** (0.42.57): `CALL_RE` of `digi.js` accepts HA/ES3H, EA8/ON4ABC (before: "No callsign to pick up"); "<ON4ABC> HA/ES3H" (call without locator) → Tx2 (report).
- **FT8 sequence** (0.42.56): `ftx_cfg` no longer resets the period to `null` (the page sends its settings again at each click: the "auto" period made CQ / report go out at the earliest, in the other station's period) — only 0 / 1 (Period list) are taken. Double answer also instead of the 73 (ntx 5, other station's RR73 received). The `dualTake` station is no longer removed from the queue as "no longer calling" (it waits for our report). Call of a compound callsign without locator ("<ON4ABC> HA/ES3H", type 4): taken as a call (queue, answer the 1st), answer "HA/ES3H ON4ABC -15" (encoded "<HA/ES3H> ON4ABC -15").
- **FT8 passes and wait before transmission** (0.42.55): the deep pass (`stage=50 mtd=1`, several cores) waits until the early and normal passes (MAIN and SUB) are finished — started at the same time, it made the normal pass go from ~0.5 s to 2 s on a busy 20 m. `ftxHoldUntil`: no wait if `seq.heardSlot` (other station's answer already decoded, early pass); otherwise wait = latest of the last 6 normal passes + 0.3 s, 1 s at most (`digi.normalLate`, ms after the end of the period); median above 1 s: no wait (the late answer replaces the message during the transmission, `seqChanged`, within the first `FTX_LATE` ms).
- **Automatic read of the LoTW confirmations** (0.42.54): `lotwAutoConfirm()` 3 min after start-up, then every hour (only the confirmations since the last read: light request), for the club callsigns and the personal accounts whose LoTW `login` and `webPassword` are set (not for a callsign blocked after a refused access); `auto` job (last line below the logbook, no window), `lotw_confirm_auto` journal when there is something new. Turned off by `"autoConfirm": false` in the `lotw` section of `logs/logbook-config.json`.
- **FT8 double answer** (0.42.54, "2 at once" box): `seqDualPick` chooses, at the time of the RR73 (ntx 4, CQ call), the station of the queue that called with its locator in the same period (standard callsign, not already worked); `seqText` then sends "A RR73; B <TXCALL> -NN" (DXpedition message i3=0 n3=1: 28 + 28 + 10 hash bits + 5-bit even report). After the transmission, `dualTake`: B becomes the other station in Tx2, already sent once (if it does not answer, its report goes out again as a normal message). Encoded in `public/js/ftxenc.js` (ft8_lib can only decode it: packing, CRC-14, LDPC, Costas / Gray and GFSK in JavaScript, checked against ft8_lib and the WSJT-X decoder); the Station page announces `ftxdx` (reloaded after the update), otherwise no double answer.
- **Faster FT start** (0.42.46): `FTX_PREP` = 450 ms (700 before) between the request and the start of the signal; if the Station page has not yet returned the encoded signal in time, `ftxKey` waits for it up to 0.8 s (start delayed as much) instead of cancelling.
- **ADIF import** (0.42.44): `lib/adifimport.js` (ADIF reading, `ImportJob`), message `log_import` {op: start | data | end | cancel} — batches < 50 KB sent by the browser (4 on the way), QSOs added in packets of 5000 (`Logbook.addMany`: sorted merge, one SQLite transaction), duplicates at 30 min, `up` marked uploaded for the 4 services (nothing goes out again, no LoTW catch-up), 150 MB at most. Memory: ~1 KB per QSO (200,000 QSOs ≈ 200 MB). With networking, the QSOs of the club callsigns also go to the backup (in batches). DXCC lookups are kept in memory (fast statistics on a big logbook).
- **Waiting for the normal pass** (0.42.43): `ftxHoldUntil` / `ftxHoldCheck` (server.js) — a transmission of the sequence (Tx1–Tx5, or CQ with "answer the 1st") waits for the normal pass of the previous period (`digi.normal`), at most until start of period + 0.5 s + min(FTX_LATE − 0.5 s, 1.5 s); then it goes (late if needed). Avoids the old message being sent and then replaced.
- **FT queue** (0.42.41): `seq.waiting` exposed in `state.seq.queue` (order: at the top `top`, added by hand `manual` / `call1` → Tx1, then the strongest); message `ftx_queue` {op: add | del | top | clear} (whoever has control, automatic transmission in progress). "Always CQ" = `cqAlways` (`ftx_tx` / `ftx_cfg`): `cqRun` from the start, so CQ restarted (or next in the queue) after a QSO started in Tx1.
- **No answer** (0.42.25, list of the FT bar, 3 / 4 by default / 5 / 6 / 8 / never, sent as `maxRep` in `ftx_tx` / `ftx_cfg`): after `maxRep` sendings of the same Tx1–Tx3 message (`seq.rep`, `seq.repText`) and the decodes of the next period without answer (safety net: timer at the end of this period + 4 s), `seqGiveUp`: when calling CQ with `autoCq`, `seqNextCaller` (next station of `seq.waiting`, otherwise CQ); otherwise automatic transmission stops. No logbook form for an abandoned QSO.
- **FT lists** (0.42.38): left click on a line = RX on its frequency, right click = TX, double-click or click on the callsign = answer; this reminder has left the "RX frequency" header (it is in the help). Column headers at the same height (one receiver).
- **🌍 DXCC of the FT page** (0.42.24): message `ft_dxcc` {txc, mode FT|FT8|FT4|FT2} → DXCC country (`DXCC.lookupDxcc`, WAE mapped to the country) × band 160–6 m, 1 = worked, 2 = confirmed (`lotw_qsl_rcvd` or `qsl_rcvd` = Y, like the logbook statistics). The decodes carry `dxp` (DXCC entity) when it differs from `pfx` (WAE): countries heard NEW / NEW BAND first. Single VFO: 3rd column; dual receive: panel over the VFO-B column. Nothing to set.
- **TX call of the QSO DETAILS form** (0.42.24): the form of the TRX pages knows all the station's callsigns (`clubCalls`) and adds the TX call in service if it is missing; before, it could stay on the first club callsign while transmitting under the second.
- **TX frequency changed during transmission**: `ftx_cfg` → `ftxretune` to the Station page, which redoes the signal at the new frequency and resumes it at the same instant (`txRetune`); planned message not yet sent: redone at the new frequency. RX frequency: the decoder's AP help follows it at once (`seq.rxf`).
- **FT transmission: …** on the FT page: state of the Station page's sound output (`tx_out` → `state.audio.out`: card, level, ALC limit).
- **ALC**: limiter `digiAlcMax` = 10 % by default, adjustable by administrators on the "FT transmission" line of the FT page (max ALC list; message `tx_set`, kept in `logs/station-tx.json`, which wins over config.json) together with the transmit level (− / +, applied by the Station page); IC-7300 / IC-7760: `ALC_FULL` = 120 (CI-V 15 13: 0 to 120 = ALC zone), also for the display.

### Logbook: deleting several QSOs (0.42.20)

Ctrl+click / Shift+click on the lines, bar "N QSOs selected" → `log_del_many` (5000 at most); each QSO according to `logCanEdit` (author with control or administrator), refusals counted and reported; `log_del_many` journal.

### WSPR: who heard me? (0.42.19)

WSPR tab → **📡 Who heard me?**: the server queries the public database **wspr.live** (copy of the WSPRnet spots, `https://db1.wspr.live/?query=…`, read-only, no account): `SELECT … FROM wspr.rx WHERE time > now() - INTERVAL n HOUR AND tx_sign = 'INDICATIF'` (or `rx_sign` for "what this callsign heard"), band optional, 2000 lines at most. Callsign limited to `[A-Z0-9/]`, period and band taken from a list (no free text in the query). 90 s cache per question, 10 requests per minute at most for the whole server (wspr.live accepts 20; non-commercial use). The VPS must be able to reach db1.wspr.live over HTTPS (outgoing port 443). Message `wspr_heard`.

### Voice memories in one's own voice (0.42.18)

TRX SSB page → **🎙 My voice**: each member records T1 … T8 with his PC's microphone, for all TRXs (before: only the VOICE screen of the IC-7300 front panel). Same server messages as the front panel (`vm_put` in µ-law 12 kHz pieces, `vm_name`, `vm_del`, `vm_get` with `tag: 'ssb'` so that the front panel does not replay the listening). Files `voicemem/<INDICATIF>-T<n>.ul` (30 s at most, permissions 600, never published); a memory recorded with the microphone erases the synthesised message of the same number. Transmission by the server (`vm_play`) with the PTT safeguards, whatever the TRX.

### Logbook rights (who edits or deletes a QSO)

- A QSO belongs to the operator who **saved** it (field `by` of the QSO), whatever the TX call. Check on the server side (`logCanEdit`: administrator, or `q.by` = the member **and** he has control), for `log_edit`, `log_del` and `log_merge`; refusal: "QSO enregistré par … : seul son auteur (avec la main) ou un administrateur peut le modifier ou le supprimer". Listeners: read only.
- Member ON1ZZZ: his QSOs under ON1ZZZ or under a club callsign → yes with control; QSO of another member, even under a club callsign → no. Administrators (⚙ → Members): all QSOs.
- Journal: `log_edit`, `log_del` with the callsign of the author of the correction. In a network, the check is made by the server where the correction is made; the correction or deletion (`tombs`) then goes to all servers.

### Synchronisation and network: in short

| Server | Network mode | LoTW / Club Log / eQSL / QRZ synchronisations |
|---|---|---|
| remote.op0p.be | Master (priority 1) | **here** (all shared QSOs); LoTW Agent linked here |
| secours.op0p.be | Master (priority 2) | no (only takes over the log) |
| a member's station | Station | his personal QSOs (not shared), with his own credentials / his agent |

- First start of a service: credentials (and LoTW Agent) → "Save for this callsign" → one upload by hand → only then automatic upload.
- The automatic upload of a new QSO leaves from the server where it was saved; QSOs received from another station go out through synchronisation (button) from remote.op0p.be, or when the LoTW Agent comes back (QSOs of the last 30 days never presented to LoTW).

### Online logs per callsign

- Each callsign has **its own credentials** (eQSL, Club Log, QRZ API key, TQSL station location and LoTW website login), kept in `logs/logbook-config.json` (permissions 600), never sent back to the browsers.
- The credentials of ⚙ Settings are only used for the club callsigns. A QSO is **never** uploaded with the credentials of another callsign.
- **Members** (personal callsign allowed to transmit): Synchronisation ▾ → service → they only see and set **their** callsign, upload **their** QSOs, can tick automatic upload of each new QSO, export for TQSL and mark **their** QSOs as uploaded, read **their** LoTW confirmations. Never the club settings, never "clear the Club Log log".
- **Administrators**: all callsigns, as before, plus the automatic upload of a personal callsign (box in the frame of its credentials).
- A refused access (wrong password) blocks **only this callsign** until its credentials are saved again.
- **Club Log 403**: account e-mail, application password, callsign missing from the account or API key refused. After several refusals, Club Log blocks the VPS's IP for about an hour (page "403 Forbidden nginx"); test from the VPS: `curl -s -o /dev/null -w '%{http_code}\n' https://clublog.org/` (403 = IP still blocked, 200 = unblocked). The server no longer tries Club Log for 65 minutes after an "nginx" page (`Sync.clublogFw`, reset when the service restarts). API key (one for the software, all callsigns): request by e-mail to support@clublog.org.
- LoTW confirmations: read for the chosen callsign and applied only to its QSOs (date of the last read kept per callsign).
- No UDP sending to the club PC's logbook for a QSO made under a personal callsign.
- **Upload speed**: eQSL (`ImportADIF.cfm`) and QRZ.com (`ACTION=INSERT`) receive **one QSO per request**; the **delay** (pause between two QSOs, 5 s by default, setting `delay` of each service in `logbook-config.json`, ⚙ Settings or box of the window for a single upload) sets the speed. Advised: **1 s** for eQSL and QRZ (neither publishes a limit; 0 is possible but not advised). Club Log and LoTW go as a single file (no delay). Big batch: Export ▾ → ADIF and upload of the file on the service's website; a new upload of these QSOs by Ultimate Remote is safe (answer "duplicate" counted as uploaded).
- **⚙ Settings** (0.42.16): tabs = club callsigns; the Club Log API key of ⚙ Settings is also used for personal callsigns (`credFor` does not empty it; a member can put his own); no delay for Club Log and LoTW (one file); LoTW tab without TQSL on the server (`tqslHere` false): fields Program / Folder / certificate password hidden, "Test" checks the LoTW Agent connected for `digiCall` and its station location.
- **Club Log, API key**: it identifies the Ultimate Remote software (not a member); a single one for the whole club, requested by e-mail to support@clublog.org (the developer, ON6DP); each member then enters his account's e-mail and an application password (Club Log → Settings → App Passwords). It is **not** the station token.

### Online log synchronisation: step by step (to pass on to members)

Each QSO goes to the account of its **TX call**: each service is set **once per callsign**, in its window (Synchronisation ▾ → service → Callsign → yellow frame → "Save for this callsign"). ⚙ Settings = settings shared by the club callsigns only, never those of a personal callsign. The credentials are never shown again: only the operator knows them.

Same order for the four services: 1) credentials created on the service's website; 2) yellow frame → Save; 3) read the number of QSOs to upload and their detail (date range if needed); 4) "… synchronisation" button, follow the Processing tab until "Finished"; 5) check on the service's website; 6) only then, tick automatic upload and save again.

| Service | Credentials (yellow frame) | First successful upload |
| --- | --- | --- |
| LoTW | LoTW Agent paired (installer: only "Agent LoTW", never "Serveur"); TQSL station location (its locator is the one sent); login and password of the lotw.arrl.org website; certificate password empty | Export / Sign / Upload in green; "TQSL 0" or "TQSL 8: already on LoTW (duplicates)" |
| Club Log | Token `cl_…` (Settings → API → Tokens, without Test mode); e-mail and password empty | "✓ n QSO: QSO saved in Club Log" |
| QRZ | API key of the callsign's QRZ logbook; delay 1 s | "✓" or "duplicate" per QSO |
| eQSL | eQSL.cc callsign + password; QTH nickname empty if only one QTH; delay 1 s | "✓ added" or "duplicate" |

LoTW confirmations: the first read takes the whole history (65,000 QSLs ≈ 20 min or more), adds no QSO, puts the ★ on those of the logbook; then a fast hourly read. Frequent messages and remedies: manual, section "Step by step: set up and check each service" (aide.html#l-sync-pas). Shareable version (Claude document): "Synchronisation des logs en ligne — guide pas à pas".

### LoTW Agent (0.42.10)

**Step-by-step start (administrator, club callsigns)**:

1. Logbook → Synchronisation ▾ → **LoTW synchronisation…** → club callsign (e.g. OR4ABC) → yellow frame: TQSL station location (exact name, e.g. `OR4ABC_HomeQTH`), login and password of the lotw.arrl.org **website** (confirmations). Certificate password: empty (with the agent it stays on the PC). "Save for this callsign".
2. "Pair a PC…" → code (15 min). On the PC that has TQSL and the certificate: Windows installer (link below the code, last one built: `WIN_INSTALLER`), tick **only** "Agent LoTW (TQSL de ce PC)" (the installer's component names are in French), address `https://remote.op0p.be`, code. **Do not tick "Serveur (service Windows)"**: otherwise a second server is installed on this PC (question "first administrator account" and local station token shown — answer No, ignore this token, then `"C:\Program Files\RemoteStation\service\RemoteStation.exe" stop` and `uninstall` in an administrator command prompt — in PowerShell: `& "C:\Program Files\RemoteStation\service\RemoteStation.exe" stop` (the `&` is required); a full uninstall would also remove the agent).
3. The LoTW Agent frame shows "● PC — connected" and the station locations found. "LoTW synchronisation": Export → Sign → Upload → confirmations.
4. All green: tick automatic upload and save again; do the same for the other club callsign (same agent if the certificate is in the same TQSL).

TQSL codes: 0 = uploaded; **8** = "No QSOs to upload" (QSOs already signed by TQSL on this PC — Swisslog, WSJT-X… — or outside the certificate dates): marked uploaded, check on lotw.arrl.org if needed; 9 = partly already uploaded. Confirmations in red with "LoTW website login / password not filled in": only the reading of the confirmations is missing.


The VPS has neither TQSL nor a certificate. The LoTW Agent (`agent/agent-lotw.js`, Node.js 22 or later, no dependency) runs on a member's PC where TQSL and its certificate are installed, and opens a WebSocket link to `wss://remote.op0p.be/ws` itself (nothing to open in the router, works behind a CGNAT).

- **Pairing**: logbook → LoTW synchronisation → LoTW Agent frame → "Pair a PC…": 8-character code (`log_agent_code`, 15 minutes, single use). The agent presents it (`lotw_agent_pair`) and receives a token specific to this PC; the server only keeps its SHA-256 hash in **`logs/lotw-agents.json`** (permissions 600, never published, backed up with `logs/`). The member's password is never asked for by the agent. 6 wrong codes from one address → 10 minutes blocked.
- **Rights**: a member's agent only signs his personal callsign (if he transmits under his callsign); an administrator's also the club callsigns. The agent only receives ADIF batches to sign (`lotw_sign`, 100 QSOs at most) and sends back TQSL's exit code (`lotw_signed`); it reads nothing else. Account deleted or disabled → agent refused. "Remove" in the logbook cuts the PC off at once.
- **Signing**: `tqsl -x -u -d -a compliant -l <lieu> fichier.adi` on the PC, with `TQSLDIR` = TQSL data folder found (Windows: `%APPDATA%\TrustedQSL`, also searched in the profiles of `C:\Users` since the service runs under the System account; Linux: `~/.tqsl`, with `xvfb-run` without a screen). Station location: the one of the callsign's LoTW credentials if it exists on the PC, otherwise the only location of this callsign (the locations of `station_data` are announced to the server and shown in the logbook). Possible certificate password: `agent-lotw.js --mdp-certificat`, kept in `agent-lotw.json` on this PC only.
- **Automatic upload** ticked for the callsign: each new QSO goes through the agent; agent absent → nothing is marked, and when it connects the QSOs of the last 30 days never presented to LoTW go out. Agent disconnected during a signing or station location to choose → QSOs left "to upload" (not failed).
- **Installation**: Windows: installer, box "Agent LoTW (TQSL de ce PC)" (WinSW service `RemoteStationAgentLoTW`, folder `Program Files\RemoteStation\agent-lotw` reserved to System and administrators, shortcuts "Appairer l'Agent LoTW" (pair) and "État de l'Agent LoTW" (status); silent: `/AGENT=1 /URL=https://remote.op0p.be /AGENTCODE=ABCD-EFGH /KIT=0`). Linux: `curl -fsSL https://remote.op0p.be/agent/install-agent-lotw.sh | sudo bash -s -- --serveur https://remote.op0p.be --code ABCD-EFGH` or `sudo bash /opt/remote-station/deploy/install.sh --agent-lotw --serveur … --code …` (systemd service `remote-station-agent-lotw` under the user's account, command `remote-station-agent-lotw --etat | --appairer CODE | --oublier | --mdp-certificat`; `--desinstaller` to remove it). The server publishes `/agent/agent-lotw.js` and `/agent/install-agent-lotw.sh` (no secret).
- **Update**: the server announces the agent version delivered with it; an older agent reloads itself from `/agent/agent-lotw.js` and restarts (service).
- **Network**: the agent links to the server given at pairing (remote.op0p.be); secours.op0p.be does not know its pairings (the QSOs wait for the master to come back).
- Journal: events `lotw_agent_code`, `lotw_agent_paired`, `lotw_agent_on` / `_off`, `lotw_agent_refused`, `lotw_agent_del`. PC side: Windows "État de l'Agent LoTW" (file `RemoteStationAgentLoTW.out.log`), Linux `journalctl -u remote-station-agent-lotw -f`.

### A member's PC logbook (Swisslog, Log4OM…): step by step to pass on

From remote.op0p.be, a line of the UDP tab to a private address (192.168.x.x) **never arrives**: the VPS cannot get into
a member's network. The way is the **LoTW Agent** of the logbook's PC, which links to the server itself and hands each QSO to the
logbook on 127.0.0.1 (TQSL not needed for this). The UDP lines are only for a logbook reachable from the server
(Windows server at the club, address 127.0.0.1; or the same local network as the server).

1. The member, logged in: logbook → Synchronisation ▾ → LoTW synchronisation… → LoTW Agent frame → **Pair a PC…** (code 15 min).
2. On his PC: Windows installer (link below the code), **only "Agent LoTW (TQSL de ce PC)"**, address `https://remote.op0p.be`,
   the code → "Agent LoTW appairé et en service" (paired and running); the frame shows "● PC — connected".
3. Below this PC, **Logbook of this PC**: "receive each new QSO", port and format of the logbook (Swisslog: 2337, WSJT-X; Log4OM / HRD:
   2333, raw ADIF; DXLab: 2237; N1MM: 12060), possibly "also my QSOs under the club callsigns" → Save.
4. In the logbook: listening on **127.0.0.1**, same port (Swisslog: instance "SEULEMENT les requêtes de mise en log de QSO" (only QSO logging requests), Active,
   IP address 127.0.0.1, TCP unticked).
5. Test: 📤 Send again over UDP (administrator, Ctrl+click on a QSO of the member) → the notice counts "Agent <PC>: 1"; or a real QSO.

Only the QSOs whose **operator** is the member and made under his callsign (plus the club callsigns if ticked) go to his
logbook; PC off: 200 QSOs at most waiting. Logbook closed at the time of delivery: QSO lost for it (send it again).
Detailed help: section 14.4 ter of the help (`aide.html#l-agent-pas`) and `windows/LISEZMOI-WINDOWS.md` (§ 4).

### IOTA, WWFF, POTA, BOTA, LLOTA, SOTA reference lists

- The QSO form has **IOTA, WWFF, POTA, BOTA, LLOTA, SOTA** boxes (2nd line, right of Remark) for the other station's references, and a "My ref. (activation)" line (button right of QO-100) for the station's. A choice list opens while typing.
- The server downloads the world lists itself, without key or account, into `/opt/remote-station/refdata/<PROGRAMME>.json`:
  - POTA: `https://pota.app/all_parks_ext.csv`
  - WWFF: `https://wwff.co/wwff-data/wwff_directory.csv`
  - BOTA (WWBOTA): `https://api.wwbota.org/bunkers/?format=CSV`
  - LLOTA: `https://llota.app/api/public/references`
  - IOTA: `https://www.iota-world.org/…/fulllist.json`
  - SOTA: `https://storage.sota.org.uk/summitslist.csv` (about 180,000 summits, a few tens of MB; retired summits are left out; locator computed from the latitude / longitude)
- First download 20 s after the service starts (one list at a time), then a check every 6 h; a list is downloaded again when it is more than 7 days old (BOTA and SOTA: 30 days). A list in error keeps the previous version.
- **State and update by hand**: Logbooks tab → Synchronisation ▾ → **Lists synchronisation…** (administrators) → "Update now". Errors are also shown in `journalctl -u remote-station`.
- The VPS must be able to reach these sites over HTTPS (outgoing). `"refData": false` in `config.json` turns the downloads off.
- `refdata/` does not need backing up (it is downloaded again) and is never published on GitHub.
- ADIF: `IOTA`, `POTA_REF`, `WWFF_REF`, `SOTA_REF`, `MY_IOTA`, `MY_POTA_REF`, `MY_WWFF_REF`, `MY_SOTA_REF`; BOTA as `SIG` = `WWBOTA` / `SIG_INFO` (LLOTA as `SIG` = `LLOTA` if there is no BOTA; `MY_SIG` / `MY_SIG_INFO` for the station), plus fields `APP_REMOTESTATION_BOTA` / `APP_REMOTESTATION_LLOTA` (and `_MY_`) to keep both.

---

## 12. Usage statistics

**📊 STATS** button of the dashboard (administrators), page https://remote.op0p.be/stats:

- per operator: time with control, time connected, transmission, sessions, days, QSOs, bands and modes;
- per callsign (TX call, 0.42.32): minutes with control under this TX call (field `x` of the `usage-*.jsonl` lines, recorded since 0.42.32), transmission, logbook QSOs (`station_callsign`) with their operators, bands and modes;
- charts per band, per mode, per day, days × hours map (Belgian time);
- session log, **CSV export** for Excel.

The data come from the minute-by-minute record `logs/usage-AAAA-MM.jsonl` (and, for the earlier period, from an estimate based on the log of control takes).

---

## 13. Monitoring the server

| What | Command |
|---|---|
| Service state | `sudo systemctl status remote-station --no-pager` |
| Live journal | `sudo journalctl -u remote-station -f` |
| Logins / logouts | `sudo journalctl -u remote-station -f \| grep -E "login\|logout"` |
| Station page link (cuts, cause, duration) | `sudo journalctl -u remote-station --since "-30 min" \| grep station_` |
| Transmissions of the month | `sudo grep tx_start /opt/remote-station/logs/access-$(date +%Y-%m).log \| tail` |
| Remote phone, equaliser, band plan | `sudo grep -E "voice\|trx_eq\|band_plan" /opt/remote-station/logs/access-$(date +%Y-%m).log \| tail` |

The access log (`logs/access-AAAA-MM.log`) holds one JSON line per event: logins, failures, control takes and releases, transmissions (callsign, IP, frequency, mode, duration, reason for the cut).
The times of `journalctl` are in **UTC** (Belgian time − 1 h in winter, − 2 h in summer).

---

## 14. Backing up and restoring

The data to protect are all in `/opt/remote-station`:

| File / folder | Content |
|---|---|
| `config.json` | Settings and **station token** |
| `users.json` | Accounts and passwords (encrypted) |
| `sessions.json` | Browsers still logged in |
| `macros.json` | Members' personal macros |
| `profiles.json` | Members' microphone settings and equaliser profiles, the club's setting of the TRX equaliser |
| `logs/` | Logbook (`logbook.db`, SQLite database; readable copy `logbook.json`), online log credentials (`logbook-config.json`), access logs, usage records |
| `sstv/` | Received SSTV images |

### With the `backup.sh` script (recommended)

```bash
sudo bash /opt/remote-station/deploy/backup.sh
```
Backs up **the data** (the whole table above, except `refdata/` which is downloaded again) into `/home/on6dp/backups/remote-station-AAAA-MM-JJ_HHMM.tar.gz`, permissions 600, owner on6dp (to fetch with WinSCP). The 30 most recent are kept (`--garder N` to change), the oldest deleted.

| Command (preceded by `sudo bash /opt/remote-station/deploy/backup.sh`) | Effect |
|---|---|
| *(nothing)* | Back up the data now |
| `--complet` | Program + data (the whole folder) |
| `--liste` | Existing backups and next automatic backup |
| `--minuterie 03:30` | **Automatic backup every day** at 03:30 (systemd timer; caught up at start-up if the VPS was off) |
| `--sans-minuterie` | Stops the automatic backup (the archives stay) |
| `--restaurer remote-station-AAAA-MM-JJ_HHMM.tar.gz` | Restores (after confirmation): first backs up the current state ("avant-restauration"), stops the service, puts the files back, redoes the permissions, restarts |
| `--dossier DIR` | Another folder than `/home/on6dp/backups` |

Check the timer: `systemctl list-timers remote-station-backup`; immediate test: `sudo systemctl start remote-station-backup`.

### By hand (without the script)

**Full backup** (code + data), to keep on the VPS and on your PC (WinSCP), **never on GitHub nor in a message**:

```bash
sudo mkdir -p /home/on6dp/backups
```
```bash
sudo tar -czf /home/on6dp/backups/remote-station-$(date +%F).tar.gz -C /opt remote-station
```
```bash
sudo chown on6dp: /home/on6dp/backups/*.tar.gz && sudo chmod 600 /home/on6dp/backups/*.tar.gz
```

**Restore** (same VPS or a new one, once nginx and Node.js are in place, section 17):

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


**Logbook in an SQLite database**: `backup.sh` first makes a consistent copy of it (`VACUUM INTO`, without stopping the service), put in the archive under the name `logs/logbook.db`; the live database and its `-wal` / `-shm` files are not archived as they are. On restore, these `-wal` / `-shm` files are removed; an older archive (logbook `logbook.json` only) sets the current database aside (`logbook.db.avant-restauration-…`) and the server takes the restored `logbook.json`.

## 15. Secret files

These files stay **on the VPS** (and in your private backups), never in the GitHub repository, in a release archive or in a message:
`config.json` (token), `users.json`, `comptes-*.csv`, `sessions.json`, `macros.json`, `profiles.json`, `logs/logbook.json`, `logs/logbook-config.json`, `logs/station-sessions.json`, `logs/lotw-agents.json`, `logs/sdr-agents.json`, `logs/*.log`, `logs/usage-*.jsonl`, `sstv/`. On a member's PC: `agent-lotw.json` (pairing token of the LoTW Agent).
The LoTW certificate and its password never leave the PC where TQSL is installed.
SSH passwords, keys and the token are never sent by e-mail or chat.

---

## 16. Common problems

| Symptom | Solution |
|---|---|
| The old design is shown | Do the update again, first deleting `public` and `lib` (section 3) |
| "permission denied" with `adduser.js` | `sudo chown -R remotestation:remotestation /opt/remote-station` |
| Station page: banner "Firefox has no serial port" | Open the page in **Chrome** or **Edge** |
| FTDX10 / FTDX101: TRX lamp green then orange every 2 s | TRX menu: **CAT RTS to OFF** |
| "Port open, no answer" | Wrong port (Enhanced, not Standard), wrong speed, or other software on the port |
| **Yellow** TRX lamp on the dashboard | Station online but TRX silent (off, cable): the page reopens the port as soon as it answers |
| "Station offline" while the Station page says "Connected" | Silent network cut: the page reconnects within 15 s; otherwise "Save and reconnect" |
| "Station offline (Station page closed or left)" | The Station page's tab was used for something else: keep it **alone in its window** |
| Station page "paused" or "discarded by Chrome" | Chrome → Performance → keep `remote.op0p.be` active; energy saver off; Windows: sleep Never |
| "Replaced by another Station page" | Another Station page is open elsewhere: close it, then "Save and reconnect" |
| No more TRX sound (orange alert on the dashboard) | USB sound card frozen: restarted by the Station page itself after 45 s of silence (assistant installed, once / 10 min); otherwise STATION menu → "Restart the TRX sound card" (managers). Assistant **version 2** (run `installer-carte-son.cmd` again once): also turns off Windows USB sleep at each start-up (`powercfg` USB selective suspend, `MSPower_DeviceEnable` of the USB hubs and sound cards) |
| Sync tab: "Server: NTP" NOT SYNCHRONISED or offset > 50 ms | The VPS is the reference for all decodes and for the transmit instant. Check `timedatectl`; for the millisecond, install chrony: `sudo apt install chrony` (replaces systemd-timesyncd), then `chronyc tracking` ("System time" should be a few ms) |
| Windows time of the club PC off (NetTime installed by hand) | Sound card assistant **version 4 and later** (version 5 advised: low priority, check once a minute): sets the Windows Time service (be.pool.ntp.org, europe.pool.ntp.org, time.cloudflare.com, queried every 1 to 4 min), resyncs at start-up, every hour and on "⟳ Set the time" (Sync tab). The club PC's offset is corrected for transmission anyway; uninstall NetTime to avoid two competing settings |
| Regular vertical lines (every 25 Hz) across the whole waterfall | Two sound captures sent at the same time by the Station page (successive restarts): fixed in 0.37.176; meanwhile, reload the Station page (Ctrl+F5) and keep only one tab of it open |
| TRX sound card gone from Windows ("USB Composite Device" in **Error**, no more "USB Audio CODEC" in Device Manager) | Assistant **version 3**: removes it and has it detected again by itself (check every 20 s, at most once / 5 min; also on "Restart the TRX sound card"). The Station page never takes another sound card in its place: alert "TRX sound card missing", automatic resume when it is back. By hand (administrator PowerShell): `Get-PnpDevice \| Where-Object InstanceId -like 'USB\VID_0D8C*'` then `pnputil /remove-device "<InstanceId>"` for each line and `pnputil /scan-devices`. If the error comes back often: short shielded USB cable with ferrites, another USB port of the PC (rear, no hub) |
| Phone: "the TRX did not answer the menu read…" | CAT link disturbed or TRX busy: try again; check the model chosen on the Station page |
| Phone: no modulation | Station page: sound output to the TRX chosen? "Remote phone level" high enough? Has the member turned on his microphone (green dot)? |
| TRX equaliser has no effect | FTDX10 / FTDX101: **MIC EQ** button on |
| MIC GAIN greyed out for a few seconds | Normal: the TRX has not yet given its value |
| A member does not have control although he is connected | Control belongs to a tab: close the other tabs or "Take control here" |

---

## 17. Full installation of a new server

### Which system to choose

| | Linux server (VPS or PC) | Windows 10 / 11 PC |
|---|---|---|
| For whom | **Advised for a club** (HTTPS, reachable from everywhere) | Single station without VPS, on the TRX's PC |
| File | `remote-station-X.Y.Z.tar.gz` | `RemoteStation-Setup-X.Y.Z.exe` |
| Installation | `install.sh` (below) | installer, "Serveur Remote Station" part ([windows/LISEZMOI-WINDOWS.md](windows/LISEZMOI-WINDOWS.md)) |
| Updates | 🔔 of the dashboard (`deploy/update.sh`, installed by `install.sh`) | run a more recent installer (data kept); the 🔔 only signals |

**Linux**: **Debian 12 / 13** or **Ubuntu 22.04 / 24.04 LTS**, **64-bit x86-64** (the script uses `apt-get`). Node.js 20 at least, **22.13 or later** for the SQLite logbook (`install.sh` adds NodeSource 22 if the system's version is too old). The native programs (`lib/bin`: wsjtxd, jt65, jttyd, jttygen, drmd, drmgen, drmrs) are **static x86-64** binaries: no glibc version requirement. **ARM (Raspberry Pi)**: not advised — without native programs, FT8 / FT4 go through ft8_lib (less sensitive), and JT65, JTTY and DRM are missing.

**Windows**: **10 or 11, 64-bit**. Node.js 20 or later (offered by the installer with winget). The same programs as `.exe` (MinGW-w64, linked to the universal CRT shipped with Windows 10 / 11). The installer is not signed: SmartScreen → "More info" → "Run anyway". DRM under Windows needs an installer 0.43.63 or more recent (`WIN_INSTALLER` in `server.js` = last installer built).

### In one command with `install.sh` (recommended)

On a new Debian / Ubuntu VPS, with the site name (DNS A record) already pointing to this server. Copy the archive with WinSCP, then:

```bash
sudo tar -xzf /home/on6dp/remote-station-X.Y.Z.tar.gz -C /opt
```
```bash
sudo bash /opt/remote-station/deploy/install.sh --domaine remote.op0p.be --email on6dp@on6dp.be --admin ON6DP --sauvegarde 03:30
```

The script installs Node.js (22 if the system's is too old), nginx and certbot; creates the user `remotestation`; creates `config.json` with a **new token, never shown** (the Station page picks it up by itself); creates the administrator (password asked); installs the systemd service, the nginx site and the HTTPS certificate; installs the daily backup; then checks that the server answers.

| Option | Role |
|---|---|
| `--domaine NOM` | Site name (nginx + certificate) |
| `--email ADRESSE` | Address for Let's Encrypt (otherwise certbot asks for it) |
| `--admin INDICATIF` | First administrator |
| `--port N` | Internal port (9000 by default; new server only) |
| `--sauvegarde HH:MM` | Daily automatic backup (section 14) |
| `--sans-https` | No certificate (tests only: Chrome then refuses the serial port and the microphone) |

Then: set `clubName`, `stationCall`, `stationGrid` in `config.json` (section 5), create the members (section 4). To take over an old server: `backup.sh --restaurer` with a backup of the old one (section 14).
The script never deletes anything: run again on an existing server, it does a simple update.

### By hand

On a new Debian VPS (PuTTY / WinSCP access):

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

`init-config.js` creates `config.json` with a new station token. Then set `clubName`, `stationCall` and leave `"allowTx": false` (section 5).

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

- **HTTPS is required** (Chrome only allows Web Serial and the microphone on a secure page).
- The supplied nginx site passes on the members' real address (`X-Forwarded-For $remote_addr`), used by the journal and the "one account, one PC" rule.
- To recover accounts, logbook and settings from an old server: restore a backup (section 14) instead of `init-config.js` and `adduser.js`.
- Test: https://remote.op0p.be/station → administrator login → "Test without radio (simulation)", then the dashboard in another tab.

---

*Concept ON6DP, Paul (on6dp@on6dp.be) & AI Claude — Ultimate Remote.*

### Telnet clusters chosen by each member

- The **DX Cluster ▾** menu of the dashboard offers, below the two web clusters, a list of telnet clusters: each member chooses the one for his own spots (band map, mode pages).
- The list comes from `lib/data/clusters.json` (array `{ "name", "host", "port", "info" }`, about 225 clusters from the "DX-Cluster – Realtime status" list of November 2026: Belgian clusters first, then alphabetical order; port 23 when the list gives none; the number of users shown is that of the survey); a **Search** box filters the menu list (callsign, prefix, address); more can be added in `config.json` with `clusterList` (same format). The club cluster (`clusterHost` / `clusterPort`, name `clusterName`, by default "OP0P") is always first and stays the default.
- Each callsign's choice is kept in `logs/cluster-pref.json` (not to be published). A single link per cluster, shared; closed 10 minutes after the last member using it leaves. The `clusterCmds` commands (e.g. `set/skimmer`) are only sent to the club cluster.
- The spots sent by members ("Spot cluster" box, SPOT button) always go to the club cluster.
