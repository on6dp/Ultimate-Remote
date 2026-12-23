#!/usr/bin/env python3
"""Page de présentation publique d'Ultimate Remote (FR, EN, NL, DE).

    python3 tools/presentation/build.py

Écrit public/presentation.html (français) et public/presentation-en|nl|de.html.
Le serveur les sert sous /ultimate-remote, /ultimate-remote/en, /nl, /de et remplace
__UR_VERSION__ par la version en service. Textes repris du dépliant ; aucune ressource
externe (pas de police, de script ni de traceur venant d'ailleurs).
"""
import html, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://remote.op0p.be'          # adresse officielle (canonical, Open Graph)
REPO = 'https://github.com/on6dp/Ultimate-Remote'
DL = REPO + '/tree/main/releases'
PATHS = {'fr': '/ultimate-remote', 'en': '/ultimate-remote/en', 'nl': '/ultimate-remote/nl', 'de': '/ultimate-remote/de'}
FILES = {'fr': 'presentation.html', 'en': 'presentation-en.html', 'nl': 'presentation-nl.html', 'de': 'presentation-de.html'}
LOCALE = {'fr': 'fr_BE', 'en': 'en_GB', 'nl': 'nl_BE', 'de': 'de_DE'}
IMG = {  # largeur, hauteur de la version 1600 px
    'face': (1556, 482), 'dash': (1600, 833), 'ft8w': (1600, 833), 'sdr': (1600, 747),
    'log': (1600, 667), 'ssb': (1600, 833), 'prop': (1600, 1024),
}
MODES = ['FT8 · FT4 · FT2', 'RTTY', 'WSPR', 'JT65', 'JTTY', 'MSK144', 'SSTV · DRM', 'FreeDV', 'FreeDATA', 'QO-100']
RIGS = 'Yaesu FTX-1, FTDX10, FT-710, FTDX101D / MP, FTDX5000, Icom IC-7300, IC-7760'

T = {}

