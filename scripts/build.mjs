import './sync-content.mjs';
import { readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { renderStaticTemplate } from './page-projection.mjs';
import { redirects } from './content.mjs';

const targets = { hauptseite: 'hardware', managersql: 'software' };
const selected = process.argv[2];
if (selected && !Object.hasOwn(targets, selected)) throw Error('Unknown deployment target');
const read = file => readFile(file, 'utf8');
const inventory = JSON.parse(await read('src/generated/page-inventory.json'));
const config = JSON.parse(await read('src/site/deployment.json'));
const wrapper = (title, body) => `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replaceAll('&','&amp;').replaceAll('<','&lt;')}</title>
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/forms.css">
<script defer src="/forms.js"></script></head><body>${body}</body></html>`;

// Only replace generated targets. Server templates live outside the web roots.
for (const [folder, area] of Object.entries(targets)) {
  if (selected && folder !== selected) continue;
  const dir = 'deployment/' + folder;
  const write = (name, data) => writeFile(dir + '/' + name, data);
  await rm(dir, {recursive:true,force:true});
  await mkdir(dir,{recursive:true});
  await cp('public',dir,{recursive:true});
  const other = area === 'hardware' ? 'software' : 'hardware';
  await rm(dir+'/downloads/'+other+'-supportcheckliste.txt',{force:true});
  const blocked = area === 'hardware' ? 'support@manager-sql.de' : 'support@ftsoft.de';
  await write('forms.js',(await read('public/forms.js')).replace(", '"+blocked+"'",''));
  for (const style of ['styles.css','forms.css']) await cp('src/'+style,dir+'/'+style);
  const pages = inventory.filter(p => p.area === area);
  for (const page of pages) {
    const name = page.source === 'index.html' ? 'selection' : page.source.split('/')[1].slice(0,-5);
    const template = await read('src/pages/'+area+'/'+name+'.component.html');
    // Same-page links keep native anchor semantics. Other pages can open from disk.
    const html = wrapper(page.title,renderStaticTemplate(template,area,config))
      .replaceAll('href="/'+page.route+'#','href="#')
      .replaceAll('href="/"','href="index.html"')
      .replaceAll('href="/#','href="index.html#')
      .replaceAll('href="/','href="')
      .replaceAll('src="/','src="')
      // Mark only cross-site routes owned by this project for the file preview.
      .replace(/href="(https:[^"]+)"/g, (attr, href) => {
        const url = new URL(href);
        if (url.origin !== config[other+'Origin']) return attr;
        const route = url.pathname.slice(1) || 'index.html';
        if (!/^[a-z0-9-]+[.]html$/.test(route)) return attr;
        const sibling = other === 'software' ? 'managersql' : 'hauptseite';
        return attr + ' data-local="../' + sibling + '/' + route + '"';
      });
    await write(page.route || 'index.html',html);
    if (!page.route && area === 'software') await write('start.html',html);
  }
  for(const [alias,target] of Object.entries(redirects[area])) {
    const path = area === 'software' ? target.replace(/^start\.html/,'index.html') : target;
    if (!/^[\w-]+\.html$/.test(alias) || !/^[\w-]+\.html#[\w-]+$/.test(path)) throw Error(alias);
    await write(alias,`<!doctype html><html lang="de"><meta charset="utf-8"><title>f&amp;t</title><script>location.replace('${path.split('#')[0]}'+(location.hash||'#${path.split('#')[1]}'))</script><a href="${path}">Zum Abschnitt</a></html>`);
  }
  // Keep the root link valid for nested HTTP errors and the standalone file.
  await write('404.html',`<!doctype html><html lang="de"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seite nicht gefunden</title>
<style>main{font:1.1rem system-ui;max-width:60rem;margin:10vh auto;padding:1rem;color:#122f52}a{color:#154ebc}</style>
<main><h1>Seite nicht gefunden</h1><a href="/">Zur Startseite</a></main>
<script>if(location.protocol==='file:')document.querySelector('a').href='index.html'</script></html>`);
  await write('robots.txt','User-agent: *\nDisallow: /\n');
  await write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+config[area+'Origin']+'/'+p.route+'</loc></url>').join('')+'</urlset>');
  console.log(folder,pages.length,'pages');
}
