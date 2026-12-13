const fs = require('fs');
const path = require('path');
const dir = '.tmp/eco-audit';
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
const t1 = norm(fs.readFileSync(path.join(dir, 't1-ciencia.txt'), 'utf8') + ' ' + fs.readFileSync(path.join(dir, 't1-formas.txt'), 'utf8') + ' ' + fs.readFileSync(path.join(dir, 't1-ideas.txt'), 'utf8'));
const t2 = norm(fs.readFileSync(path.join(dir, 't02.txt'), 'utf8'));
const stop = new Set('para como este esta estos estas entre desde hasta sobre todo toda todos todas cuando donde porque aunque mismo misma siendo sido hacer hace parte partes puede pueden debe deben tiene tienen segun mediante dentro fuera cada otro otra otros otras solo tambien'.split(' '));
const packs = [
  'pack-economia-tema-01-ciencia-economica-empresa.json',
  'pack-economia-tema-02-teorias-administracion.json',
  'pack-eae-test-general.json',
  'pack-eae-preguntas-cortas.json'
];
const base = 'content/1-primero/economia-empresa/tests';
const rows = [];
for (const f of packs) {
  const j = JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));
  for (const q of j.questions || []) {
    const tema = q.tema || j.tema || '';
    if (!/^Tema [12]:/.test(tema)) continue;
    const pdf = tema.startsWith('Tema 1') ? t1 : t2;
    const correct = q.options[q.correctIndex] || '';
    const tokens = [...new Set(norm(q.question + ' ' + correct).split(' ').filter(w => w.length >= 5 && !stop.has(w)))];
    const missing = tokens.filter(w => !pdf.includes(w));
    const coverage = tokens.length ? (tokens.length - missing.length) / tokens.length : 1;
    rows.push({ file: f, id: q.id, tema: tema.slice(0, 6), q: q.question, coverage, missing });
  }
}
rows.sort((a, b) => a.coverage - b.coverage);
for (const r of rows) {
  const flag = r.coverage < 0.6 ? 'BAJO ' : r.coverage < 0.8 ? 'medio' : 'ok   ';
  console.log(`${flag} ${(r.coverage * 100).toFixed(0).padStart(3)}%  ${r.id.padEnd(14)} ${r.q.slice(0, 90)}`);
  if (r.missing.length) console.log(`        no aparecen: ${r.missing.join(', ')}`);
}
console.log('\nTotal:', rows.length);