T['fr'] = dict(
    title='Ultimate Remote — votre station radioamateur à distance',
    desc="Pilotez votre transceiver Yaesu ou Icom depuis le navigateur : phonie, CW, FT8 · FT4, RTTY, SSTV, FreeDV, page SDR, carnet LoTW, eQSL, Club Log et QRZ. Sous Windows ou Linux.",
    nav=['Fonctions', 'Numérique', 'Installer', 'Questions'], login='Connexion des membres',
    eyebrow='Logiciel de remote pour radioamateurs',
    h1='Votre station, pilotée depuis votre navigateur — où que vous soyez.',
    lead="Ultimate Remote met votre transceiver dans une page web : prenez la main, réglez, écoutez et émettez comme si vous étiez au shack. Les modes numériques sont décodés sur le serveur de la station, et chaque QSO part tout seul dans le carnet, puis vers LoTW, eQSL, Club Log et QRZ.com.",
    cta=['Télécharger', 'Voir sur GitHub'], facts='Version __UR_VERSION__ · Windows ou Linux · 6 langues',
    phone='Phonie',
    cap_face='La face avant du TRX, en direct dans le navigateur (ici le Yaesu FTDX101MP).',
    s_traffic=('Tout le trafic, à distance', "Prenez la main, réglez, écoutez, émettez : votre TRX répond comme si vous étiez au shack. Une seule personne a la main à la fois ; les autres écoutent."),
    cap_dash='Le dashboard : deux VFO, S-mètre, filtres, DSP, bandes, PTT, carnet de la station.',
    c_traffic=[
        ('Face avant', 'Chaque TRX à l’écran', RIGS + ' dans le navigateur. Aussi par DX Commander. Commutateur d’antennes : jusqu’à 6 antennes au dashboard.'),
        ('TRX SSB', 'Phonie avec votre micro', 'Micro et casque du PC, égaliseurs, 24 mémoires vocales et voix de synthèse, contests avec numéro de série.'),
        ('TRX CW', 'Votre manipulateur', 'Palettes iambiques A / B ou pioche, par adaptateur USB, MIDI ou clavier ; macros F1 à F12 ; décodeur CW.'),
        ('DX cluster', 'Cartes de bande et carte DX', 'Les spots à côté de chaque mode, sur une carte du monde ou une carte azimutale centrée sur votre locator, POTA, SOTA et WWFF compris ; un clic et le TRX y va. Bandeau des DXpéditions en cours.'),
        ('Satellite', 'QO-100', 'Par les convertisseurs 2 m et 70 cm : la case QO-100 se coche toute seule, le QSO est noté en satellite sur 2,4 GHz.'),
        ('Formation', 'Suivre l’opérateur', 'Vos pages montrent le même mode et les mêmes réglages que celui qui a la main : idéal pour apprendre à distance.'),
    ],
    cap_ssb='La page phonie : deux VFO, PTT, micro, mémoires vocales, fiche du QSO et log SSB.',
    s_digital=('Les modes numériques intégrés', "Rien à installer : les décodeurs tournent sur le serveur de la station, et chaque QSO part tout seul dans le carnet."),
    cap_ft8='La page FT8 : cascade, activité de bande, fréquence RX et pays DXCC par bande.',
    c_digital=[
        ('FT8 · FT4 · FT2', 'Décodage profond', 'Quatre passes de décodage, deux QSO à la fois, mode Hound (Fox et SuperFox), alertes « nouveau pays ».'),
        ('RTTY · WSPR · JT65 · JTTY · MSK144', 'Les classiques', 'Deux décodeurs RTTY et ses contests ; balise WSPR avec « Qui m’a entendu ? » ; JT65, JTTY et MSK144 (météores).'),
        ('SSTV · DRM', 'Images', 'Martin, Scottie, Robot, PD, et la SSTV numérique DRM compatible EasyPal et QSSTV, en réception et en émission.'),
        ('FreeDV · FreeDATA', 'Phonie et données numériques', 'FreeDV RADE, 700D, 700E et 1600 écoutés en même temps ; messages FreeDATA en OFDM sur HF.'),
    ],
    s_sdr=('Page SDR, comme SmartSDR', "Spectre et cascade de 0 à 60 MHz avec le RX888 MkII, ou le scope de l’IC-7300 et de l’IC-7760 : un clic sur un signal, et le TRX y va."),
    cap_sdr='La page SDR : VFO A sur 20 m en haut, VFO B sur 40 m en bas, spots du cluster sur le spectre.',
    c_sdr=[
        ('SDR', 'Un panorama par VFO', 'Sur les TRX à deux récepteurs : VFO A en haut, VFO B en bas, chacun avec sa bande, son zoom et sa cascade.'),
        ('SDR', 'Filtres à la souris', 'Tirez les bords de la bande passante, sur le spectre ou la cascade : largeur et IF SHIFT des Yaesu, TWIN PBT des Icom.'),
        ('Propagation', 'Bandes ouvertes, en direct', 'SFI, Kp, MUF, bandes ouvertes depuis votre locator, prévision de trajet HF heure par heure, VHF, Lune et essaims de météores.'),
    ],
    cap_prop='La page Propagation : indices solaires, bandes ouvertes depuis le locator, carte et ionosondes.',
    s_log=('Vos QSO partout, tout seuls', "Chaque QSO part vers LoTW, eQSL, Club Log et QRZ.com, sous l’indicatif sous lequel il a été fait."),
    cap_log='Le carnet : ★ confirmé, ✓ envoyé, pour chaque service et chaque QSO.',
    c_log=[
        ('LoTW', 'Signé par TQSL', 'Sur le PC de la station, ou sur le vôtre avec l’Agent LoTW ; confirmations lues toutes les heures.'),
        ('eQSL · Club Log', 'Envoi automatique', 'Après chaque QSO ; confirmations relevées et affichées dans le carnet.'),
        ('QRZ.com', 'Logbook et recherche', 'Logbook QRZ par indicatif ; nom, QTH et locator du correspondant en un clic.'),
        ('Votre logbook', 'Swisslog, SWISSLOG Web et les autres', 'Vos QSO arrivent par UDP dans votre logiciel de log, et dans les deux sens avec votre SWISSLOG Web ; import et export ADIF et Cabrillo.'),
        ('Diplômes', '21 diplômes suivis', 'DXCC, DXCC Challenge, WAZ, WAS, IOTA, WWFF, POTA, SOTA… par bande et par mode, pour chaque indicatif.'),
    ],
    s_how=('Comment ça marche', "Le PC de la station relie le TRX (CAT et carte son USB) au serveur par une simple page web dans Chrome ou Edge. Le serveur décode les modes numériques, tient le carnet et applique les sécurités d’émission ; les opérateurs n’installent rien."),
    how=[('TRX', 'Yaesu ou Icom'), ('PC de la station', 'Chrome ou Edge, page Station'), ('Serveur Ultimate Remote', 'VPS Linux ou PC Windows'), ('Opérateurs', 'navigateur, casque et micro')],
    how_links=['USB', 'internet', 'HTTPS'],
    s_nums=('En chiffres', 'Relevés sur une station de club en service (onglet Synchro et carnet).'),
    nums=[('0,1 s', 'pour décoder une période FT8 (1re passe)'), ('0,0 s', 'DT médian des stations décodées'), ('±10 ms', 'horloge du serveur, réglée par NTP'), ('150 ms', 'liaison station → serveur, mesurée et corrigée'), ('4', 'passes de décodage FT8 par période'), ('200 000', 'QSO gérés par le carnet de la station'), ('20', 'stations en réseau, log et n° de série communs'), ('6', 'langues : FR, EN, NL, DE, ES, IT')],
    s_safe=('Accès et sécurité', ''),
    c_safe=[
        ('Accès', 'Connexion personnelle', 'Chaque opérateur se connecte avec son indicatif et le mot de passe donné par le responsable de la station.'),
        ('Licence', 'Puissance et bandes selon la licence', 'Limites par classe de licence, prêtes pour les licences belges et réglables ; écouteurs : écoute seulement.'),
        ('Émission', 'Une seule main à la fois', 'Les autres écoutent et suivent l’opérateur ; émission dans les bandes autorisées seulement, durée maximale, coupure si la liaison tombe.'),
    ],
    s_inst=('Installez-le à votre station', "Ultimate Remote s’installe sous Linux ou Windows ; vous donnez ensuite accès aux OM de votre choix."),
    c_inst=[
        ('Linux', 'Serveur Linux (conseillé)', 'Debian 12 / 13 ou Ubuntu 22.04 / 24.04, 64 bits, sur un VPS ou un PC. Une commande (install.sh) installe tout, HTTPS compris, avec sauvegarde quotidienne.'),
        ('Windows', 'PC Windows 10 / 11', 'L’installateur RemoteStation-Setup met le serveur sur le PC du TRX, pour une station sans VPS.'),
        ('Opérateurs', 'Ce qu’il vous faut', 'Un PC avec Google Chrome ou Microsoft Edge, un casque et un micro. Rien à installer.'),
    ],
    docs='Documentation', doc_links=[('Guide des administrateurs', REPO + '/blob/main/GUIDE-ADMINISTRATEUR.md'), ('Manuel des opérateurs', REPO + '/blob/main/MANUEL.md'), ('Toutes les versions', DL)],
    s_faq='Questions fréquentes',
    faq=[
        ('Faut-il installer un logiciel sur le PC de l’opérateur ?', 'Non. Google Chrome ou Microsoft Edge suffit, avec un casque et un micro pour la phonie.'),
        ('Quels transceivers sont pris en charge ?', RIGS + ', avec leur face avant à l’écran. D’autres TRX passent par DX Commander.'),
        ('Faut-il un serveur sur internet ?', 'Pour donner accès de partout, un petit VPS Linux avec un nom de domaine et HTTPS est conseillé. Pour une station seule, l’installateur Windows met le serveur sur le PC du TRX.'),
        ('Plusieurs opérateurs peuvent-ils être connectés en même temps ?', 'Oui. Une seule personne a la main et émet ; les autres écoutent, regardent et peuvent suivre l’opérateur. La main se demande et se passe dans la page.'),
        ('Quels modes numériques sont disponibles ?', 'FT8, FT4, FT2, RTTY, WSPR, JT65, JTTY, MSK144, SSTV analogique et numérique (DRM), FreeDV et FreeDATA, décodés sur le serveur de la station.'),
        ('Où le télécharger ?', 'Sur GitHub, dépôt on6dp/Ultimate-Remote, dossier releases : archive pour Linux et installateur Windows de chaque version.'),
    ],
    foot='Ultimate Remote · conçu par ON6DP', lang_label='Langue',
)

