import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template:
    '<main id="inhalt"><section class="hero"><div class="wrap"><h1>Seite nicht gefunden</h1><p>Diese Adresse ist nicht vorhanden.</p><a class="button" routerLink="/">Zur Bereichsauswahl</a> <a class="button secondary" routerLink="/start.html">Zur Startseite</a></div></section></main>',
})
export class NotFoundComponent {}
