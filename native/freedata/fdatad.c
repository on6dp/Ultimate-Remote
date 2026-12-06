/*
 * fdatad — modem OFDM des modes de données de codec2 (DATAC0…DATAC14 et modes « data_ofdm » sur mesure), réglé comme
 * FreeDATA 0.18 (DJ2LS et équipe, GPL v3 : freedata_server/codec2.py, modulator.py, demodulator.py) pour échanger avec
 * ses utilisateurs. Programme propre à Ultimate Remote (Remote Station) ; la bibliothèque codec2 (LGPL 2.1) est liée.
 *
 *   fdatad rx [MODES] BF du TRX à 8 kHz sur l'entrée standard, par paquets : 'A' + uint32 n (LE) + n échantillons int16 LE,
 *                    ou 'R' + uint32 0 (fin d'émission : synchro remise à zéro). Trames reçues (CRC16 de codec2 correct)
 *                    sur la sortie standard, une ligne JSON chacune : {"t":"f","m":"DATAC13","b":"hex sans CRC","snr":…,"fo":…}
 *                    et l'état « canal occupé » : {"t":"b","on":0|1,"m":"…"}.
 *   fdatad tx        lignes sur l'entrée standard : « MODE REPEATS PAUSE_MS DELAI_MS HEX[,HEX…] » ; pour chaque ligne, sur la
 *                    sortie standard : « OK n » puis n échantillons int16 LE à 8 kHz (silence, puis pour chaque répétition et
 *                    chaque trame : préambule, trame + CRC16, postambule ; pause après chaque répétition), ou « ERR texte ».
 *   fdatad info      caractéristiques de chaque mode (octets par trame, durées), en JSON.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <stdbool.h>
#include <math.h>
#include "freedv_api.h"
#include "ofdm_internal.h"
#include "modem_stats.h"
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

#define FS 8000
#define MAXM 16

typedef struct {
  const char *name;
  int mode;       /* mode codec2, ou FREEDV_MODE_DATA_CUSTOM */
  int custom;     /* 1 : réglages « data_ofdm » de FreeDATA */
  int ns, np, nc, nuwbits, bad_uw, amp_est;
  float tcp, ts, thresh, amp_scale, clip1, clip2;
  const char *code;
  int bpf_en, bpf_bw, bpf_n;
  const uint8_t *uw; int nuw;
} ModeDef;

/* Mots uniques (tx_uw) de freedata_server/codec2.py */
static const uint8_t UW_A[] = {1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0};
static const uint8_t UW_500[] = {0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1};
static const uint8_t UW_1700[] = {1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0};
static const uint8_t UW_2438[] = {1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1};

static const ModeDef MODES[] = {
  {"DATAC0", FREEDV_MODE_DATAC0, 0},
  {"DATAC1", FREEDV_MODE_DATAC1, 0},
  {"DATAC3", FREEDV_MODE_DATAC3, 0},
  {"DATAC4", FREEDV_MODE_DATAC4, 0},
  {"DATAC13", FREEDV_MODE_DATAC13, 0},
  {"DATAC14", FREEDV_MODE_DATAC14, 0},
  /* name        mode                     cust ns  np  nc nuw bad amp  tcp    ts     thresh amp_scale  clip1 clip2 code               bpf bw    n   uw */
  {"OFDM200", FREEDV_MODE_DATA_CUSTOM, 1, 5, 18, 3, 48, 18, 1, 0.006f, 0.016f, 0.45f, 2.5f * 300e3f, 1.2f, 1.0f, "H_256_512_4", 0, 400, 101, UW_A, 24},
  {"OFDM250", FREEDV_MODE_DATA_CUSTOM, 1, 5, 47, 4, 32, 12, 1, 0.006f, 0.016f, 0.5f, 2.0f * 300e3f, 1.2f, 1.0f, "H_1024_2048_4f", 1, 400, 101, UW_A, 24},
  {"OFDM500", FREEDV_MODE_DATA_CUSTOM, 1, 5, 32, 8, 56, 18, 1, 0.006f, 0.016f, 0.1f, 300e3f, 2.5f, 1.0f, "H_1024_2048_4f", 1, 600, 100, UW_500, 20},
  {"OFDM1700", FREEDV_MODE_DATA_CUSTOM, 1, 5, 38, 27, 16, 6, 1, 0.006f, 0.016f, 0.10f, 145e3f, 2.7f, 0.8f, "H_4096_8192_3d", 0, 2000, 100, UW_1700, 16},
  {"OFDM2438", FREEDV_MODE_DATA_CUSTOM, 1, 5, 52, 39, 24, 8, 0, 0.004f, 0.016f, 0.10f, 106e3f, 3.3f, 1.5f, "H_16200_9720", 1, 2700, 100, UW_2438, 22},
};
#define NMODES ((int)(sizeof(MODES) / sizeof(MODES[0])))