T['en'] = dict(
    title='Ultimate Remote — remote control for your ham radio station',
    desc="Operate your Yaesu or Icom transceiver from a web browser: SSB phone, CW, FT8 · FT4, RTTY, SSTV, FreeDV, SDR panadapter, LoTW, eQSL, Club Log and QRZ logbook. Windows or Linux.",
    nav=['Features', 'Digital', 'Install', 'FAQ'], login='Members’ login',
    eyebrow='Remote station software for radio amateurs',
    h1='Your station, operated from your web browser — wherever you are.',
    lead="Ultimate Remote puts your transceiver in a web page: take control, tune, listen and transmit as if you were in the shack. Digital modes are decoded on the station’s server, and every QSO goes straight into the logbook, then to LoTW, eQSL, Club Log and QRZ.com.",
    cta=['Download', 'View on GitHub'], facts='Version __UR_VERSION__ · Windows or Linux · 6 languages',
    phone='Phone',
    cap_face='The transceiver’s front panel, live in your browser (here the Yaesu FTDX101MP).',
    s_traffic=('All your operating, remotely', "Take control, tune, listen, transmit: your transceiver responds as if you were in the shack. One operator at a time; everyone else listens in."),
    cap_dash='The dashboard: two VFOs, S-meter, filters, DSP, bands, PTT, station logbook.',
    c_traffic=[
        ('Front panel', 'Every rig on screen', RIGS + ' in your browser. Other rigs via DX Commander. Antenna switch: up to 6 antennas from the dashboard.'),
        ('TRX SSB', 'Phone with your own mic', 'Your PC’s mic and headset, equalisers, 24 voice memories and synthetic voices, contests with serial numbers.'),
        ('TRX CW', 'Your own key', 'Iambic A / B paddles or straight key, via USB, MIDI or keyboard; F1–F12 macros; CW decoder.'),
        ('DX cluster', 'Band maps & DX map', 'Spots next to every mode, on a world map or an azimuthal map centred on your locator, POTA, SOTA and WWFF included; one click tunes the rig. Ticker of current DXpeditions.'),
        ('Satellite', 'QO-100', 'Through the 2 m and 70 cm converters: the QO-100 box ticks itself and the QSO is logged as satellite on 2.4 GHz.'),
        ('Training', 'Follow the operator', 'Your pages show the same mode and settings as the operator in control: ideal for learning remotely.'),
    ],
    cap_ssb='The phone page: two VFOs, PTT, microphone, voice memories, QSO form and SSB log.',
    s_digital=('Digital modes, built in', "Nothing to install: the decoders run on the station’s server, and every QSO goes straight into the logbook."),
    cap_ft8='The FT8 page: waterfall, band activity, RX frequency and DXCC countries per band.',
    c_digital=[
        ('FT8 · FT4 · FT2', 'Deep decoding', 'Four decoding passes, two QSOs at once, Hound mode (Fox and SuperFox), “new country” alerts.'),
        ('RTTY · WSPR · JT65 · JTTY · MSK144', 'The classics', 'Two RTTY decoders and contests; WSPR beacon with “Who heard me?”; JT65, JTTY and MSK144 meteor scatter.'),
        ('SSTV · DRM', 'Pictures', 'Martin, Scottie, Robot, PD and digital DRM SSTV compatible with EasyPal and QSSTV, receive and transmit.'),
        ('FreeDV · FreeDATA', 'Digital voice and data', 'FreeDV RADE, 700D, 700E and 1600 heard at once; FreeDATA messages over HF OFDM.'),
    ],
    s_sdr=('SDR page, like SmartSDR', "Spectrum and waterfall from 0 to 60 MHz with the RX888 MkII, or the IC-7300 and IC-7760 scope: click a signal and the rig tunes to it."),
    cap_sdr='The SDR page: VFO A on 20 m at the top, VFO B on 40 m below, cluster spots on the spectrum.',
    c_sdr=[
        ('SDR', 'One panorama per VFO', 'On rigs with two receivers: VFO A at the top, VFO B below, each with its own band, zoom and waterfall.'),
        ('SDR', 'Filters with the mouse', 'Drag the passband edges on the spectrum or the waterfall: width and IF SHIFT on Yaesu, TWIN PBT on Icom.'),
        ('Propagation', 'Open bands, live', 'SFI, Kp, MUF, bands open from your locator, HF path forecast hour by hour, VHF, Moon and meteor showers.'),
    ],
    cap_prop='The Propagation page: solar indices, bands open from your locator, map and ionosondes.',
    s_log=('Your QSOs everywhere, automatically', "Every QSO goes to LoTW, eQSL, Club Log and QRZ.com, under the callsign it was made with."),
    cap_log='The logbook: ★ confirmed, ✓ sent, for each service and each QSO.',
    c_log=[
        ('LoTW', 'Signed by TQSL', 'On the station PC, or on yours with the LoTW Agent; confirmations read every hour.'),
        ('eQSL · Club Log', 'Sent automatically', 'After each QSO; confirmations fetched and shown in the logbook.'),
        ('QRZ.com', 'Logbook and lookup', 'QRZ Logbook per callsign; the other station’s name, QTH and locator in one click.'),
        ('Your logbook', 'Swisslog, SWISSLOG Web and others', 'Your QSOs reach your logging program over UDP, and go both ways with your SWISSLOG Web; ADIF and Cabrillo import and export.'),
        ('Awards', '21 awards tracked', 'DXCC, DXCC Challenge, WAZ, WAS, IOTA, WWFF, POTA, SOTA… per band and mode, for each callsign.'),
    ],
    s_how=('How it works', "The station PC links the transceiver (CAT and USB sound card) to the server through a simple web page in Chrome or Edge. The server decodes the digital modes, keeps the logbook and enforces the transmit safeguards; operators install nothing."),
    how=[('Transceiver', 'Yaesu or Icom'), ('Station PC', 'Chrome or Edge, Station page'), ('Ultimate Remote server', 'Linux VPS or Windows PC'), ('Operators', 'browser, headset and mic')],
    how_links=['USB', 'internet', 'HTTPS'],
    s_nums=('By the numbers', 'Measured on a club station in daily use (Synchro tab and logbook).'),
    nums=[('0.1 s', 'to decode an FT8 period (1st pass)'), ('0.0 s', 'median DT of the stations decoded'), ('±10 ms', 'server clock, NTP-disciplined'), ('150 ms', 'station → server link, measured and compensated'), ('4', 'FT8 decoding passes per period'), ('200,000', 'QSOs handled by the station logbook'), ('20', 'networked stations, shared log and serial numbers'), ('6', 'languages: FR, EN, NL, DE, ES, IT')],
    s_safe=('Access and safety', ''),
    c_safe=[
        ('Access', 'Personal login', 'Each operator logs in with their own callsign and password, given by the station owner.'),
        ('Licence', 'Power and bands by licence', 'Limits per licence class, ready for Belgian licences and adjustable; listeners: receive only.'),
        ('Transmit', 'One operator at a time', 'Others listen in and follow the operator; transmitting only in authorised bands, with a maximum duration and a cut-off if the link drops.'),
    ],
    s_inst=('Install it at your station', "Ultimate Remote runs on Linux or Windows; you then give access to the hams you choose."),
    c_inst=[
        ('Linux', 'Linux server (recommended)', 'Debian 12 / 13 or Ubuntu 22.04 / 24.04, 64-bit, on a VPS or a PC. One command (install.sh) sets everything up, HTTPS included, with a daily backup.'),
        ('Windows', 'Windows 10 / 11 PC', 'The RemoteStation-Setup installer puts the server on the transceiver’s PC, for a station without a VPS.'),
        ('Operators', 'What you need', 'A PC with Google Chrome or Microsoft Edge, a headset and a microphone. Nothing to install.'),
    ],
    docs='Documentation', doc_links=[('Administrator guide', REPO + '/blob/main/ADMIN-GUIDE.md'), ('User manual', REPO + '/blob/main/USER-MANUAL.md'), ('All releases', DL)],
    s_faq='Frequently asked questions',
    faq=[
        ('Does the operator need to install any software?', 'No. Google Chrome or Microsoft Edge is enough, with a headset and a microphone for phone.'),
        ('Which transceivers are supported?', RIGS + ', with their front panel on screen. Other rigs work through DX Commander.'),
        ('Do I need a server on the internet?', 'To give access from anywhere, a small Linux VPS with a domain name and HTTPS is recommended. For a single station, the Windows installer puts the server on the transceiver’s PC.'),
        ('Can several operators be connected at the same time?', 'Yes. One person has control and transmits; the others listen, watch and can follow the operator. Control is requested and handed over in the page.'),
        ('Which digital modes are available?', 'FT8, FT4, FT2, RTTY, WSPR, JT65, JTTY, MSK144, analogue and digital (DRM) SSTV, FreeDV and FreeDATA, decoded on the station’s server.'),
        ('Where can I download it?', 'On GitHub, repository on6dp/Ultimate-Remote, releases folder: a Linux archive and a Windows installer for each version.'),
    ],
    foot='Ultimate Remote · designed by ON6DP', lang_label='Language',
)

