/* Progressive enhancement: contact drafts stay on the visitor's device. */
(() => {
  'use strict';
  // Delay deep links until the sticky header and the destination are laid out.
  if (!document.querySelector('app-root') && location.hash.length > 1) {
    const hash = location.hash;
    try {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        history.replaceState(history.state, '', location.pathname + location.search);
        window.addEventListener('load', () => {
          history.replaceState(history.state, '', hash);
          requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
        }, { once: true });
      }
    } catch { /* Leave malformed fragments and restricted file URLs to the browser. */ }
  }
  const recipients = new Set(['kontakt@ftsoft.de', 'support@ftsoft.de', 'support@manager-sql.de']);
  const fields = [
    ['name', 'Name'],
    ['company', 'Unternehmen'],
    ['email', 'E-Mail'],
    ['phone', 'Telefon'],
    ['system', 'System'],
    ['message', 'Anliegen'],
  ];

  function createDraft(form) {
    if (!form.reportValidity()) return null;
    const recipient = form.dataset.recipient;
    if (!recipients.has(recipient))
      throw new Error('Der Empfänger konnte nicht zugeordnet werden.');
    const data = new FormData(form);
    const body = fields
      .map(([key, label]) => {
        const value = String(data.get(key) || '').trim();
        const caption =
          form.elements.namedItem(key)?.closest('label')?.firstChild?.textContent?.trim() || label;
        return value ? `${caption}: ${value}` : '';
      })
      .filter(Boolean)
      .join('\n\n');
    return { recipient, subject: form.dataset.subject || 'Anfrage', body };
  }

  function status(form, message) {
    const output = form.querySelector('[role="status"]');
    if (output) output.textContent = message;
  }

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches('[data-email-form]')) return;
    event.preventDefault();
    try {
      const draft = createDraft(form);
      if (!draft) return;
      const link = `mailto:${draft.recipient}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
      window.location.href = link;
      status(
        form,
        'Die Nachricht wurde vorbereitet. Senden Sie sie in Ihrem E-Mail-Programm ab. Falls sich kein Programm öffnet, speichern Sie die Anfrage als Text und senden sie an ' +
          draft.recipient +
          '.',
      );
    } catch (error) {
      status(
        form,
        'Die Anfrage konnte nicht vorbereitet werden. Bitte schreiben Sie direkt an kontakt@ftsoft.de. Ihre Eingaben bleiben erhalten.',
      );
    }
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest('[data-download-request]');
    const form = trigger?.closest('form[data-email-form]');
    if (!(form instanceof HTMLFormElement)) return;
    try {
      const draft = createDraft(form);
      if (!draft) return;
      const text = `An: ${draft.recipient}\nBetreff: ${draft.subject}\n\n${draft.body}\n`;
      const objectUrl = URL.createObjectURL(
        new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }),
      );
      const download = document.createElement('a');
      download.href = objectUrl;
      download.download = 'ftsoft-anfrage.txt';
      document.body.append(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      status(
        form,
        'Die Textdatei wurde zum Speichern bereitgestellt. Es wurde keine Nachricht verschickt.',
      );
    } catch (error) {
      status(
        form,
        'Die Datei konnte nicht erzeugt werden. Sie können Ihren Text kopieren und per E-Mail senden.',
      );
    }
  });

  // Keep the content rendered until collapse finishes. Reverse on rapid toggles.
  const transitions = new WeakMap();
  function setExpanded(details, expanded) {
    const current = transitions.get(details);
    if (typeof details.animate !== 'function' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      current?.animation.cancel();
      transitions.delete(details);
      details.open = expanded;
      return;
    }
    if (current) {
      if (expanded !== current.expanded) {
        current.expanded = expanded;
        current.animation.reverse();
      }
      return;
    }
    if (expanded === details.open) return;
    const panel = details.querySelector(':scope > .panel');
    const style = getComputedStyle(details);
    const duration = parseFloat(style.getPropertyValue('--motion')) || 160;
    const easing = style.getPropertyValue('--curve').trim() || 'ease-out';
    let frames;
    if (panel) {
      // The navigation panel floats above the page and has its own scroll area.
      details.open = true;
      frames = [
        { opacity: 0, clipPath: 'inset(0 0 100% 0)' },
        { opacity: 1, clipPath: 'inset(0 0 0% 0)' },
      ];
    } else {
      const summary = details.querySelector('summary');
      const px = key => parseFloat(style[key]) || 0;
      const closed = summary.getBoundingClientRect().height + px('paddingTop') +
        px('paddingBottom') + px('borderTopWidth') + px('borderBottomWidth');
      details.open = true;
      const full = details.getBoundingClientRect().height;
      frames = [
        { height: closed + 'px', overflow: 'hidden' },
        { height: full + 'px', overflow: 'hidden' },
      ];
    }
    const animation = (panel || details).animate(expanded ? frames : frames.reverse(),
      { duration, easing, fill: 'both' });
    const entry = { animation, expanded };
    transitions.set(details, entry);
    animation.onfinish = () => {
      if (transitions.get(details) !== entry) return;
      details.open = entry.expanded;
      transitions.delete(details);
      animation.cancel();
    };
  }

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const menu = document.querySelector('details.site-menu[open]');
    if (menu && (!menu.contains(event.target) || event.target.closest('a'))) {
      setExpanded(menu, false);
    }
    const summary = event.target.closest('details > summary');
    if (!summary || event.defaultPrevented || event.target.closest('a,button,input')) return;
    const details = summary.parentElement;
    event.preventDefault();
    setExpanded(details, !(transitions.get(details)?.expanded ?? details.open));
  });
  /* Also supports the standalone HTML edition without Angular. */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !(event.target instanceof Element)) return;
    const menu = event.target.closest('details.site-menu');
    if (menu?.open) {
      setExpanded(menu, false);
      menu.querySelector('summary')?.focus();
    }
  });
})();

// Follow packaged sibling pages only when the static export is opened from disk.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[data-local]')) {
    link.href = link.dataset.local + link.search + link.hash;
  }
}
