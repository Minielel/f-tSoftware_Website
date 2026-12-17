import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {validateOrigin} from '../src/site/origin.ts';
import {projectBody, renderStaticTemplate} from './page-projection.mjs';
import {pageBody} from './content.mjs';
const read = file => readFileSync(file, 'utf8');
const cfg = JSON.parse(read('src/site/deployment.json'));
const sw = read('deployment/managersql/index.html');
const hw = read('deployment/hauptseite/index.html');

// Resolve both public origins against their local release directories.
function inspectLinks() {
  let total=0;
  const roots = new Map([[cfg.hardwareOrigin,'hauptseite'],[cfg.softwareOrigin,'managersql']]);
  for (const [origin,area] of roots) {
    const dir='deployment/'+area;
    for (const name of readdirSync(dir).filter(n=>n.endsWith('.html'))) {
      for (const [,value] of read(dir+'/'+name).matchAll(/(?:href|src)="([^"]*)"/g)) {
        const u=new URL(value,origin+'/'+name);
        if (!roots.has(u.origin)) continue;
        // Pre-existing services on the primary host are outside this repository.
        if (u.origin===cfg.hardwareOrigin && ['/FastClientft.exe','/impressum/','/datenschutzerklaerung/'].includes(u.pathname)) {
          console.log('Verify with operator:',u.href);
          continue;
        }
        const path='deployment/'+roots.get(u.origin)+(u.pathname==='/'?'/index.html':u.pathname);
        assert.ok(existsSync(path),path);
        if (u.hash) assert.ok(read(path).includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),path+u.hash);
        total++;
      }
    }
  }
  console.log('Local references:',total);
  return total;
}
async function check(id,run) {
  const started=performance.now();
  await run();
  console.log(id, 'OK', (performance.now()-started).toFixed(3),'ms',new Date().toISOString());
}
// src/site/origin.ts
await check('W01', async () => { assert.throws(()=>validateOrigin('http://public.example')); });
// src/site/origin.ts
await check('W02', async () => { assert.throws(()=>validateOrigin('https://user@example.com')); });
// src/site/origin.ts
await check('W03', async () => { assert.throws(()=>validateOrigin('https://example.com/a')); });
// src/site/origin.ts
await check('W04', async () => { assert.throws(()=>validateOrigin('https://example.com/?x=1')); });
// src/site/origin.ts
await check('W05', async () => { assert.throws(()=>validateOrigin('https://example.com/#test')); });
// src/site/origin.ts
await check('W06', async () => { assert.throws(()=>validateOrigin('javascript:void(0)')); });
// src/site/origin.ts
await check('W07', async () => { assert.equal(validateOrigin('http://localhost:4200'),'http://localhost:4200'); });
// src/site/origin.ts
await check('W08', async () => { assert.equal(validateOrigin('http://127.0.0.1:4201'),'http://127.0.0.1:4201'); });
// src/site/origin.ts
await check('W09', async () => { assert.equal(validateOrigin('https://example.com'),'https://example.com'); });
// scripts/page-projection.mjs
await check('W10', async () => { assert.ok(projectBody('<a href="index.html">Link</a>', 'hardware/index.html', 'hardware').includes("routerLink=\"/start.html\"")); });
// scripts/page-projection.mjs
await check('W11', async () => { assert.ok(projectBody('<a href="#module">Link</a>', 'software/index.html', 'software').includes("routerLink=\"/\" fragment=\"module\"")); });
// scripts/page-projection.mjs
await check('W12', async () => { assert.ok(projectBody('<a href="software/index.html">Link</a>', 'index.html', 'hardware').includes("navigation.areaUrl('software', '/')")); });
// scripts/page-projection.mjs
await check('W13', async () => { assert.ok(projectBody('<a href="../index.html">Link</a>', 'software/support.html', 'software').includes("navigation.areaUrl('hardware', '/')")); });
// scripts/page-projection.mjs
await check('W14', async () => { assert.ok(projectBody('<a href="/downloads/ftsoft-kontakt.vcf">Link</a>', 'hardware/support.html', 'hardware').includes("href=\"/downloads/ftsoft-kontakt.vcf\"")); });
// scripts/page-projection.mjs
await check('W15', async () => { assert.ok(projectBody('<a href="https://example.com">Link</a>', 'software/index.html', 'software').includes("href=\"https://example.com\"")); });
// scripts/page-projection.mjs
await check('W16', async () => { assert.ok(projectBody('<a href="support.html#faq">Link</a>', 'hardware/index.html', 'hardware').includes("routerLink=\"/support.html\" fragment=\"faq\"")); });
// scripts/page-projection.mjs
await check('W17', async () => { assert.equal(renderStaticTemplate('<a routerLink="/support.html" fragment="faq">','hardware',cfg),'<a href="/support.html#faq">'); });
// scripts/content.mjs
await check('W18', async () => { await assert.rejects(pageBody('hardware/no-file.html'),{code:'ENOENT'}); });
// scripts/content.mjs
await check('W19', async () => { assert.equal((await pageBody('index.html')).split('<header>').length,2); });
// scripts/content.mjs
await check('W20', async () => { assert.ok((await pageBody('software/support.html')).includes('<footer>')); });
// scripts/build.mjs
await check('W21', async () => { assert.ok(sw.includes('ERP-Software') && !sw.includes('Zur Hardware')); });
// scripts/build.mjs
await check('W22', async () => { assert.ok(hw.includes('Zur Hardware') && hw.includes('href="'+cfg.softwareOrigin+'/"')); });
// scripts/build.mjs
await check('W23', async () => { assert.ok(!read('deployment/managersql/forms.js').includes('support@ftsoft.de')); });
// scripts/build.mjs
await check('W24', async () => { assert.ok(!existsSync('deployment/managersql/downloads/hardware-supportcheckliste.txt')); });
// scripts/build.mjs
await check('W25', async () => { assert.ok(read('deployment/hauptseite/faq.html').includes('support.html#faq')); });
// scripts/build.mjs
await check('W26', async () => { assert.ok(read('deployment/managersql/404.html').includes('href="/"')); });
// scripts/build.mjs
await check('W27', async () => { assert.ok(inspectLinks()>0); });