T['nl'] = dict(
    title='Ultimate Remote — uw amateurstation op afstand bediend',
    desc="Bedien uw Yaesu- of Icom-transceiver vanuit de webbrowser: telefonie, CW, FT8 · FT4, RTTY, SSTV, FreeDV, SDR-pagina, logboek met LoTW, eQSL, Club Log en QRZ. Onder Windows of Linux.",
    nav=['Functies', 'Digitaal', 'Installeren', 'Vragen'], login='Aanmelden voor leden',
    eyebrow='Remote-software voor radioamateurs',
    h1='Uw station, bediend vanuit uw webbrowser — waar u ook bent.',
    lead="Ultimate Remote zet uw transceiver in een webpagina: neem de bediening over, stem af, luister en zend alsof u in de shack zit. De digitale modes worden gedecodeerd op de server van het station, en elk QSO gaat vanzelf naar het logboek en daarna naar LoTW, eQSL, Club Log en QRZ.com.",
    cta=['Downloaden', 'Bekijken op GitHub'], facts='Versie __UR_VERSION__ · Windows of Linux · 6 talen',
    phone='Telefonie',
    cap_face='Het frontpaneel van de transceiver, live in uw browser (hier de Yaesu FTDX101MP).',
    s_traffic=('Al uw verkeer, op afstand', "Neem de bediening over, stem af, luister, zend: uw transceiver reageert alsof u in de shack zit. Eén operator tegelijk; de anderen luisteren mee."),
    cap_dash='Het dashboard: twee VFO’s, S-meter, filters, DSP, banden, PTT, stationslogboek.',
    c_traffic=[
        ('Frontpaneel', 'Elke transceiver op het scherm', RIGS + ' in uw browser. Andere toestellen via DX Commander. Antenneschakelaar: tot 6 antennes vanaf het dashboard.'),
        ('TRX SSB', 'Telefonie met uw eigen microfoon', 'Microfoon en headset van uw pc, equalizers, 24 spraakgeheugens en synthetische stemmen, contests met volgnummer.'),
        ('TRX CW', 'Uw eigen seinsleutel', 'Iambic-A / B-paddles of rechte sleutel, via USB, MIDI of toetsenbord; macro’s F1–F12; CW-decoder.'),
        ('DX cluster', 'Bandkaarten en DX-kaart', 'Spots naast elke mode, op een wereldkaart of een azimutale kaart rond uw locator, POTA, SOTA en WWFF inbegrepen; één klik stemt de transceiver af. Lichtkrant met de lopende DXpedities.'),
        ('Satelliet', 'QO-100', 'Via de converters op 2 m en 70 cm: het vakje QO-100 vinkt zichzelf aan en het QSO wordt gelogd als satelliet op 2,4 GHz.'),
        ('Opleiding', 'De operator volgen', 'Uw pagina’s tonen dezelfde mode en instellingen als de operator die de bediening heeft: ideaal om op afstand te leren.'),
    ],
    cap_ssb='De telefoniepagina: twee VFO’s, PTT, microfoon, spraakgeheugens, QSO-fiche en SSB-log.',
    s_digital=('Digitale modes, ingebouwd', "Niets te installeren: de decoders draaien op de server van het station, en elk QSO gaat rechtstreeks naar het logboek."),
    cap_ft8='De FT8-pagina: waterval, bandactiviteit, RX-frequentie en DXCC-landen per band.',
    c_digital=[
        ('FT8 · FT4 · FT2', 'Diepe decodering', 'Vier decodeerdoorgangen, twee QSO’s tegelijk, Hound-mode (Fox en SuperFox), alerts “nieuw land”.'),
        ('RTTY · WSPR · JT65 · JTTY · MSK144', 'De klassiekers', 'Twee RTTY-decoders en contests; WSPR-baken met “Wie heeft mij gehoord?”; JT65, JTTY en MSK144-meteorscatter.'),
        ('SSTV · DRM', 'Beelden', 'Martin, Scottie, Robot, PD en digitale DRM-SSTV, compatibel met EasyPal en QSSTV, ontvangen en zenden.'),
        ('FreeDV · FreeDATA', 'Digitale spraak en data', 'FreeDV RADE, 700D, 700E en 1600 tegelijk beluisterd; FreeDATA-berichten via OFDM op HF.'),
    ],
    s_sdr=('SDR-pagina, zoals SmartSDR', "Spectrum en waterval van 0 tot 60 MHz met de RX888 MkII, of de scope van de IC-7300 en IC-7760: klik op een signaal en de TRX stemt erop af."),
    cap_sdr='De SDR-pagina: VFO A op 20 m bovenaan, VFO B op 40 m eronder, clusterspots op het spectrum.',
    c_sdr=[
        ('SDR', 'Eén panorama per VFO', 'Op TRX’en met twee ontvangers: VFO A boven, VFO B onder, elk met eigen band, zoom en waterval.'),
        ('SDR', 'Filters met de muis', 'Versleep de randen van de doorlaatband op het spectrum of de waterval: breedte en IF SHIFT bij Yaesu, TWIN PBT bij Icom.'),
        ('Propagatie', 'Open banden, live', 'SFI, Kp, MUF, open banden vanaf uw locator, HF-padvoorspelling uur per uur, VHF, maan en meteorenzwermen.'),
    ],
    cap_prop='De propagatiepagina: zonne-indices, open banden vanaf uw locator, kaart en ionosondes.',
    s_log=('Uw QSO’s overal, vanzelf', "Elk QSO gaat naar LoTW, eQSL, Club Log en QRZ.com, onder de roepnaam waarmee het gemaakt is."),
    cap_log='Het logboek: ★ bevestigd, ✓ verzonden, voor elke dienst en elk QSO.',
    c_log=[
        ('LoTW', 'Ondertekend door TQSL', 'Op de pc van het station, of op de uwe met de LoTW-agent; bevestigingen elk uur gelezen.'),
        ('eQSL · Club Log', 'Automatisch verzonden', 'Na elk QSO; bevestigingen opgehaald en getoond in het logboek.'),
        ('QRZ.com', 'Logboek en opzoeken', 'QRZ-logboek per roepnaam; naam, QTH en locator van het tegenstation met één klik.'),
        ('Uw logboek', 'Swisslog, SWISSLOG Web en andere', 'Uw QSO’s komen via UDP in uw logprogramma, en gaan in beide richtingen met uw SWISSLOG Web; import en export in ADIF en Cabrillo.'),
        ('Diploma’s', '21 diploma’s gevolgd', 'DXCC, DXCC Challenge, WAZ, WAS, IOTA, WWFF, POTA, SOTA… per band en mode, voor elke roepnaam.'),
    ],
    s_how=('Hoe het werkt', "De pc van het station verbindt de transceiver (CAT en USB-geluidskaart) met de server via een eenvoudige webpagina in Chrome of Edge. De server decodeert de digitale modes, houdt het logboek bij en past de zendbeveiligingen toe; de operators installeren niets."),
    how=[('Transceiver', 'Yaesu of Icom'), ('Pc van het station', 'Chrome of Edge, Station-pagina'), ('Ultimate Remote-server', 'Linux-VPS of Windows-pc'), ('Operators', 'browser, headset en microfoon')],
    how_links=['USB', 'internet', 'HTTPS'],
    s_nums=('In cijfers', 'Gemeten op een clubstation in gebruik (tabblad Synchro en logboek).'),
    nums=[('0,1 s', 'om een FT8-periode te decoderen (1e doorgang)'), ('0,0 s', 'mediane DT van de gedecodeerde stations'), ('±10 ms', 'klok van de server, via NTP gelijkgezet'), ('150 ms', 'verbinding station → server, gemeten en gecorrigeerd'), ('4', 'FT8-doorgangen per periode'), ('200.000', 'QSO’s in het stationslogboek'), ('20', 'stations in netwerk, gedeeld logboek en volgnummers'), ('6', 'talen: FR, EN, NL, DE, ES, IT')],
    s_safe=('Toegang en veiligheid', ''),
    c_safe=[
        ('Toegang', 'Persoonlijke aanmelding', 'Elke operator meldt zich aan met zijn eigen roepnaam en wachtwoord, gekregen van de eigenaar van het station.'),
        ('Vergunning', 'Vermogen en banden volgens vergunning', 'Grenzen per vergunningsklasse, klaar voor Belgische vergunningen en aanpasbaar; luisteraars: alleen ontvangst.'),
        ('Zenden', 'Eén operator tegelijk', 'De anderen luisteren mee en volgen de operator; zenden alleen in toegelaten banden, met een maximale duur en uitschakeling als de verbinding wegvalt.'),
    ],
    s_inst=('Installeer het op uw station', "Ultimate Remote draait onder Linux of Windows; daarna geeft u toegang aan de amateurs van uw keuze."),
    c_inst=[
        ('Linux', 'Linux-server (aangeraden)', 'Debian 12 / 13 of Ubuntu 22.04 / 24.04, 64-bits, op een VPS of een pc. Eén commando (install.sh) installeert alles, HTTPS inbegrepen, met een dagelijkse back-up.'),
        ('Windows', 'Windows 10 / 11-pc', 'Het installatieprogramma RemoteStation-Setup zet de server op de pc van de transceiver, voor een station zonder VPS.'),
        ('Operators', 'Wat u nodig hebt', 'Een pc met Google Chrome of Microsoft Edge, een headset en een microfoon. Niets te installeren.'),
    ],
    docs='Documentatie', doc_links=[('Gids voor beheerders', REPO + '/blob/main/BEHEERDERSGIDS.md'), ('Handleiding (Engels)', REPO + '/blob/main/USER-MANUAL.md'), ('Alle versies', DL)],
    s_faq='Veelgestelde vragen',
    faq=[
        ('Moet de operator software installeren?', 'Nee. Google Chrome of Microsoft Edge volstaat, met een headset en een microfoon voor telefonie.'),
        ('Welke transceivers worden ondersteund?', RIGS + ', met hun frontpaneel op het scherm. Andere toestellen werken via DX Commander.'),
        ('Heb ik een server op internet nodig?', 'Om overal toegang te geven, is een kleine Linux-VPS met een domeinnaam en HTTPS aangeraden. Voor een alleenstaand station zet het Windows-installatieprogramma de server op de pc van de transceiver.'),
        ('Kunnen meerdere operators tegelijk verbonden zijn?', 'Ja. Eén persoon heeft de bediening en zendt; de anderen luisteren, kijken mee en kunnen de operator volgen. De bediening wordt in de pagina gevraagd en doorgegeven.'),
        ('Welke digitale modes zijn beschikbaar?', 'FT8, FT4, FT2, RTTY, WSPR, JT65, JTTY, MSK144, analoge en digitale (DRM) SSTV, FreeDV en FreeDATA, gedecodeerd op de server van het station.'),
        ('Waar kan ik het downloaden?', 'Op GitHub, repository on6dp/Ultimate-Remote, map releases: een Linux-archief en een Windows-installatieprogramma voor elke versie.'),
    ],
    foot='Ultimate Remote · ontworpen door ON6DP', lang_label='Taal',
)

