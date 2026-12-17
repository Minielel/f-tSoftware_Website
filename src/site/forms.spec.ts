import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { describe, expect, it, vi } from 'vitest';

const script = readFileSync('public/forms.js', 'utf8');
const template = readFileSync('src/pages/hardware/index.component.html', 'utf8');
function setup() {
  const dom = new JSDOM(template, {
    runScripts: 'outside-only',
    url: 'https://local.invalid/start.html#kontakt',
  });
  dom.window.eval(script);
  const form = dom.window.document.querySelector('form')!;
  const set = (name: string, value: string) => {
    (form.elements.namedItem(name) as HTMLInputElement).value = value;
  };
  return { dom, form, set };
}
describe('Local contact drafts', () => {
  it('requires a name, valid email address and message before preparing a draft', () => {
    const { dom, form, set } = setup();
    expect(form.checkValidity()).toBe(false);
    set('name', 'Nik');
    set('message', 'Rückruf bitte');
    set('email', 'incorrect');
    expect(form.checkValidity()).toBe(false);
    set('email', 'nik@example.com');
    expect(form.checkValidity()).toBe(true);
    dom.window.close();
  });
  it('rejects an unexpected recipient without losing entered text', () => {
    const { dom, form, set } = setup();
    set('name', 'Nik');
    set('email', 'nik@example.com');
    set('message', 'Meine Anfrage');
    form.dataset.recipient = 'unexpected@example.com';
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    expect(form.querySelector('[role="status"]')?.textContent).toContain(
      'konnte nicht vorbereitet',
    );
    expect((form.elements.namedItem('message') as HTMLTextAreaElement).value).toBe('Meine Anfrage');
    dom.window.close();
  });
  it('creates a local text file with Unicode and reports that nothing was sent', async () => {
    const { dom, form, set } = setup();
    set('name', 'Müller');
    set('email', 'nik@example.com');
    set('message', 'Drucker & Netzwerk prüfen');
    let content: Blob | undefined;
    dom.window.Blob = NodeBlob as unknown as typeof dom.window.Blob;
    dom.window.URL.createObjectURL = vi.fn((blob) => {
      content = blob as Blob;
      return 'blob:test';
    });
    dom.window.URL.revokeObjectURL = vi.fn();
    const clicked = vi
      .spyOn(dom.window.HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    (form.querySelector('[data-download-request]') as HTMLButtonElement).click();
    expect(await content!.text()).toContain('Name: Müller');
    expect(await content!.text()).toContain('Drucker & Netzwerk prüfen');
    expect(clicked).toHaveBeenCalledOnce();
    expect(form.querySelector('[role="status"]')?.textContent).toContain(
      'keine Nachricht verschickt',
    );
    expect(dom.window.localStorage.length).toBe(0);
    dom.window.close();
  });
  it('keeps entered data and explains a failed download', () => {
    const { dom, form, set } = setup();
    set('name', 'Nik');
    set('email', 'nik@example.com');
    set('message', 'Rückruf');
    dom.window.URL.createObjectURL = () => {
      throw new Error('Browser unavailable');
    };
    (form.querySelector('[data-download-request]') as HTMLButtonElement).click();
    expect(form.querySelector('[role="status"]')?.textContent).toContain('konnte nicht erzeugt');
    expect((form.elements.namedItem('message') as HTMLTextAreaElement).value).toBe('Rückruf');
    dom.window.close();
  });
  it('closes an expanded menu with Escape and restores focus', () => {
    const { dom } = setup();
    const menu = dom.window.document.querySelector('details.site-menu') as HTMLDetailsElement;
    menu.open = true;
    menu
      .querySelector('a')!
      .dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menu.open).toBe(false);
    expect(dom.window.document.activeElement).toBe(menu.querySelector('summary'));
    dom.window.close();
  });
});
