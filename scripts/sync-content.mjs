import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { projectBody } from './page-projection.mjs';

import { pageBody, titles, redirects as redirectsByArea } from './content.mjs';
await mkdir('src/generated', { recursive: true });
const inventory = [];
for (const area of ['hardware', 'software']) {
  const files = [
    ...(area === 'hardware' ? ['index.html'] : []),
    ...(await readdir(`content/pages/${area}`))
      .filter((file) => file.endsWith('.html'))
      .sort()
      .map((file) => `${area}/${file}`),
  ];
  const routes = [];
  for (const file of files) {
    const original = await pageBody(file);
    const basename = file === 'index.html' ? 'selection' : file.split('/')[1].replace('.html', '');
    const route =
      file === 'index.html' ? '' : basename === 'index' ? (area === 'software' ? '' : 'start.html') : `${basename}.html`;
    const title = titles[file];
    if (!title) throw new Error('Missing page title for ' + file);
    const className =
      area[0].toUpperCase() +
      area.slice(1) +
      basename[0].toUpperCase() +
      basename.slice(1) +
      'Component';
    const directory = `src/pages/${area}`;
    await mkdir(directory, { recursive: true });
    await writeFile(`${directory}/${basename}.component.html`, projectBody(original, file, area));
    await writeFile(
      `${directory}/${basename}.component.ts`,
      `import { Component, ChangeDetectionStrategy${basename === 'selection' || area === 'software' ? ', inject' : ''} } from '@angular/core';
import { RouterLink } from '@angular/router';
${basename === 'selection' || area === 'software' ? "import { SiteViewModel } from '../../site/site.viewmodel';" : ''}

/** Displays the ${area} ${basename} view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './${basename}.component.html'
})
export class ${className} {
${basename === 'selection' || area === 'software' ? '  readonly navigation = inject(SiteViewModel);' : ''}
}
`,
    );
    routes.push(
      `  {path:${JSON.stringify(route)},title:${JSON.stringify(title)},loadComponent:()=>import('../pages/${area}/${basename}.component').then(page=>page.${className})}`,
    );
    inventory.push({
      area,
      route,
      source: file,
      title,
      sha256: createHash('sha256').update(original).digest('hex'),
    });
  }
  const aliases = {
    'index.html': '',
    start: 'start.html',
    support: 'support.html',
    fernwartung: 'fernwartung.html',
    impressum: 'impressum.html',
    [`support-${area}`]: 'support.html',
  };
  const redirects = redirectsByArea[area];
  for (const [file, url] of Object.entries(redirects)) {
    const destination = area === 'software' ? url.replace(/^start\.html/, '') : url;
    aliases[file] = '/' + destination;
    aliases[file.replace('.html', '')] = '/' + destination;
  }
  if (area === 'software')
    Object.assign(aliases, { 'start.html': '/', start: '/', 'manager-sql': '/#produkt' });
  for (const [from, to] of Object.entries(aliases))
    routes.push(
      `  {path:${JSON.stringify(from)},redirectTo:${JSON.stringify(to)},pathMatch:'full'}`,
    );
  routes.push(
    `  {path:'**',title:'Seite nicht gefunden | f&t',loadComponent:()=>import('../site/not-found.component').then(page=>page.NotFoundComponent)}`,
  );
  await writeFile(
    `src/generated/${area}.routes.ts`,
    `import { Routes } from '@angular/router';\n\nexport const routes: Routes = [\n${routes.join(',\n')}\n];\n`,
  );
}
await writeFile('src/generated/page-inventory.json', JSON.stringify(inventory, null, 2) + '\n');
console.log(`${inventory.length} fertige Seitenansichten erstellt.`);