/* Filtre passe-bas (sinus cardinal) de codec2_filter_coeff.generate_filter_coefficients : B·sinc(n·B), réel seulement */
static float *sinc_lp(int bw, int n) {
  float *h = calloc(2 * n, sizeof(float));
  double B = (double)bw / FS;
  for (int i = 0; i < n; i++) {
    double x = (i - (n - 1) / 2.0) * B;
    h[i] = (float)(B * (fabs(x) < 1e-12 ? 1.0 : sin(M_PI * x) / (M_PI * x)));
  }
  return h;
}

static struct freedv *open_mode(const ModeDef *d) {
  if (!d->custom) return freedv_open(d->mode);
  /* Réglages par défaut de create_default_ofdm_config (codec2.py), puis ceux du mode */
  struct OFDM_CONFIG *c = calloc(1, sizeof(struct OFDM_CONFIG));
  c->tx_centre = 1500.0f; c->rx_centre = 1500.0f; c->fs = FS;
  c->ts = d->ts; c->rs = 1.0f / d->ts; c->tcp = d->tcp; c->timing_mx_thresh = d->thresh;
  c->nc = d->nc; c->ns = d->ns; c->np = d->np; c->bps = 2; c->txtbits = 0;
  c->nuwbits = d->nuwbits; c->bad_uw_errors = d->bad_uw; c->ftwindowwidth = 80; c->edge_pilots = 0;
  c->state_machine = "data"; c->codename = (char *)d->code;
  memset(c->tx_uw, 0, sizeof(c->tx_uw));
  for (int i = 0; i < d->nuw && i < MAX_UW_BITS; i++) c->tx_uw[i] = d->uw[i];
  c->amp_est_mode = d->amp_est;
  c->tx_bpf_en = d->bpf_en; c->rx_bpf_en = false;
  c->tx_bpf_proto = sinc_lp(d->bpf_bw, d->bpf_n); c->tx_bpf_proto_n = d->bpf_n;
  c->foff_limiter = false; c->amp_scale = d->amp_scale; c->clip_gain1 = d->clip1; c->clip_gain2 = d->clip2; c->clip_en = false;
  strncpy(c->mode, "CUSTOM", sizeof(c->mode) - 1);
  c->data_mode = "streaming"; c->fmin = -50.0f; c->fmax = 50.0f;
  struct freedv_advanced adv;
  memset(&adv, 0, sizeof(adv));
  adv.M = 2; adv.Rs = 100; adv.Fs = FS; adv.first_tone = 1000; adv.tone_spacing = 200; adv.codename = "H_256_512_4";
  adv.config = c;
  return freedv_open_advanced(FREEDV_MODE_DATA_CUSTOM, &adv);
}

static int find_mode(const char *name) {
  for (int i = 0; i < NMODES; i++) if (!strcmp(MODES[i].name, name)) return i;
  return -1;
}
static int hexval(int c) { return c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : c >= 'A' && c <= 'F' ? c - 'A' + 10 : -1; }

static void put16(FILE *o, const short *s, int n) { fwrite(s, sizeof(short), n, o); }

static int cmd_info(void) {
  printf("[");
  for (int i = 0; i < NMODES; i++) {
    struct freedv *f = open_mode(&MODES[i]);
    if (!f) { printf("%s{\"m\":\"%s\",\"err\":1}", i ? "," : "", MODES[i].name); continue; }
    int bpf = freedv_get_bits_per_modem_frame(f) / 8;
    int ntx = freedv_get_n_tx_modem_samples(f), npre = freedv_get_n_tx_preamble_modem_samples(f), npost = freedv_get_n_tx_postamble_modem_samples(f);
    printf("%s{\"m\":\"%s\",\"bytes\":%d,\"tx\":%d,\"pre\":%d,\"post\":%d,\"nin\":%d,\"s\":%.3f}", i ? "," : "", MODES[i].name, bpf, ntx, npre, npost,
           freedv_nin(f), (double)(ntx + npre + npost) / FS);
    freedv_close(f);
  }
  printf("]\n");
  return 0;
}