T['de'] = dict(
    title='Ultimate Remote — Ihre Amateurfunkstation, ferngesteuert im Browser',
    desc="Bedienen Sie Ihren Yaesu- oder Icom-Transceiver aus dem Webbrowser: Telefonie, CW, FT8 · FT4, RTTY, SSTV, FreeDV, SDR-Seite, Logbuch mit LoTW, eQSL, Club Log und QRZ. Unter Windows oder Linux.",
    nav=['Funktionen', 'Digital', 'Installieren', 'Fragen'], login='Anmeldung für Mitglieder',
    eyebrow='Remote-Software für Funkamateure',
    h1='Ihre Station, bedient aus Ihrem Webbrowser — wo immer Sie sind.',
    lead="Ultimate Remote bringt Ihren Transceiver in eine Webseite: Bedienung übernehmen, abstimmen, hören und senden, als wären Sie im Shack. Die Digitalbetriebsarten werden auf dem Server der Station decodiert, und jedes QSO landet automatisch im Logbuch und danach bei LoTW, eQSL, Club Log und QRZ.com.",
    cta=['Download', 'Auf GitHub ansehen'], facts='Version __UR_VERSION__ · Windows oder Linux · 6 Sprachen',
    phone='Telefonie',
    cap_face='Die Frontplatte des Transceivers, live in Ihrem Browser (hier der Yaesu FTDX101MP).',
    s_traffic=('Ihr ganzer Funkbetrieb, aus der Ferne', "Übernehmen Sie die Bedienung, stimmen Sie ab, hören Sie, senden Sie: Ihr Transceiver reagiert, als wären Sie im Shack. Ein Operator zur Zeit; alle anderen hören mit."),
    cap_dash='Das Dashboard: zwei VFOs, S-Meter, Filter, DSP, Bänder, PTT, Stationslogbuch.',
    c_traffic=[
        ('Frontplatte', 'Jedes Gerät auf dem Bildschirm', RIGS + ' im Browser. Andere Geräte über DX Commander. Antennenumschalter: bis zu 6 Antennen vom Dashboard aus.'),
        ('TRX SSB', 'Telefonie mit Ihrem eigenen Mikrofon', 'Mikrofon und Headset Ihres PCs, Equalizer, 24 Sprachspeicher und synthetische Stimmen, Conteste mit laufender Nummer.'),
        ('TRX CW', 'Ihre eigene Taste', 'Iambic-A / B-Paddles oder Handtaste, über USB, MIDI oder Tastatur; Makros F1–F12; CW-Decoder.'),
        ('DX-Cluster', 'Bandkarten und DX-Karte', 'Spots neben jeder Betriebsart, auf einer Weltkarte oder einer Azimutalkarte um Ihren Locator, POTA, SOTA und WWFF inklusive; ein Klick stimmt das Gerät ab. Laufband der aktuellen DXpeditionen.'),
        ('Satellit', 'QO-100', 'Über die 2-m- und 70-cm-Konverter: das Feld QO-100 wird automatisch angekreuzt und das QSO als Satellit auf 2,4 GHz geloggt.'),
        ('Ausbildung', 'Dem Operator folgen', 'Ihre Seiten zeigen dieselbe Betriebsart und dieselben Einstellungen wie der bedienende Operator: ideal zum Lernen aus der Ferne.'),
    ],
    cap_ssb='Die Telefonieseite: zwei VFOs, PTT, Mikrofon, Sprachspeicher, QSO-Formular und SSB-Log.',
    s_digital=('Digitalbetriebsarten, eingebaut', "Nichts zu installieren: die Decoder laufen auf dem Server der Station, und jedes QSO landet direkt im Logbuch."),
    cap_ft8='Die FT8-Seite: Wasserfall, Bandaktivität, RX-Frequenz und DXCC-Länder pro Band.',
    c_digital=[
        ('FT8 · FT4 · FT2', 'Tiefe Decodierung', 'Vier Decodierdurchgänge, zwei QSOs gleichzeitig, Hound-Modus (Fox und SuperFox), Hinweise „neues Land“.'),
        ('RTTY · WSPR · JT65 · JTTY · MSK144', 'Die Klassiker', 'Zwei RTTY-Decoder und Conteste; WSPR-Bake mit „Wer hat mich gehört?“; JT65, JTTY und MSK144-Meteorscatter.'),
        ('SSTV · DRM', 'Bilder', 'Martin, Scottie, Robot, PD und digitales DRM-SSTV, kompatibel mit EasyPal und QSSTV, Empfang und Senden.'),
        ('FreeDV · FreeDATA', 'Digitale Sprache und Daten', 'FreeDV RADE, 700D, 700E und 1600 gleichzeitig gehört; FreeDATA-Nachrichten per OFDM auf KW.'),
    ],
    s_sdr=('SDR-Seite, wie SmartSDR', "Spektrum und Wasserfall von 0 bis 60 MHz mit dem RX888 MkII oder dem Scope von IC-7300 und IC-7760: ein Klick auf ein Signal, und der TRX stimmt darauf ab."),
    cap_sdr='Die SDR-Seite: VFO A auf 20 m oben, VFO B auf 40 m unten, Cluster-Spots im Spektrum.',
    c_sdr=[
        ('SDR', 'Ein Panorama pro VFO', 'Bei TRX mit zwei Empfängern: VFO A oben, VFO B unten, jeder mit eigenem Band, Zoom und Wasserfall.'),
        ('SDR', 'Filter mit der Maus', 'Die Ränder des Durchlassbereichs im Spektrum oder Wasserfall ziehen: Breite und IF SHIFT bei Yaesu, TWIN PBT bei Icom.'),
        ('Ausbreitung', 'Offene Bänder, live', 'SFI, Kp, MUF, offene Bänder ab Ihrem Locator, KW-Pfadprognose Stunde für Stunde, UKW, Mond und Meteorströme.'),
    ],
    cap_prop='Die Ausbreitungsseite: Sonnenindizes, offene Bänder ab Ihrem Locator, Karte und Ionosonden.',
    s_log=('Ihre QSOs überall, automatisch', "Jedes QSO geht zu LoTW, eQSL, Club Log und QRZ.com, unter dem Rufzeichen, mit dem es gefahren wurde."),
    cap_log='Das Logbuch: ★ bestätigt, ✓ gesendet, für jeden Dienst und jedes QSO.',
    c_log=[
        ('LoTW', 'Signiert von TQSL', 'Auf dem Stations-PC oder auf Ihrem mit dem LoTW-Agent; Bestätigungen stündlich gelesen.'),
        ('eQSL · Club Log', 'Automatisch gesendet', 'Nach jedem QSO; Bestätigungen abgerufen und im Logbuch angezeigt.'),
        ('QRZ.com', 'Logbuch und Abfrage', 'QRZ-Logbuch pro Rufzeichen; Name, QTH und Locator der Gegenstation mit einem Klick.'),
        ('Ihr Logbuch', 'Swisslog, SWISSLOG Web und andere', 'Ihre QSOs gelangen per UDP in Ihr Logprogramm und in beide Richtungen mit Ihrem SWISSLOG Web; Import und Export in ADIF und Cabrillo.'),
        ('Diplome', '21 Diplome verfolgt', 'DXCC, DXCC Challenge, WAZ, WAS, IOTA, WWFF, POTA, SOTA… pro Band und Betriebsart, für jedes Rufzeichen.'),
    ],
    s_how=('So funktioniert es', "Der Stations-PC verbindet den Transceiver (CAT und USB-Soundkarte) über eine einfache Webseite in Chrome oder Edge mit dem Server. Der Server decodiert die Digitalbetriebsarten, führt das Logbuch und wendet die Sendesicherungen an; die Operatoren installieren nichts."),
    how=[('Transceiver', 'Yaesu oder Icom'), ('Stations-PC', 'Chrome oder Edge, Station-Seite'), ('Ultimate-Remote-Server', 'Linux-VPS oder Windows-PC'), ('Operatoren', 'Browser, Headset und Mikrofon')],
    how_links=['USB', 'Internet', 'HTTPS'],
    s_nums=('In Zahlen', 'Gemessen an einer täglich genutzten Klubstation (Reiter Synchro und Logbuch).'),
    nums=[('0,1 s', 'Decodierung einer FT8-Periode (1. Durchgang)'), ('0,0 s', 'medianer DT der decodierten Stationen'), ('±10 ms', 'Serveruhr, per NTP synchronisiert'), ('150 ms', 'Station → Server, gemessen und ausgeglichen'), ('4', 'FT8-Durchgänge pro Periode'), ('200.000', 'QSOs im Stationslogbuch'), ('20', 'vernetzte Stationen, ein Log, gemeinsame Nummern'), ('6', 'Sprachen: FR, EN, NL, DE, ES, IT')],
    s_safe=('Zugang und Sicherheit', ''),
    c_safe=[
        ('Zugang', 'Persönliche Anmeldung', 'Jeder Operator meldet sich mit eigenem Rufzeichen und Passwort an, vergeben vom Stationsinhaber.'),
        ('Lizenz', 'Leistung und Bänder nach Lizenz', 'Grenzen pro Lizenzklasse, vorbereitet für belgische Lizenzen und anpassbar; Hörer: nur Empfang.'),
        ('Senden', 'Ein Operator zur Zeit', 'Die anderen hören mit und folgen dem Operator; Senden nur in zugelassenen Bändern, mit Höchstdauer und Abschaltung bei Verbindungsabbruch.'),
    ],
    s_inst=('Installieren Sie es an Ihrer Station', "Ultimate Remote läuft unter Linux oder Windows; danach geben Sie OMs Ihrer Wahl Zugang."),
    c_inst=[
        ('Linux', 'Linux-Server (empfohlen)', 'Debian 12 / 13 oder Ubuntu 22.04 / 24.04, 64 Bit, auf einem VPS oder PC. Ein Befehl (install.sh) richtet alles ein, HTTPS inklusive, mit täglicher Sicherung.'),
        ('Windows', 'Windows-10- / 11-PC', 'Der Installer RemoteStation-Setup legt den Server auf den PC des Transceivers, für eine Station ohne VPS.'),
        ('Operatoren', 'Was Sie brauchen', 'Ein PC mit Google Chrome oder Microsoft Edge, ein Headset und ein Mikrofon. Nichts zu installieren.'),
    ],
    docs='Dokumentation', doc_links=[('Handbuch für Administratoren', REPO + '/blob/main/ADMINISTRATOR-HANDBUCH.md'), ('Benutzerhandbuch (Englisch)', REPO + '/blob/main/USER-MANUAL.md'), ('Alle Versionen', DL)],
    s_faq='Häufige Fragen',
    faq=[
        ('Muss der Operator Software installieren?', 'Nein. Google Chrome oder Microsoft Edge genügt, mit Headset und Mikrofon für Telefonie.'),
        ('Welche Transceiver werden unterstützt?', RIGS + ', mit ihrer Frontplatte auf dem Bildschirm. Andere Geräte funktionieren über DX Commander.'),
        ('Brauche ich einen Server im Internet?', 'Für Zugang von überall wird ein kleiner Linux-VPS mit Domainnamen und HTTPS empfohlen. Für eine Einzelstation legt der Windows-Installer den Server auf den PC des Transceivers.'),
        ('Können mehrere Operatoren gleichzeitig verbunden sein?', 'Ja. Eine Person hat die Bedienung und sendet; die anderen hören, sehen zu und können dem Operator folgen. Die Bedienung wird in der Seite angefragt und übergeben.'),
        ('Welche Digitalbetriebsarten gibt es?', 'FT8, FT4, FT2, RTTY, WSPR, JT65, JTTY, MSK144, analoges und digitales (DRM) SSTV, FreeDV und FreeDATA, decodiert auf dem Server der Station.'),
        ('Wo kann ich es herunterladen?', 'Auf GitHub, Repository on6dp/Ultimate-Remote, Ordner releases: ein Linux-Archiv und ein Windows-Installer für jede Version.'),
    ],
    foot='Ultimate Remote · entwickelt von ON6DP', lang_label='Sprache',
)

