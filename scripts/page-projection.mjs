import path from 'node:path';

/** Only addresses change; elements, classes, text and order remain the source page’s. */
export function projectBody(document, sourcePath, area) {
  const body = document.replace(/<a\b[^>]*>/gi, (anchor) => {
    const href = anchor.match(/\bhref="([^"]*)"/);
    if (
      !href ||
      !href[1] ||
      href[1].startsWith('/downloads/') ||
      /^(?:[a-z]+:|\/\/)/i.test(href[1])
    )
      return anchor;
    if (href[1].startsWith('#')) {
      const current =
        sourcePath === 'index.html'
          ? '/'
          : path.posix.basename(sourcePath) === 'index.html'
            ? (area === 'software' ? '/' : '/start.html')
            : '/' + path.posix.basename(sourcePath);
      return anchor.replace(href[0], `routerLink="${current}" fragment="${href[1].slice(1)}"`);
    }
    const localHref =
      sourcePath === 'index.html' && href[1].startsWith('hardware/impressum.html')
        ? href[1].replace('hardware/', area + '/')
        : href[1];
    const destination = new URL(localHref, `https://local.invalid/${sourcePath}`);
    const pieces = destination.pathname.slice(1).split('/');
    const targetArea = ['hardware', 'software'].includes(pieces[0]) ? pieces[0] : null;
    const sourceFile = path.posix.basename(destination.pathname);
    let route;
    // The global brand always returns to the central area selector.
    if (!targetArea && area === 'software')
      return anchor.replace(href[0], "[href]=\"navigation.areaUrl('hardware', '/')\"");
    if (targetArea === 'software' && sourceFile === 'index.html') route = '/';
    else if (!targetArea) route = '/';
    else route = sourceFile === 'index.html' ? '/start.html' : `/${sourceFile}`;
    if (targetArea && targetArea !== area) {
      const suffix = route + destination.hash;
      return anchor.replace(href[0], `[href]="navigation.areaUrl('${targetArea}', '${suffix}')"`);
    }
    return anchor.replace(
      href[0],
      `routerLink="${route}"${destination.hash ? ` fragment="${destination.hash.slice(1)}"` : ''}`,
    );
  });
  return body.replaceAll('@', '&#64;');
}

/** Static fallback comes from the Angular template, not an older text copy. */
export function renderStaticTemplate(template, area, configuration) {
  return template.replace(/<a\b[^>]*>/gi, (anchor) => {
    const dynamic = anchor.match(
      /\[href\]="navigation\.areaUrl\('(hardware|software)', '([^']+)'\)"/,
    );
    if (dynamic) {
      const target = configuration[dynamic[1] + 'Origin'] + dynamic[2];
      return anchor.replace(dynamic[0], `href="${target}"`);
    }
    const route = anchor.match(/routerLink="([^"]*)"/);
    if (!route) return anchor;
    const fragment = anchor.match(/\sfragment="([^"]*)"/);
    const rendered = anchor.replace(
      route[0],
      `href="${route[1]}${fragment ? '#' + fragment[1] : ''}"`,
    );
    return fragment ? rendered.replace(fragment[0], '') : rendered;
  });
}