static int cmd_tx(void) {
  struct freedv *inst[NMODES];
  memset(inst, 0, sizeof(inst));
  static char line[1 << 16];
  while (fgets(line, sizeof(line), stdin)) {
    char mname[32]; int rep = 1, pause = 0, delay = 0; char *hexs = malloc(sizeof(line));
    hexs[0] = 0;
    if (sscanf(line, "%31s %d %d %d %65535s", mname, &rep, &pause, &delay, hexs) < 5) { printf("ERR ligne\n"); fflush(stdout); free(hexs); continue; }
    int mi = find_mode(mname);
    if (mi < 0) { printf("ERR mode\n"); fflush(stdout); free(hexs); continue; }
    if (!inst[mi]) inst[mi] = open_mode(&MODES[mi]);
    struct freedv *f = inst[mi];
    if (!f) { printf("ERR ouverture\n"); fflush(stdout); free(hexs); continue; }
    int bpf = freedv_get_bits_per_modem_frame(f) / 8;
    int ntx = freedv_get_n_tx_modem_samples(f), npre = freedv_get_n_tx_preamble_modem_samples(f), npost = freedv_get_n_tx_postamble_modem_samples(f);
    /* trames */
    int nfr = 1;
    for (char *p = hexs; *p; p++) if (*p == ',') nfr++;
    unsigned char *frames = calloc((size_t)nfr, (size_t)bpf);
    int k = 0, bad = 0;
    for (char *p = hexs; *p && k < nfr; k++) {
      int j = 0;
      while (*p && *p != ',') {
        int a = hexval(p[0]), b = p[1] ? hexval(p[1]) : -1;
        if (a < 0 || b < 0) { bad = 1; break; }
        if (j < bpf - 2) frames[k * bpf + j] = (unsigned char)(a * 16 + b);
        else bad = 1;
        j++; p += 2;
      }
      if (*p == ',') p++;
      if (bad) break;
    }
    if (bad) { printf("ERR trame\n"); fflush(stdout); free(frames); free(hexs); continue; }
    if (rep < 1) rep = 1;
    if (rep > 5) rep = 5;
    if (pause < 0) pause = 0;
    if (delay < 0) delay = 0;
    long total = (long)delay * FS / 1000 + (long)rep * ((long)nfr * (npre + ntx + npost) + (long)pause * FS / 1000);
    short *out = calloc((size_t)total, sizeof(short));
    long o = (long)delay * FS / 1000;
    for (int r = 0; r < rep; r++) {
      for (int i = 0; i < nfr; i++) {
        unsigned char *fr = frames + i * bpf;
        unsigned short crc = freedv_gen_crc16(fr, bpf - 2);
        fr[bpf - 2] = (unsigned char)(crc >> 8); fr[bpf - 1] = (unsigned char)(crc & 0xff);
        if (npre) { freedv_rawdatapreambletx(f, out + o); o += npre; }
        freedv_rawdatatx(f, out + o, fr); o += ntx;
        if (npost) { freedv_rawdatapostambletx(f, out + o); o += npost; }
      }
      o += (long)pause * FS / 1000;
    }
    printf("OK %ld\n", total);
    fflush(stdout);
    put16(stdout, out, (int)total);
    fflush(stdout);
    free(out); free(frames); free(hexs);
  }
  return 0;
}