CSS = r"""
:root{--bg:#0b1018;--bg2:#0f1724;--card:#131d2c;--line:#24344c;--text:#e6edf6;--dim:#a8b6c8;--acc:#f5c542;--cyan:#6fd6ff;--r:14px}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-weight:600}
a{color:var(--cyan)}
img{max-width:100%;height:auto;display:block}
.wrap{max-width:1180px;margin:0 auto;padding:0 16px}
header.top{position:sticky;top:0;z-index:5;background:rgba(11,16,24,.94);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
header.top .wrap{display:flex;align-items:center;gap:14px;min-height:58px;flex-wrap:wrap;padding-top:6px;padding-bottom:6px}
.brand{display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none;font-weight:800;font-size:18px;letter-spacing:.3px}
.brand img{width:34px;height:34px}
nav.menu{display:flex;gap:4px;flex-wrap:wrap;margin-left:auto}
nav.menu a{color:var(--dim);text-decoration:none;font-weight:700;font-size:14px;padding:6px 10px;border-radius:10px}
nav.menu a:hover{color:var(--text);background:var(--card)}
.langs{display:flex;gap:4px}
.langs a{font-weight:800;font-size:13px;color:var(--dim);text-decoration:none;border:1px solid var(--line);border-radius:10px;padding:4px 8px}
.langs a[aria-current]{color:#111;background:var(--acc);border-color:var(--acc)}
.btn{display:inline-flex;align-items:center;gap:8px;font-weight:800;text-decoration:none;border-radius:12px;padding:11px 18px;border:2px solid var(--acc);color:#111;background:var(--acc)}
.btn.ghost{background:transparent;color:var(--acc)}
.btn.small{padding:6px 12px;font-size:14px;border-radius:10px}
.hero{padding:42px 0 18px;background:radial-gradient(1200px 420px at 50% -80px,#1b3a66 0,transparent 70%)}
.eyebrow{display:inline-block;font-weight:800;font-size:13px;letter-spacing:1.2px;text-transform:uppercase;color:var(--cyan);border:1px solid #2b4f73;border-radius:999px;padding:4px 12px}
h1{font-size:clamp(28px,4.6vw,48px);line-height:1.12;margin:14px 0 12px;font-weight:900}
h2{font-size:clamp(23px,3vw,32px);line-height:1.2;margin:0 0 10px;font-weight:900}
h3{font-size:18px;margin:2px 0 6px;font-weight:800}
.lead{font-size:clamp(16px,1.6vw,19px);color:var(--dim);max-width:860px}
.ctas{display:flex;gap:12px;flex-wrap:wrap;margin:20px 0 8px}
.facts{color:var(--dim);font-size:14px;font-weight:700}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}
.chips li{font-weight:800;font-size:14px;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:5px 12px}
figure{margin:22px 0 0}
figure img{border-radius:var(--r);border:1px solid var(--line)}
figcaption{color:var(--dim);font-size:14px;margin-top:8px;font-weight:700}
section{padding:46px 0;border-top:1px solid #172233}
section.alt{background:var(--bg2)}
.intro{color:var(--dim);max-width:860px;margin:0 0 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;margin-top:22px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px}
.card .tag{font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--acc);font-weight:800}
.card p{margin:0;color:var(--dim);font-size:15px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}
.flow{display:flex;align-items:stretch;gap:0;flex-wrap:wrap;margin-top:22px}
.flow .node{flex:1 1 180px;background:var(--card);border:2px solid var(--line);border-radius:var(--r);padding:14px;text-align:center}
.flow .node b{display:block;font-size:17px}
.flow .node span{color:var(--dim);font-size:14px}
.flow .node.srv{border-color:var(--acc)}
.flow .link{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 8px;color:var(--cyan);font-weight:800;font-size:13px}
.flow .link i{font-style:normal;font-size:22px;line-height:1}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:22px}
.num{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px}
.num b{display:block;font:900 30px/1.1 "Roboto Mono",ui-monospace,Consolas,monospace;color:var(--acc)}
.num span{color:var(--dim);font-size:14px}
.docs{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
details{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px;margin-top:10px}
summary{cursor:pointer;font-weight:800;font-size:17px}
details p{margin:8px 0 2px;color:var(--dim)}
footer{border-top:1px solid var(--line);padding:26px 0 40px;color:var(--dim);font-size:14px}
footer .wrap{display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between}
@media (max-width:820px){.two{grid-template-columns:1fr}nav.menu{display:none}.flow{flex-direction:column}.flow .link{padding:6px 0}.flow .link i{transform:rotate(90deg)}}
@media (max-width:480px){header.top .wrap{gap:8px}.brand span{display:none}.btn{padding:10px 14px}}
@font-face{font-family:"Roboto Mono";src:url(/fonts/roboto-mono-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
"""

