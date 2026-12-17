import { afterEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { SITE_CONFIGURATION, validateOrigin } from './site.model';
import { SiteViewModel } from './site.viewmodel';

afterEach(() => TestBed.resetTestingModule());
describe('Getrennte Website-Navigation', () => {
  it.each(['hardware', 'software'] as const)(
    'bleibt in %s lokal und wechselt nur ausdrücklich die Domain',
    (area) => {
      TestBed.configureTestingModule({
        providers: [
          {
            provide: SITE_CONFIGURATION,
            useValue: {
              area,
              hardwareOrigin: 'https://hardware.example',
              softwareOrigin: 'https://software.example',
            },
          },
        ],
      });
      const vm = TestBed.inject(SiteViewModel);
      expect(vm.areaUrl(area)).toBe('/start.html');
      expect(vm.areaUrl(area === 'hardware' ? 'software' : 'hardware')).toBe(
        `https://${area === 'hardware' ? 'software' : 'hardware'}.example/start.html`,
      );
      expect(vm.isSelectionPage()).toBe(area === 'hardware');
      vm.setCurrentPath('/start.html');
      expect(vm.isSelectionPage()).toBe(false);
      vm.setCurrentPath('/index.html');
      expect(vm.isSelectionPage()).toBe(area === 'hardware');
    },
  );
  it.each([
    'javascript:alert(1)',
    'https://name:password@example.com',
    'http://public.example',
    'https://example.com/path',
    'https://example.com/?x=1',
    'https://example.com/#x',
  ])('weist unsichere oder mehrdeutige Ursprünge zurück: %s', (value) => {
    expect(() => validateOrigin(value)).toThrow();
  });
  it.each(['http://localhost:4200', 'http://127.0.0.1:4201', 'https://example.com'])(
    'akzeptiert lokale Entwicklungsadressen und HTTPS: %s',
    (value) => {
      expect(validateOrigin(value)).toBe(value);
    },
  );
});
