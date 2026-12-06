'use strict';
/* Gestion des comptes : mots de passe hachés avec scrypt (module crypto natif). */
const crypto = require('crypto');
const fs = require('fs');

const dxcc = require('./dxcc');

// Préfixes belges (ancienne restriction de connexion ; gardés pour référence)
const BE_PREFIXES = ['ON', 'OO', 'OP', 'OQ', 'OR', 'OS', 'OT'];
// Indicatif radioamateur au format UIT, du monde entier : préfixe (1 ou 2 lettres, chiffre + 1 ou 2 lettres, ou
// lettre + chiffre), 1 à 4 chiffres, suffixe de 1 à 4 caractères qui commence et finit par une lettre.
// ON6DP, OP0P, OR0L, F4ABC, DL1ABC, K1A, W1AW, G4ABC, 2E0ABC, 4U1ITU, 3DA0RU, E51AAA, T88XX, OR75UBA…
// Refusés : BONJOUR, ROOT, ADMIN, TEST (pas de chiffre), 12345, ON6 (pas de suffixe)…
const HAM_RE = /^(?:[A-Z]{1,2}|[0-9][A-Z]{1,2}|[A-Z][0-9])[0-9]{1,4}[A-Z](?:[A-Z0-9]{0,2}[A-Z])?$/;
// indicatif d'écouteur belge (SWL) : ONL + numéro, ex. ONL12345 (écoute seule)
const LISTENER_RE = /^ONL[0-9]{1,6}$/;
// Préfixes en écoute seule par défaut (modifiable via "rxOnlyPrefixes" dans config.json)
const RX_ONLY_PREFIXES = ['ONL'];

function normCall(c) {
  return String(c || '').trim().toUpperCase();
}

/** Vrai pour un indicatif radioamateur : format UIT et préfixe d'un pays DXCC (cty.dat ; contrôle sauté si la table manque). */
function hamCall(c) {
  c = normCall(c);
  if (c.length < 3 || c.length > 10 || !HAM_RE.test(c)) return false;
  return !dxcc.entitiesAll().length || !!dxcc.lookup(c);
}

// Exceptions (config.json « allowedCalls ») : indicatifs spéciaux hors format admis nommément
const ANY_CALL_RE = /^[A-Z0-9]{1,3}[0-9][A-Z0-9]{1,4}(\/[A-Z0-9]{1,4})?$/;
/**
 * Indicatif admis à se connecter : tout indicatif radioamateur du monde, ou d'écouteur belge (ONL…).
 * onlyPrefixes (config.json, vide par défaut) : pour restreindre de nouveau à certains préfixes.
 */
function validCall(c, onlyPrefixes, exceptions) {
  c = normCall(c);
  if (exceptions && ANY_CALL_RE.test(c) && exceptions.some((x) => normCall(x) === c)) return true;
  if (!hamCall(c) && !LISTENER_RE.test(c)) return false;
  const pre = Array.isArray(onlyPrefixes) ? onlyPrefixes.map(normCall).filter(Boolean) : [];
  return !pre.length || pre.some((p) => c.startsWith(p));
}

/** Vrai si l'indicatif ne peut jamais émettre (ex. ONL, écouteurs). */
function isRxOnly(c, rxPrefixes) {
  return (rxPrefixes || RX_ONLY_PREFIXES).some((p) => c.startsWith(String(p).toUpperCase()));
}

function hashPassword(pass) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16);
    crypto.scrypt(String(pass), salt, 64, (err, key) => {
      if (err) return reject(err);
      resolve({ salt: salt.toString('hex'), hash: key.toString('hex') });
    });
  });
}

function verifyPassword(pass, rec) {
  return new Promise((resolve) => {
    if (!rec || !rec.salt || !rec.hash) return resolve(false);
    crypto.scrypt(String(pass), Buffer.from(rec.salt, 'hex'), 64, (err, key) => {
      if (err) return resolve(false);
      const ref = Buffer.from(rec.hash, 'hex');
      resolve(ref.length === key.length && crypto.timingSafeEqual(ref, key));
    });
  });
}

function loadUsers(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    throw e;
  }
}

function saveUsers(file, users) {
  const tmp = file + '.tmp';
  try {
    fs.writeFileSync(tmp, JSON.stringify(users, null, 2) + '\n', { mode: 0o600 });
    fs.renameSync(tmp, file);
  } catch (e) {
    if (e.code === 'EACCES' || e.code === 'EPERM') {
      const path = require('path');
      console.error('\nÉcriture impossible dans ' + path.dirname(file) + ' (droits). Aucun compte n’a été modifié.');
      console.error('Corrigez les droits puis relancez la commande :');
      console.error('  sudo chown -R remotestation:remotestation ' + path.dirname(file) + '\n');
      process.exit(1);
    }
    throw e;
  }
}

/** Compare deux secrets en temps constant, quelle que soit leur longueur. */
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/**
 * Compte hors service : désactivé (adduser.js --disable) ou date de fin dépassée (adduser.js --until, fin d'affiliation).
 * La date « until » (AAAA-MM-JJ) est le dernier jour permis (jusqu'à minuit, heure belge approximée en UTC+1).
 */
function userOff(rec, now) {
  if (!rec) return 'inconnu';
  if (rec.disabled) return 'désactivé';
  if (rec.until && /^\d{4}-\d{2}-\d{2}$/.test(rec.until) && (now || Date.now()) > Date.parse(rec.until + 'T23:59:59+01:00')) return 'expiré le ' + rec.until.split('-').reverse().join('/');
  return '';
}

module.exports = { userOff, BE_PREFIXES, RX_ONLY_PREFIXES, normCall, validCall, hamCall, isRxOnly, hashPassword, verifyPassword, loadUsers, saveUsers, safeEqual };