e = html.escape


def img(key, alt, lazy=True, hero=False):
    w, h = IMG[key]
    sizes = '(max-width: 1180px) 100vw, 1148px'
    return ('<img src="/img/pres/%s.jpg" srcset="/img/pres/%s-800.jpg 800w, /img/pres/%s.jpg %dw" sizes="%s" width="%d" height="%d" alt="%s"%s>'
            % (key, key, key, w, sizes, w, h, e(alt), '' if not lazy else ' loading="lazy" decoding="async"') + ('' if not hero else ''))


def fig(key, cap, lazy=True):
    return '<figure>%s<figcaption>%s</figcaption></figure>' % (img(key, cap, lazy), e(cap))


def cards(items):
    return '<div class="grid">' + ''.join('<div class="card"><div class="tag">%s</div><h3>%s</h3><p>%s</p></div>' % (e(a), e(b), e(c)) for a, b, c in items) + '</div>'


def page(lang):
    t = T[lang]
    url = SITE + PATHS[lang]
    alts = ''.join('<link rel="alternate" hreflang="%s" href="%s%s">' % (l, SITE, PATHS[l]) for l in PATHS)
    alts += '<link rel="alternate" hreflang="x-default" href="%s%s">' % (SITE, PATHS['en'])
    langs = ''.join('<a href="%s" hreflang="%s" lang="%s"%s>%s</a>' % (PATHS[l], l, l, ' aria-current="page"' if l == lang else '', l.upper()) for l in PATHS)
    ld_app = {
        '@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Ultimate Remote',
        'applicationCategory': 'CommunicationApplication', 'operatingSystem': 'Linux, Windows 10, Windows 11',
        'softwareVersion': '__UR_VERSION__', 'description': t['desc'], 'url': url, 'inLanguage': lang,
        'downloadUrl': DL, 'image': SITE + '/img/pres/og-%s.jpg' % lang, 'screenshot': SITE + '/img/pres/dash.jpg',
        'author': {'@type': 'Person', 'name': 'ON6DP'}, 'sameAs': [REPO],
    }
    ld_faq = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]}
    ld = lambda o: '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False).replace('</', '<\\/') + '</script>'
    mode_chips = ''.join('<li>%s</li>' % e(m) for m in [t['phone'], 'CW'] + MODES)
    flow = ''
    for i, (a, b) in enumerate(t['how']):
        if i:
            flow += '<div class="link" aria-hidden="true"><i>⇄</i>%s</div>' % e(t['how_links'][i - 1])
        flow += '<div class="node%s"><b>%s</b><span>%s</span></div>' % (' srv' if i == 2 else '', e(a), e(b))
    nums = ''.join('<div class="num"><b>%s</b><span>%s</span></div>' % (e(a), e(b)) for a, b in t['nums'])
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in t['faq'])
    docs = ''.join('<a class="btn ghost small" href="%s" rel="noopener">%s</a>' % (h, e(n)) for n, h in t['doc_links'])
    nav = t['nav']
    out = f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
{alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ultimate Remote">
<meta property="og:title" content="{e(t['title'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/img/pres/og-{lang}.jpg">
<meta property="og:image:alt" content="{e(t['title'])}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{LOCALE[lang]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/img/pres/og-{lang}.jpg">
<meta name="theme-color" content="#0b1018">
<link rel="icon" href="/img/icon-192.png">
<link rel="apple-touch-icon" href="/img/icon-192.png">
<link rel="preload" as="image" href="/img/pres/face.jpg" imagesrcset="/img/pres/face-800.jpg 800w, /img/pres/face.jpg 1556w" imagesizes="(max-width: 1180px) 100vw, 1148px">
<style>{CSS.strip()}</style>
{ld(ld_app)}
{ld(ld_faq)}
</head>
<body>
<header class="top"><div class="wrap">
<a class="brand" href="{PATHS[lang]}"><img src="/img/rs-logo.svg" alt="" width="34" height="34"><span>Ultimate Remote</span></a>
<nav class="menu" aria-label="Menu"><a href="#trafic">{e(nav[0])}</a><a href="#numerique">{e(nav[1])}</a><a href="#installer">{e(nav[2])}</a><a href="#faq">{e(nav[3])}</a></nav>
<div class="langs" role="navigation" aria-label="{e(t['lang_label'])}">{langs}</div>
<a class="btn small" href="/">{e(t['login'])}</a>
</div></header>
<main>
<div class="hero"><div class="wrap">
<span class="eyebrow">{e(t['eyebrow'])}</span>
<h1>{e(t['h1'])}</h1>
<p class="lead">{e(t['lead'])}</p>
<div class="ctas"><a class="btn" href="{DL}" rel="noopener">⬇ {e(t['cta'][0])}</a><a class="btn ghost" href="{REPO}" rel="noopener">{e(t['cta'][1])}</a></div>
<p class="facts">{e(t['facts'])}</p>
<ul class="chips">{mode_chips}</ul>
<figure>{img('face', t['cap_face'], lazy=False)}<figcaption>{e(t['cap_face'])}</figcaption></figure>
</div></div>

<section id="trafic"><div class="wrap">
<h2>{e(t['s_traffic'][0])}</h2><p class="intro">{e(t['s_traffic'][1])}</p>
{fig('dash', t['cap_dash'])}
{cards(t['c_traffic'])}
{fig('ssb', t['cap_ssb'])}
</div></section>

<section id="numerique" class="alt"><div class="wrap">
<h2>{e(t['s_digital'][0])}</h2><p class="intro">{e(t['s_digital'][1])}</p>
{fig('ft8w', t['cap_ft8'])}
{cards(t['c_digital'])}
</div></section>

<section id="sdr"><div class="wrap">
<h2>{e(t['s_sdr'][0])}</h2><p class="intro">{e(t['s_sdr'][1])}</p>
{fig('sdr', t['cap_sdr'])}
{cards(t['c_sdr'])}
{fig('prop', t['cap_prop'])}
</div></section>

<section id="carnet" class="alt"><div class="wrap">
<h2>{e(t['s_log'][0])}</h2><p class="intro">{e(t['s_log'][1])}</p>
{fig('log', t['cap_log'])}
{cards(t['c_log'])}
</div></section>

<section id="fonctionnement"><div class="wrap">
<h2>{e(t['s_how'][0])}</h2><p class="intro">{e(t['s_how'][1])}</p>
<div class="flow">{flow}</div>
</div></section>

<section id="chiffres" class="alt"><div class="wrap">
<h2>{e(t['s_nums'][0])}</h2><p class="intro">{e(t['s_nums'][1])}</p>
<div class="nums">{nums}</div>
</div></section>

<section id="securite"><div class="wrap">
<h2>{e(t['s_safe'][0])}</h2>
{cards(t['c_safe'])}
</div></section>

<section id="installer" class="alt"><div class="wrap">
<h2>{e(t['s_inst'][0])}</h2><p class="intro">{e(t['s_inst'][1])}</p>
{cards(t['c_inst'])}
<div class="ctas"><a class="btn" href="{DL}" rel="noopener">⬇ {e(t['cta'][0])}</a><a class="btn ghost" href="{REPO}" rel="noopener">{e(t['cta'][1])}</a></div>
<h3>{e(t['docs'])}</h3>
<div class="docs">{docs}</div>
</div></section>

<section id="faq"><div class="wrap">
<h2>{e(t['s_faq'])}</h2>
{faq}
</div></section>
</main>
<footer><div class="wrap">
<span><b>{e(t['foot'])}</b> · <a href="{REPO}" rel="noopener">github.com/on6dp/Ultimate-Remote</a></span>
<span class="langs">{langs}</span>
</div></footer>
</body>
</html>
"""
    return out


if __name__ == '__main__':
    for lang in PATHS:
        p = os.path.join(ROOT, 'public', FILES[lang])
        with open(p, 'w', encoding='utf-8') as f:
            f.write(page(lang))
        print(p)
