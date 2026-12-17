import { readFile } from 'node:fs/promises';

const read = (path) => readFile('content/' + path, 'utf8');
export const titles = JSON.parse(await read('titles.json'));
export const redirects = JSON.parse(await read('redirects.json'));
const footer = await read('layout/footer.html');

/** Assemble identical page content for Angular, static fallback and file previews. */
export async function pageBody(source) {
  const body = await read('pages/' + source);
  if (source === 'index.html') return body;
  const area = source.split('/')[0];
  const header = await read('layout/' + area + '-header.html');
  return header + body + footer;
}
