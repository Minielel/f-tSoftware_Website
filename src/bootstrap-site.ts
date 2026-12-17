import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { Routes, provideRouter, withRouterConfig, withInMemoryScrolling } from '@angular/router';
import { AppComponent } from './site/app.component';
import { SITE_CONFIGURATION, SiteArea, validateOrigin } from './site/site.model';
import deployment from './site/deployment.json';

export function startSite(area: SiteArea, routes: Routes): void {
  const local =
    ['localhost', '127.0.0.1'].includes(location.hostname) &&
    ['4200', '4201'].includes(location.port);
  const configuration = {
    area,
    hardwareOrigin: validateOrigin(local ? 'http://localhost:4200' : deployment.hardwareOrigin),
    softwareOrigin: validateOrigin(local ? 'http://localhost:4201' : deployment.softwareOrigin),
  };
  void bootstrapApplication(AppComponent, {
    providers: [
      provideZonelessChangeDetection(),
      provideRouter(
        routes,
        withRouterConfig({ onSameUrlNavigation: 'reload' }),
        withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      ),
      { provide: SITE_CONFIGURATION, useValue: configuration },
    ],
  }).catch(() => {
    const root = document.querySelector('app-root');
    if (root)
      root.textContent = 'Die Seite konnte nicht geladen werden. Bitte laden Sie sie erneut.';
  });
}
