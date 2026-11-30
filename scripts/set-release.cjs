'use strict';
// يحدّثُ قسمَ التنزيلِ في index.html بعدَ نشرِ إصدارٍ جديد:
//   node scripts/set-release.cjs --version 1.0.4 --setup-sha <hex> --setup-bytes <n> --portable-sha <hex> --portable-bytes <n>
const fs = require('fs');
const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
for (const k of ['version', 'setup-sha', 'setup-bytes', 'portable-sha', 'portable-bytes']) if (!a[k]) { console.error('missing --' + k); process.exit(1); }
let h = fs.readFileSync('index.html', 'utf8');
const mb = (n) => (Number(n) / 1e6).toFixed(1);
const set = (key, val) => { const re = new RegExp('(data-rel="' + key + '">)[^<]*(<)', 'g'); if (!re.test(h)) throw new Error('no marker ' + key); h = h.replace(re, '$1' + val + '$2'); };
set('ver', a.version);
set('setup-sha', a['setup-sha'].toUpperCase()); set('portable-sha', a['portable-sha'].toUpperCase());
set('setup-size', mb(a['setup-bytes'])); set('portable-size', mb(a['portable-bytes']));
h = h.replace(/(data-rel-href="setup" href=")[^"]*"/, '$1https://github.com/MostafaOkhrais/foxos-landing/releases/download/v' + a.version + '/FoxOS-Setup-' + a.version + '.exe"');
h = h.replace(/(data-rel-href="portable" href=")[^"]*"/, '$1https://github.com/MostafaOkhrais/foxos-landing/releases/download/v' + a.version + '/FoxOS-Portable-' + a.version + '.exe"');
fs.writeFileSync('index.html', h);
console.log('release markers updated to', a.version);
