const fs = require('fs');
const base = 'content/1-primero/economia-empresa/tests';
for (const f of ['pack-eae-test-general.json','pack-eae-preguntas-cortas.json']) {
  const j = JSON.parse(fs.readFileSync(base + '/' + f, 'utf8'));
  console.log('\n===== ' + f);
  for (const q of j.questions || []) {
    const t = q.tema || j.tema || '';
    if (!/^Tema [12]:/.test(t)) continue;
    console.log(`\n[${q.id}] ${t.slice(0,6)} · ${q.question}`);
    q.options.forEach((o, i) => console.log(`   ${i === q.correctIndex ? '✔' : ' '} ${String.fromCharCode(65+i)}) ${o}`));
    console.log('   expl: ' + q.explanation);
  }
}