static int cmd_rx(const char *list) {
  struct freedv *inst[NMODES];
  short *buf[NMODES]; int nbuf[NMODES], maxn[NMODES], sync[NMODES];
  unsigned char *bytes[NMODES];
  int use[NMODES];
  /* Modes écoutés (liste séparée par des virgules ; par défaut : ceux de FreeDATA 0.18 — signalisation, accusés, DATAC4 et
     les trois niveaux de vitesse ARQ) */
  if (!list) list = "DATAC13,DATAC14,DATAC4,OFDM500,DATAC1,OFDM2438";
  for (int i = 0; i < NMODES; i++) {
    const char *p = strstr(list, MODES[i].name);
    size_t L = strlen(MODES[i].name);
    use[i] = 0;
    while (p) { if ((p == list || p[-1] == ',') && (p[L] == 0 || p[L] == ',')) { use[i] = 1; break; } p = strstr(p + 1, MODES[i].name); }
  }
  for (int i = 0; i < NMODES; i++) {
    inst[i] = NULL;
    if (!use[i]) continue;
    inst[i] = open_mode(&MODES[i]);
    if (!inst[i]) { fprintf(stderr, "mode %s indisponible\n", MODES[i].name); return 2; }
    freedv_set_frames_per_burst(inst[i], 1);
    maxn[i] = freedv_get_n_max_modem_samples(inst[i]) + 8000;
    buf[i] = calloc((size_t)maxn[i], sizeof(short)); nbuf[i] = 0; sync[i] = 0;
    bytes[i] = calloc((size_t)(freedv_get_bits_per_modem_frame(inst[i]) / 8 + 2), 1);
  }
  int busy = 0;
  short in[4096];
  for (;;) {
    unsigned char hdr[5];
    if (fread(hdr, 1, 5, stdin) != 5) break;
    uint32_t n = (uint32_t)hdr[1] | ((uint32_t)hdr[2] << 8) | ((uint32_t)hdr[3] << 16) | ((uint32_t)hdr[4] << 24);
    if (hdr[0] == 'R') {
      for (int i = 0; i < NMODES; i++) if (inst[i]) { freedv_set_sync(inst[i], 0); nbuf[i] = 0; }
      continue;
    }
    if (hdr[0] != 'A' || n > 4096) break;
    if (fread(in, sizeof(short), n, stdin) != n) break;
    int anyb = 0; const char *bm = "";
    for (int i = 0; i < NMODES; i++) {
      if (!inst[i]) continue;
      if (nbuf[i] + (int)n > maxn[i]) nbuf[i] = 0; /* ne doit pas arriver */
      memcpy(buf[i] + nbuf[i], in, n * sizeof(short));
      nbuf[i] += (int)n;
      int nin = freedv_nin(inst[i]);
      while (nbuf[i] >= nin) {
        int bpf = freedv_get_bits_per_modem_frame(inst[i]) / 8;
        int nb = freedv_rawdatarx(inst[i], bytes[i], buf[i]);
        int st = freedv_get_rx_status(inst[i]);
        memmove(buf[i], buf[i] + nin, (size_t)(nbuf[i] - nin) * sizeof(short));
        nbuf[i] -= nin;
        nin = freedv_nin(inst[i]);
        sync[i] = st != 0;
        if (nb == bpf) {
          int s; float snr;
          freedv_get_modem_stats(inst[i], &s, &snr);
          struct MODEM_STATS ms;
          freedv_get_modem_extended_stats(inst[i], &ms);
          printf("{\"t\":\"f\",\"m\":\"%s\",\"snr\":%.1f,\"fo\":%d,\"b\":\"", MODES[i].name, snr, (int)lroundf(-ms.foff));
          for (int j = 0; j < bpf - 2; j++) printf("%02x", bytes[i][j]);
          printf("\"}\n");
          fflush(stdout);
        }
      }
      if (sync[i]) { anyb = 1; bm = MODES[i].name; }
    }
    if (anyb != busy) { busy = anyb; printf("{\"t\":\"b\",\"on\":%d,\"m\":\"%s\"}\n", busy, bm); fflush(stdout); }
  }
  return 0;
}

int main(int argc, char **argv) {
#ifdef _WIN32
  _setmode(_fileno(stdin), _O_BINARY);
  _setmode(_fileno(stdout), _O_BINARY);
#endif
  if (argc < 2) { fprintf(stderr, "usage : fdatad rx | tx | info\n"); return 1; }
  if (!strcmp(argv[1], "info")) return cmd_info();
  if (!strcmp(argv[1], "tx")) return cmd_tx();
  if (!strcmp(argv[1], "rx")) return cmd_rx(argc > 2 ? argv[2] : NULL);
  fprintf(stderr, "commande inconnue\n");
  return 1;
}
